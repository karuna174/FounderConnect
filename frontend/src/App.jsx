
import { useState, useEffect } from 'react'
import './App.css'

const API = 'http://127.0.0.1:8000/api'

function App() {
  const [activePage, setActivePage] = useState('Dashboard')

  const [startups, setStartups] = useState([])
  const [founders, setFounders] = useState([])
  const [matches, setMatches] = useState([])
  const [outreach, setOutreach] = useState([])
  const [profiles, setProfiles] = useState([])

  const [matchLoading, setMatchLoading] = useState(false)
  const [matchError, setMatchError] = useState('')

  const [selectedFounder, setSelectedFounder] = useState('')
  const [emailSubject, setEmailSubject] = useState('')
  const [emailBody, setEmailBody] = useState('')
  const [emailMessage, setEmailMessage] = useState('')
  const [emailLoading, setEmailLoading] = useState(false)

  const [profile, setProfile] = useState({
    name: '',
    email: '',
    education: '',
    skills: '',
    previous_companies: '',
    interests: ''
  })

  const [resumeFile, setResumeFile] = useState(null)
  const [profileMessage, setProfileMessage] = useState('')
  const [statusMessage, setStatusMessage] = useState('')

  // Load founder matches
  const loadMatches = async () => {
    setMatchLoading(true)
    setMatchError('')

    try {
      const response = await fetch(`${API}/founders/match/`)
      const data = await response.json()

      if (!response.ok) {
        setMatchError(data.error || 'Unable to load matches.')
        setMatches([])
        return
      }

      setMatches(data)
    } catch (error) {
      setMatchError('Unable to connect to matching API.')
    } finally {
      setMatchLoading(false)
    }
  }

  // Load outreach records
  const loadOutreach = async () => {
    try {
      const response = await fetch(`${API}/outreach/`)
      const data = await response.json()

      if (response.ok) {
        setOutreach(data)
      }
    } catch (error) {
      console.error('Outreach error:', error)
    }
  }

  // Load initial application data
  useEffect(() => {
    fetch(`${API}/startups/`)
      .then(response => response.json())
      .then(setStartups)
      .catch(console.error)

    fetch(`${API}/founders/`)
      .then(response => response.json())
      .then(setFounders)
      .catch(console.error)

    fetch(`${API}/profiles/`)
      .then(response => response.json())
      .then(data => {
        setProfiles(data)

        if (data.length > 0) {
          const latest = [...data].sort(
            (a, b) =>
              new Date(b.created_at) - new Date(a.created_at)
          )[0]

          setProfile({
            name: latest.name || '',
            email: latest.email || '',
            education: latest.education || '',
            skills: latest.skills || '',
            previous_companies: latest.previous_companies || '',
            interests: latest.interests || ''
          })
        }
      })
      .catch(console.error)

    loadMatches()
    loadOutreach()
  }, [])

  // Get latest candidate profile
  const latestProfile = [...profiles].sort(
    (a, b) =>
      new Date(b.created_at) - new Date(a.created_at)
  )[0]

  // Handle profile input changes
  const handleProfileChange = event => {
    const { name, value } = event.target

    setProfile(previous => ({
      ...previous,
      [name]: value
    }))
  }

  // Save candidate profile and resume
  const handleProfileSubmit = async event => {
    event.preventDefault()

    setProfileMessage('Saving profile...')

    const formData = new FormData()

    Object.entries(profile).forEach(([key, value]) => {
      formData.append(key, value)
    })

    if (resumeFile) {
      formData.append('resume', resumeFile)
    }

    try {
      const response = await fetch(`${API}/profiles/`, {
        method: 'POST',
        body: formData
      })

      const data = await response.json()

      if (!response.ok) {
        setProfileMessage(JSON.stringify(data))
        return
      }

      setProfileMessage('Profile saved successfully!')

      setProfiles(previous => [data, ...previous])
      setResumeFile(null)

      loadMatches()
    } catch (error) {
      setProfileMessage('Unable to connect to Django server.')
    }
  }

  // Generate personalized email
  const handleGenerateEmail = async () => {
    if (!selectedFounder) {
      setEmailMessage('Please select a founder.')
      return
    }

    if (!latestProfile) {
      setEmailMessage('Please create a candidate profile first.')
      return
    }

    setEmailLoading(true)
    setEmailMessage('Generating email...')

    try {
      const response = await fetch(`${API}/outreach/generate/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          candidate_id: latestProfile.id,
          founder_id: Number(selectedFounder)
        })
      })

      const data = await response.json()

      if (!response.ok) {
        setEmailMessage(data.error || 'Email generation failed.')
        return
      }

      setEmailSubject(data.subject)
      setEmailBody(data.email_body)

      setEmailMessage(
        'Email generated! You can edit it below.'
      )
    } catch (error) {
      setEmailMessage('Unable to connect to email generator.')
    } finally {
      setEmailLoading(false)
    }
  }

  // Save email draft
  const handleSaveDraft = async () => {
    if (!selectedFounder || !emailSubject.trim() || !emailBody.trim()) {
      setEmailMessage(
        'Select a founder and generate an email first.'
      )
      return
    }

    if (!latestProfile) {
      setEmailMessage('Please create a candidate profile first.')
      return
    }

    try {
      const response = await fetch(`${API}/outreach/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          candidate: latestProfile.id,
          founder: Number(selectedFounder),
          subject: emailSubject,
          email_body: emailBody,
          status: 'draft'
        })
      })

      const data = await response.json()

      if (!response.ok) {
        setEmailMessage(JSON.stringify(data))
        return
      }

      setEmailMessage('Draft saved successfully!')

      loadOutreach()
    } catch (error) {
      setEmailMessage('Unable to save draft.')
    }
  }

  // Update outreach status
  const handleStatusChange = async (outreachId, newStatus) => {
    setStatusMessage('Updating status...')

    try {
      const response = await fetch(
        `${API}/outreach/${outreachId}/status/`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            status: newStatus
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.error || 'Status update failed.'
        )
      }

      setOutreach(previous =>
        previous.map(item =>
          item.id === outreachId ? data : item
        )
      )

      setStatusMessage('Status updated successfully!')
    } catch (error) {
      setStatusMessage(`Error: ${error.message}`)
      loadOutreach()
    }
  }

  const menuItems = [
    'Dashboard',
    'My Profile',
    'Find Founders',
    'Email Outreach',
    'Track Outreach'
  ]

  return (
    <div className="app-container">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2 className="logo">FounderConnect</h2>

        <p className="menu-heading">WORKSPACE</p>

        <nav>
          {menuItems.map(item => (
            <button
              key={item}
              className={
                activePage === item
                  ? 'menu-item active'
                  : 'menu-item'
              }
              onClick={() => setActivePage(item)}
            >
              {item}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          FounderConnect v1.0
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">

        <header className="topbar">
          <h2>{activePage}</h2>
          <span>Welcome to FounderConnect</span>
        </header>

        <section className="welcome-section">
          <h1>Find the right founders.</h1>

          <p>
            Discover startup founders who match your skills,
            interests and career goals.
          </p>
        </section>

        {/* Dashboard statistics */}
        <section className="stats-grid">

          <div className="stat-card">
            <h3>{founders.length}</h3>
            <p>Founders discovered</p>
          </div>

          <div className="stat-card">
            <h3>{matches.length}</h3>
            <p>Founder matches</p>
          </div>

          <div className="stat-card">
            <h3>{outreach.length}</h3>
            <p>Outreach drafts</p>
          </div>

        </section>

        <section className="content-card">

          {/* Dashboard */}
          {activePage === 'Dashboard' && (
            <>
              <h2>Available Startups</h2>

              {startups.length === 0 ? (
                <p>No startups available yet.</p>
              ) : (
                startups.map(startup => (
                  <div
                    key={startup.id}
                    className="founder-card"
                  >
                    <h3>{startup.name}</h3>
                    <p>{startup.industry}</p>
                    <p>{startup.location}</p>
                  </div>
                ))
              )}
            </>
          )}

          {/* Candidate Profile */}
          {activePage === 'My Profile' && (
            <>
              <h2>Candidate Profile</h2>

              <p>
                Add your details and upload your resume.
              </p>

              <form
                onSubmit={handleProfileSubmit}
                className="profile-form"
              >
                <label>Full Name</label>

                <input
                  name="name"
                  value={profile.name}
                  onChange={handleProfileChange}
                  required
                />

                <label>Email</label>

                <input
                  name="email"
                  type="email"
                  value={profile.email}
                  onChange={handleProfileChange}
                />

                <label>Education</label>

                <textarea
                  name="education"
                  value={profile.education}
                  onChange={handleProfileChange}
                />

                <label>Skills</label>

                <textarea
                  name="skills"
                  value={profile.skills}
                  onChange={handleProfileChange}
                />

                <label>Previous Companies</label>

                <textarea
                  name="previous_companies"
                  value={profile.previous_companies}
                  onChange={handleProfileChange}
                />

                <label>Career Interests</label>

                <textarea
                  name="interests"
                  value={profile.interests}
                  onChange={handleProfileChange}
                />

                <label>Upload Resume (PDF/DOCX)</label>

                <input
                  type="file"
                  accept=".pdf,.docx"
                  onChange={event =>
                    setResumeFile(
                      event.target.files[0] || null
                    )
                  }
                />

                <button type="submit">
                  Save Profile
                </button>

                {profileMessage && (
                  <p>{profileMessage}</p>
                )}
              </form>
            </>
          )}

          {/* Find Founders */}
          {activePage === 'Find Founders' && (
            <>
              <div className="matching-heading">
                <h2>Recommended Founders</h2>

                <button
                  className="refresh-button"
                  onClick={loadMatches}
                  disabled={matchLoading}
                >
                  {matchLoading
                    ? 'Refreshing...'
                    : 'Refresh Matches'}
                </button>
              </div>

              {matchLoading && (
                <p>Finding matches...</p>
              )}

              {matchError && (
                <p>{matchError}</p>
              )}

              {matches.map(founder => (
                <div
                  key={founder.id}
                  className="founder-card match-card"
                >
                  <div className="match-top">

                    <div>
                      <h3>{founder.name}</h3>
                      <p>{founder.role}</p>
                      <p>{founder.startup_name}</p>
                    </div>

                    <div className="match-score">
                      <strong>
                        {founder.match_score}%
                      </strong>
                      <span>Match</span>
                    </div>

                  </div>

                  <p className="match-reason">
                    {founder.match_reason}
                  </p>

                  {founder.linkedin_url && (
                    <a
                      href={founder.linkedin_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View LinkedIn
                    </a>
                  )}
                </div>
              ))}
            </>
          )}

          {/* Email Outreach */}
          {activePage === 'Email Outreach' && (
            <>
              <h2>Create Personalized Email</h2>

              <p>
                Select a founder and generate a draft
                using your profile.
              </p>

              <div className="profile-form">

                <label>Select Founder</label>

                <select
                  value={selectedFounder}
                  onChange={event =>
                    setSelectedFounder(event.target.value)
                  }
                >
                  <option value="">
                    Choose a founder
                  </option>

                  {founders.map(founder => (
                    <option
                      key={founder.id}
                      value={founder.id}
                    >
                      {founder.name} — {founder.startup_name}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={handleGenerateEmail}
                  disabled={emailLoading}
                >
                  {emailLoading
                    ? 'Generating...'
                    : 'Generate Email'}
                </button>

                <label>Email Subject</label>

                <input
                  value={emailSubject}
                  onChange={event =>
                    setEmailSubject(event.target.value)
                  }
                  placeholder="Email subject"
                />

                <label>Email Body</label>

                <textarea
                  className="email-body"
                  value={emailBody}
                  onChange={event =>
                    setEmailBody(event.target.value)
                  }
                  placeholder="Your personalized email will appear here..."
                />

                <button
                  type="button"
                  onClick={handleSaveDraft}
                >
                  Save Draft
                </button>

                {emailMessage && (
                  <p>{emailMessage}</p>
                )}

              </div>
            </>
          )}

          {/* Track Outreach */}
          {activePage === 'Track Outreach' && (
            <>
              <h2>Outreach History</h2>

              <p>
                Track and update the status of your outreach emails.
              </p>

              {statusMessage && (
                <p>{statusMessage}</p>
              )}

              {outreach.length === 0 ? (
                <p>No outreach drafts yet.</p>
              ) : (
                outreach.map(item => (
                  <div
                    key={item.id}
                    className="founder-card"
                  >
                    <h3>{item.subject}</h3>

                    <p>
                      Founder: {item.founder_name}
                    </p>

                    <p>
                      Candidate: {item.candidate_name}
                    </p>

                    <p>
                      Created:{' '}
                      {new Date(
                        item.created_at
                      ).toLocaleString()}
                    </p>

                    <label htmlFor={`status-${item.id}`}>
                      Outreach Status
                    </label>

                    <select
                      id={`status-${item.id}`}
                      value={item.status}
                      onChange={event =>
                        handleStatusChange(
                          item.id,
                          event.target.value
                        )
                      }
                    >
                      <option value="draft">
                        Draft
                      </option>

                      <option value="sent">
                        Sent
                      </option>

                      <option value="replied">
                        Replied
                      </option>

                      <option value="no_reply">
                        No Reply
                      </option>
                    </select>

                    {item.sent_at && (
                      <p>
                        Marked sent:{' '}
                        {new Date(
                          item.sent_at
                        ).toLocaleString()}
                      </p>
                    )}

                  </div>
                ))
              )}
            </>
          )}

        </section>
      </main>
    </div>
  )
}

export default App
