
# FounderConnect

FounderConnect is an open-source startup networking assistant that helps candidates discover relevant startup founders, understand their profiles, generate personalized outreach email drafts, and track networking activities.

## Features

### 1. Candidate Profile
- Create and manage candidate profiles.
- Upload PDF and DOCX resumes.
- Extract resume text automatically.
- Identify skills using keyword-based extraction.

### 2. Founder Discovery
- Browse startup and founder records.
- Match founders against candidate skills and interests.
- Rank matches using a transparent keyword-based scoring approach.
- Display matching reasons.

### 3. Personalized Email Drafts
- Select a startup founder.
- Generate a personalized email draft using candidate profile information.
- Edit the subject and email body.
- Save drafts for future use.

### 4. Outreach Tracking
- View saved outreach records.
- Update status to Draft, Sent, Replied, or No Reply.
- Track when an email is marked as sent.

The application does not send actual cold emails.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | Python, Django |
| API | Django REST Framework |
| Database | MySQL |
| Resume Parsing | PyMuPDF, python-docx |
| Styling | CSS |

## Project Structure

```text
FounderConnect/
│
├── backend/
│   ├── config/
│   │   ├── config/
│   │   ├── startups/
│   │   ├── founders/
│   │   ├── profiles/
│   │   └── outreach/
│   └── manage.py
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
└── README.md
```

## Installation and Setup

### Prerequisites
- Python 3.10+
- Node.js and npm
- MySQL 8+

### 1. Clone the repository

```bash
git clone 
cd FounderConnect
```

### 2. Configure MySQL

Create a database:

```sql
CREATE DATABASE founderconnect_db;
```

Configure your database credentials in Django settings.

### 3. Set up the backend

Open a terminal:

```bash
cd backend
python -m venv venv
```

Activate the environment on Windows:

```cmd
venv\Scripts\activate
```

Install dependencies:

```bash
pip install django djangorestframework django-cors-headers mysqlclient python-dotenv pymupdf python-docx
```

Apply migrations:

```bash
python manage.py migrate
```

Create an admin account:

```bash
python manage.py createsuperuser
```

Start the backend:

```bash
python manage.py runserver
```

Backend URL: http://127.0.0.1:8000/

### 4. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: http://localhost:5173/

## API Endpoints

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/startups/` | GET | List startups |
| `/api/founders/` | GET | List founders |
| `/api/founders/match/` | GET | Get ranked founder matches |
| `/api/profiles/` | GET, POST | Manage candidate profiles |
| `/api/outreach/` | GET, POST | List and save outreach drafts |
| `/api/outreach/generate/` | POST | Generate an email draft |
| `/api/outreach/<id>/status/` | PATCH | Update outreach status |

## Matching Approach

FounderConnect currently uses a transparent keyword-based matching algorithm.

- Candidate skills are compared with startup descriptions, industries, founder roles, and bios.
- Candidate interests are also compared with startup information.
- The scoring approach assigns up to 70 points to skill overlap and 30 points to interest overlap.

This is a basic matching prototype, not an AI prediction or guarantee of suitability.

## Resume Processing

- Supports text-based PDF and DOCX resumes.
- Extracts resume text.
- Identifies skills through a predefined keyword list.
- Scanned PDFs requiring OCR are not currently supported.

## Sample Data and Data Transparency

The initial startup and founder records are fictional demonstration records created for testing.

They are not verified real-world founders or startup contacts.

The application supports storing source URLs and email-source information, but automated founder discovery, email discovery, and email verification are not implemented in this prototype.

## Cost Considerations

The current prototype uses local processing, a MySQL database, and manually entered demonstration records.

- No paid AI API is required.
- No paid email discovery API is integrated.
- No third-party email verification service is integrated.
- No per-1,000-founder API cost is incurred by the current prototype.

Production costs would depend on hosting, storage, data sourcing, and any external discovery or verification services added later. A production cost per 1,000 verified founders has not been measured.

## Future Improvements

- Verified startup and founder data sources.
- Email discovery and verification integration.
- Improved semantic founder matching.
- AI-assisted email personalization.
- Outreach analytics and reminders.
- Deployment and production database hosting.

## Project Purpose

FounderConnect was developed as a full-stack project demonstrating resume processing, REST API development, database operations, matching logic, and outreach workflow management.
