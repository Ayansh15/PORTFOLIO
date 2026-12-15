from sqlalchemy import select
from sqlalchemy.orm import Session

from .models import Project


PROJECTS = [
    {
        "slug": "brandguard-ai",
        "title": "BRANDGUARD AI",
        "category": "01 / CODE NEXUS INDIA 2026 · NATIONAL FINALIST",
        "date_label": "November 2026",
        "tagline": "Brand compliance review for campaign files · Participating team TriX",
        "description": "As team leader for the CodeNexus India 2026 team TriX, I helped build a platform that detects outdated claims in campaign files when approved brand facts change. It processes PDFs, Word and spreadsheet files, CSVs, and images, then shows the matched excerpt, detected and approved values, and the reason for each mismatch.",
        "technologies": ["React", "TypeScript", "Vite", "FastAPI", "PostgreSQL", "Tesseract OCR", "Docker"],
        "graphic_label": "CODE NEXUS 2026",
        "live_url": "https://tri-x-project.vercel.app",
        "repo_url": "https://github.com/Ayansh15/TriX-Project",
        "sort_order": 1,
        "case_study": {
            "overview": "A platform that detects outdated claims in uploaded campaign files when approved brand facts, such as prices, change.",
            "role": "Participated as team leader with the CodeNexus India 2026 participating team TriX. The platform processes PDF, DOCX, XLSX, CSV, and image files using OCR, then surfaces the matched excerpt, detected and approved values, and the reason for the mismatch. The reviewer workflow includes assignment, due dates, correction and resolution states, and audit history.",
            "technologies": ["React", "TypeScript", "Vite", "FastAPI", "SQLAlchemy", "PostgreSQL", "Docker", "Tesseract OCR"],
            "highlights": ["Processes office files, CSVs, and images", "Shows source excerpts alongside detected and approved values", "Supports reviewer assignment, due dates, corrections, and resolution", "Maintains audit history"],
            "challenge": "Making review findings traceable to the relevant campaign excerpt and giving reviewers a clear workflow for corrections and resolution.",
            "result": "National Finalist at CodeNexus India 2026; the participating team TriX ranked 43rd among 50 finalist teams selected from 1,537 participating teams.",
        },
    },
    {
        "slug": "manthan-2026",
        "title": "MANTHAN 2026",
        "category": "02 / FULL-STACK FEST PLATFORM",
        "date_label": "August 2026",
        "tagline": "Intercollegiate fest platform for Poddar Group of Institutions",
        "description": "Built a fest platform with event registration, QR-coded digital passes, and an admin panel for fest management.",
        "technologies": ["React", "Node.js", "MongoDB", "QR Passes", "Admin Panel"],
        "graphic_label": "FEST PLATFORM",
        "live_url": None,
        "repo_url": "https://github.com/Ayansh15",
        "sort_order": 2,
        "case_study": {
            "overview": "An intercollegiate fest platform built for Poddar Group of Institutions.",
            "role": "Built event registration, QR-coded digital passes, and an admin panel for fest management.",
            "technologies": ["React", "Node.js", "MongoDB", "QR-coded passes"],
            "highlights": ["Event registration", "Digital QR-coded passes", "Administrative fest management panel"],
            "challenge": "Connecting registration, pass generation, and organizer workflows in one fest platform.",
            "result": "Built for Poddar Group of Institutions.",
        },
    },
    {
        "slug": "file-encryption-tool",
        "title": "FILE ENCRYPTION & DECRYPTION TOOL",
        "category": "03 / C PROGRAMMING PROJECT",
        "date_label": "2026",
        "tagline": "A C program for file handling and foundational programming practice",
        "description": "Created a command-line tool to encrypt and decrypt files, applying core C programming concepts and file handling.",
        "technologies": ["C", "File Handling"],
        "graphic_label": "FILE HANDLING",
        "live_url": None,
        "repo_url": "https://github.com/Ayansh15/File-Encryption---Decryption-Tool",
        "sort_order": 3,
        "case_study": {
            "overview": "A program for encrypting and decrypting files, created to apply foundational programming concepts and file handling.",
            "role": "Created the file encryption and decryption program in C.",
            "technologies": ["C", "File handling"],
            "highlights": ["Encrypts files", "Decrypts files", "Practices foundational C and file handling"],
            "challenge": "Applying file handling concepts to read, transform, and write file contents.",
            "result": "Personal programming project.",
        },
    },
]


def seed_projects(db: Session) -> None:
    for project_data in PROJECTS:
        project = db.scalar(select(Project).where(Project.slug == project_data["slug"]))
        if project is None:
            db.add(Project(**project_data))
    db.commit()
