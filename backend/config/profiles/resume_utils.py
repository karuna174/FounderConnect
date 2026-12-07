import fitz
from docx import Document


def extract_resume_text(file_path):
    text = ""

    if file_path.lower().endswith(".pdf"):
        pdf = fitz.open(file_path)

        for page in pdf:
            text += page.get_text()

        pdf.close()

    elif file_path.lower().endswith(".docx"):
        document = Document(file_path)

        for paragraph in document.paragraphs:
            text += paragraph.text + "\n"

    return text

def extract_skills(text):
    common_skills = [
        "Python", "Java", "JavaScript", "React",
        "Django", "SQL", "MySQL", "HTML", "CSS",
        "Machine Learning", "Data Structures",
        "REST API", "Git", "C++"
    ]

    found_skills = []

    text_lower = text.lower()

    for skill in common_skills:
        if skill.lower() in text_lower:
            found_skills.append(skill)

    return found_skills