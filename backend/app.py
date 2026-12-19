"""
app.py  —  the heart of the backend
------------------------------------
Run it with:   uvicorn app:app --reload   (from inside the backend/ folder)

What this single file does:
  1. Creates the database tables (if they don't exist) and seeds your resume.
  2. Exposes a JSON API under /api/... that the website and admin talk to.
  3. Serves the website itself (the frontend/ folder) at the root URL.

Read it top to bottom — it follows the request flow.
"""
import os
from pathlib import Path

from dotenv import load_dotenv
load_dotenv()  # read backend/.env before anything else uses the values

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

import models
import schemas
from database import engine, get_db, Base
from seed import seed_if_empty
from auth import ADMIN_ENABLED, check_password, create_token, require_admin
from email_utils import send_contact_email

# --- Paths -----------------------------------------------------------------
BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BASE_DIR.parent / "frontend"

# --- Startup: build tables, then seed once ---------------------------------
Base.metadata.create_all(bind=engine)
seed_if_empty()

app = FastAPI(title="Rishabh Mishra — Portfolio API", version="1.0.0")

# CORS lets the browser call the API. Same-origin here, but this keeps things
# working if you ever host the frontend separately during development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ===========================================================================
#  PUBLIC API  — anyone can read these
# ===========================================================================
@app.get("/api/profile", response_model=schemas.ProfileOut)
def get_profile(db: Session = Depends(get_db)):
    profile = db.query(models.Profile).first()
    if not profile:
        raise HTTPException(404, "Profile not set up yet.")
    return profile


@app.get("/api/projects", response_model=list[schemas.ProjectOut])
def list_projects(db: Session = Depends(get_db)):
    return db.query(models.Project).order_by(models.Project.sort, models.Project.id).all()


@app.get("/api/skills", response_model=list[schemas.SkillOut])
def list_skills(db: Session = Depends(get_db)):
    return db.query(models.Skill).order_by(models.Skill.sort, models.Skill.id).all()


@app.get("/api/experience", response_model=list[schemas.ExperienceOut])
def list_experience(db: Session = Depends(get_db)):
    return db.query(models.Experience).order_by(models.Experience.sort, models.Experience.id).all()


@app.post("/api/contact", status_code=201)
def submit_contact(payload: schemas.MessageCreate, db: Session = Depends(get_db)):
    """Save a visitor's message, then try to email it to you (if configured)."""
    msg = models.Message(name=payload.name, email=payload.email, message=payload.message)
    db.add(msg)
    db.commit()
    emailed = send_contact_email(payload.name, payload.email, payload.message)
    return {"ok": True, "emailed": emailed}


# ===========================================================================
#  ADMIN API  — everything below requires a valid login token
# ===========================================================================
@app.post("/api/admin/login", response_model=schemas.TokenOut)
def admin_login(payload: schemas.LoginIn):
    if not ADMIN_ENABLED:
        raise HTTPException(503, "Admin login is disabled: set ADMIN_PASSWORD in backend/.env and restart.")
    if not check_password(payload.password):
        raise HTTPException(401, "Wrong password.")
    return {"token": create_token()}


ADMIN = [Depends(require_admin)]  # shorthand: attach to protect an endpoint


# ---- Messages (read + delete) ----
@app.get("/api/admin/messages", response_model=list[schemas.MessageOut], dependencies=ADMIN)
def admin_messages(db: Session = Depends(get_db)):
    return db.query(models.Message).order_by(models.Message.created_at.desc()).all()


@app.patch("/api/admin/messages/{msg_id}", response_model=schemas.MessageOut, dependencies=ADMIN)
def admin_mark_message(msg_id: int, read: bool = True, db: Session = Depends(get_db)):
    msg = db.get(models.Message, msg_id)
    if not msg:
        raise HTTPException(404, "Message not found.")
    msg.read = read
    db.commit()
    db.refresh(msg)
    return msg


@app.delete("/api/admin/messages/{msg_id}", dependencies=ADMIN)
def admin_delete_message(msg_id: int, db: Session = Depends(get_db)):
    msg = db.get(models.Message, msg_id)
    if msg:
        db.delete(msg)
        db.commit()
    return {"ok": True}


# ---- Profile (edit) ----
@app.put("/api/admin/profile", response_model=schemas.ProfileOut, dependencies=ADMIN)
def admin_update_profile(payload: schemas.ProfileUpdate, db: Session = Depends(get_db)):
    profile = db.query(models.Profile).first()
    if not profile:
        profile = models.Profile()
        db.add(profile)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(profile, field, value)
    db.commit()
    db.refresh(profile)
    return profile


# ---- Projects (create / update / delete) ----
@app.post("/api/admin/projects", response_model=schemas.ProjectOut, dependencies=ADMIN)
def admin_create_project(payload: schemas.ProjectCreate, db: Session = Depends(get_db)):
    project = models.Project(**payload.model_dump())
    db.add(project)
    db.commit()
    db.refresh(project)
    return project


@app.put("/api/admin/projects/{project_id}", response_model=schemas.ProjectOut, dependencies=ADMIN)
def admin_update_project(project_id: int, payload: schemas.ProjectCreate, db: Session = Depends(get_db)):
    project = db.get(models.Project, project_id)
    if not project:
        raise HTTPException(404, "Project not found.")
    for field, value in payload.model_dump().items():
        setattr(project, field, value)
    db.commit()
    db.refresh(project)
    return project


@app.delete("/api/admin/projects/{project_id}", dependencies=ADMIN)
def admin_delete_project(project_id: int, db: Session = Depends(get_db)):
    project = db.get(models.Project, project_id)
    if project:
        db.delete(project)
        db.commit()
    return {"ok": True}


# ---- Skills (create / delete) ----
@app.post("/api/admin/skills", response_model=schemas.SkillOut, dependencies=ADMIN)
def admin_create_skill(payload: schemas.SkillCreate, db: Session = Depends(get_db)):
    skill = models.Skill(**payload.model_dump())
    db.add(skill)
    db.commit()
    db.refresh(skill)
    return skill


@app.delete("/api/admin/skills/{skill_id}", dependencies=ADMIN)
def admin_delete_skill(skill_id: int, db: Session = Depends(get_db)):
    skill = db.get(models.Skill, skill_id)
    if skill:
        db.delete(skill)
        db.commit()
    return {"ok": True}


# ---- Experience (create / update / delete) ----
@app.post("/api/admin/experience", response_model=schemas.ExperienceOut, dependencies=ADMIN)
def admin_create_experience(payload: schemas.ExperienceCreate, db: Session = Depends(get_db)):
    exp = models.Experience(**payload.model_dump())
    db.add(exp)
    db.commit()
    db.refresh(exp)
    return exp


@app.put("/api/admin/experience/{exp_id}", response_model=schemas.ExperienceOut, dependencies=ADMIN)
def admin_update_experience(exp_id: int, payload: schemas.ExperienceCreate, db: Session = Depends(get_db)):
    exp = db.get(models.Experience, exp_id)
    if not exp:
        raise HTTPException(404, "Experience not found.")
    for field, value in payload.model_dump().items():
        setattr(exp, field, value)
    db.commit()
    db.refresh(exp)
    return exp


@app.delete("/api/admin/experience/{exp_id}", dependencies=ADMIN)
def admin_delete_experience(exp_id: int, db: Session = Depends(get_db)):
    exp = db.get(models.Experience, exp_id)
    if exp:
        db.delete(exp)
        db.commit()
    return {"ok": True}


# ===========================================================================
#  SERVE THE WEBSITE
#  Registered LAST so the /api routes above always win.
#  html=True makes "/" serve index.html and "/admin" -> admin.html via fallback.
# ===========================================================================
@app.get("/admin")
def admin_page():
    return FileResponse(FRONTEND_DIR / "admin.html")


app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="site")

