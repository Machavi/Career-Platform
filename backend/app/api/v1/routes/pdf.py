from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from app.core.auth import get_current_user
from pydantic import BaseModel
from typing import Optional, List
import io

router = APIRouter()

class WorkExperience(BaseModel):
    company: str
    role: str
    start_date: str
    end_date: str
    description: str

class Education(BaseModel):
    institution: str
    qualification: str
    start_date: str
    end_date: str

class CVData(BaseModel):
    full_name: str
    email: str
    phone: str
    location: str
    summary: str
    work_experience: List[WorkExperience] = []
    education: List[Education] = []
    skills: List[str] = []
    template: str = "simple"
    photo_base64: Optional[str] = None

@router.post("/generate")
async def generate_pdf(
    cv_data: CVData,
    current_user: dict = Depends(get_current_user)
):
    from weasyprint import HTML
    html_content = build_html(cv_data)
    pdf_bytes = HTML(string=html_content).write_pdf()

    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=cv_{current_user['user_id']}.pdf"}
    )

def build_html(cv: CVData) -> str:
    if cv.template == "modern":
        return build_modern_template(cv)
    elif cv.template == "photo":
        return build_photo_template(cv)
    else:
        return build_simple_template(cv)

def build_simple_template(cv: CVData) -> str:
    skills_html = "".join(f'<span class="skill">{s}</span>' for s in cv.skills)
    work_html = "".join(f"""
        <div class="entry">
            <div class="entry-header">
                <strong>{w.role}</strong>
                <span class="date">{w.start_date} – {w.end_date}</span>
            </div>
            <div class="company">{w.company}</div>
            <p>{w.description}</p>
        </div>
    """ for w in cv.work_experience)
    edu_html = "".join(f"""
        <div class="entry">
            <div class="entry-header">
                <strong>{e.qualification}</strong>
                <span class="date">{e.start_date} – {e.end_date}</span>
            </div>
            <div class="company">{e.institution}</div>
        </div>
    """ for e in cv.education)

    return f"""
    <!DOCTYPE html>
    <html>
    <head>
    <meta charset="utf-8">
    <style>
        body {{ font-family: 'Georgia', serif; font-size: 11pt; color: #1a1a1a; margin: 0; padding: 40px; }}
        h1 {{ font-size: 24pt; margin: 0 0 4px 0; letter-spacing: -0.5px; }}
        .contact {{ color: #555; font-size: 10pt; margin-bottom: 24px; }}
        .contact span {{ margin-right: 16px; }}
        h2 {{ font-size: 11pt; text-transform: uppercase; letter-spacing: 2px; border-bottom: 1px solid #1a1a1a; padding-bottom: 4px; margin: 24px 0 12px 0; }}
        .entry {{ margin-bottom: 14px; }}
        .entry-header {{ display: flex; justify-content: space-between; }}
        .company {{ color: #555; font-size: 10pt; margin: 2px 0 4px 0; }}
        .date {{ color: #888; font-size: 10pt; }}
        p {{ margin: 4px 0; font-size: 10pt; line-height: 1.5; }}
        .skill {{ display: inline-block; background: #f0f0f0; padding: 2px 10px; margin: 3px; border-radius: 2px; font-size: 10pt; }}
        .summary {{ font-size: 10.5pt; line-height: 1.6; color: #333; margin-bottom: 8px; }}
    </style>
    </head>
    <body>
        <h1>{cv.full_name}</h1>
        <div class="contact">
            <span>{cv.email}</span>
            <span>{cv.phone}</span>
            <span>{cv.location}</span>
        </div>
        {'<h2>Profile</h2><p class="summary">' + cv.summary + '</p>' if cv.summary else ''}
        {'<h2>Work Experience</h2>' + work_html if cv.work_experience else ''}
        {'<h2>Education</h2>' + edu_html if cv.education else ''}
        {'<h2>Skills</h2><div>' + skills_html + '</div>' if cv.skills else ''}
    </body>
    </html>
    """

def build_modern_template(cv: CVData) -> str:
    work_html = "".join(f"""
        <div class="entry">
            <div class="entry-header">
                <strong>{w.role}</strong>
                <span class="date">{w.start_date} – {w.end_date}</span>
            </div>
            <div class="company">{w.company}</div>
            <p>{w.description}</p>
        </div>
    """ for w in cv.work_experience)
    edu_html = "".join(f"""
        <div class="entry">
            <div class="entry-header">
                <strong>{e.qualification}</strong>
                <span class="date">{e.start_date} – {e.end_date}</span>
            </div>
            <div class="company">{e.institution}</div>
        </div>
    """ for e in cv.education)

    return f"""
    <!DOCTYPE html>
    <html>
    <head>
    <meta charset="utf-8">
    <style>
        * {{ margin: 0; padding: 0; box-sizing: border-box; }}
        body {{ font-family: 'Helvetica Neue', Arial, sans-serif; font-size: 10pt; color: #1a1a1a; display: flex; min-height: 100vh; }}
        .sidebar {{ width: 200px; background: #1a1a2e; color: #fff; padding: 32px 20px; flex-shrink: 0; }}
        .main {{ flex: 1; padding: 32px; }}
        .sidebar h1 {{ font-size: 16pt; line-height: 1.2; margin-bottom: 8px; }}
        .sidebar-section {{ margin-bottom: 24px; }}
        .sidebar-section h3 {{ font-size: 8pt; text-transform: uppercase; letter-spacing: 2px; color: #a0aec0; margin-bottom: 10px; }}
        .contact-item {{ font-size: 9pt; margin-bottom: 6px; word-break: break-all; }}
        .skill-bar {{ background: #2d3748; border-radius: 2px; height: 4px; margin-top: 4px; margin-bottom: 8px; }}
        .skill-bar-fill {{ background: #63b3ed; height: 4px; border-radius: 2px; width: 80%; }}
        .skill-name {{ font-size: 9pt; }}
        h2 {{ font-size: 11pt; text-transform: uppercase; letter-spacing: 2px; color: #1a1a2e; border-left: 3px solid #1a1a2e; padding-left: 10px; margin: 20px 0 12px 0; }}
        h2:first-child {{ margin-top: 0; }}
        .entry {{ margin-bottom: 14px; }}
        .entry-header {{ display: flex; justify-content: space-between; align-items: baseline; }}
        .entry-header strong {{ font-size: 10.5pt; }}
        .company {{ color: #718096; font-size: 9pt; margin: 2px 0 4px 0; }}
        .date {{ color: #a0aec0; font-size: 9pt; }}
        p {{ font-size: 9.5pt; line-height: 1.5; color: #4a5568; }}
        .summary {{ font-size: 10pt; line-height: 1.6; color: #4a5568; margin-bottom: 8px; }}
    </style>
    </head>
    <body>
        <div class="sidebar">
            <h1>{cv.full_name}</h1>
            <div class="sidebar-section">
                <h3>Contact</h3>
                <div class="contact-item">{cv.email}</div>
                <div class="contact-item">{cv.phone}</div>
                <div class="contact-item">{cv.location}</div>
            </div>
            {'<div class="sidebar-section"><h3>Skills</h3>' + "".join(f'<div class="skill-name">{s}</div><div class="skill-bar"><div class="skill-bar-fill"></div></div>' for s in cv.skills) + '</div>' if cv.skills else ''}
        </div>
        <div class="main">
            {'<h2>Profile</h2><p class="summary">' + cv.summary + '</p>' if cv.summary else ''}
            {'<h2>Experience</h2>' + work_html if cv.work_experience else ''}
            {'<h2>Education</h2>' + edu_html if cv.education else ''}
        </div>
    </body>
    </html>
    """

def build_photo_template(cv: CVData) -> str:
    photo_html = f'<img src="data:image/jpeg;base64,{cv.photo_base64}" class="photo" />' if cv.photo_base64 else '<div class="photo-placeholder">Photo</div>'
    skills_html = "".join(f'<span class="skill">{s}</span>' for s in cv.skills)
    work_html = "".join(f"""
        <div class="entry">
            <div class="entry-header">
                <strong>{w.role}</strong>
                <span class="date">{w.start_date} – {w.end_date}</span>
            </div>
            <div class="company">{w.company}</div>
            <p>{w.description}</p>
        </div>
    """ for w in cv.work_experience)
    edu_html = "".join(f"""
        <div class="entry">
            <div class="entry-header">
                <strong>{e.qualification}</strong>
                <span class="date">{e.start_date} – {e.end_date}</span>
            </div>
            <div class="company">{e.institution}</div>
        </div>
    """ for e in cv.education)

    return f"""
    <!DOCTYPE html>
    <html>
    <head>
    <meta charset="utf-8">
    <style>
        body {{ font-family: 'Georgia', serif; font-size: 10.5pt; color: #2d2d2d; margin: 0; padding: 40px; }}
        .header {{ display: flex; align-items: center; gap: 24px; margin-bottom: 28px; padding-bottom: 20px; border-bottom: 2px solid #2d2d2d; }}
        .photo {{ width: 90px; height: 90px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }}
        .photo-placeholder {{ width: 90px; height: 90px; border-radius: 50%; background: #ddd; flex-shrink: 0; display: flex; align-items: center; justify-content: center; color: #999; font-size: 9pt; }}
        .header-info h1 {{ font-size: 22pt; margin: 0 0 4px 0; }}
        .contact {{ color: #666; font-size: 9.5pt; }}
        .contact span {{ margin-right: 14px; }}
        h2 {{ font-size: 10pt; text-transform: uppercase; letter-spacing: 2px; border-bottom: 1px solid #ccc; padding-bottom: 4px; margin: 20px 0 10px 0; color: #2d2d2d; }}
        .entry {{ margin-bottom: 12px; }}
        .entry-header {{ display: flex; justify-content: space-between; }}
        .company {{ color: #666; font-size: 9.5pt; margin: 2px 0 3px 0; }}
        .date {{ color: #999; font-size: 9pt; }}
        p {{ font-size: 9.5pt; line-height: 1.5; margin: 3px 0; }}
        .skill {{ display: inline-block; border: 1px solid #2d2d2d; padding: 2px 10px; margin: 3px; border-radius: 20px; font-size: 9pt; }}
        .summary {{ font-size: 10pt; line-height: 1.6; color: #444; }}
    </style>
    </head>
    <body>
        <div class="header">
            {photo_html}
            <div class="header-info">
                <h1>{cv.full_name}</h1>
                <div class="contact">
                    <span>{cv.email}</span>
                    <span>{cv.phone}</span>
                    <span>{cv.location}</span>
                </div>
            </div>
        </div>
        {'<h2>Profile</h2><p class="summary">' + cv.summary + '</p>' if cv.summary else ''}
        {'<h2>Work Experience</h2>' + work_html if cv.work_experience else ''}
        {'<h2>Education</h2>' + edu_html if cv.education else ''}
        {'<h2>Skills</h2><div>' + skills_html + '</div>' if cv.skills else ''}
    </body>
    </html>
    """