"""
models.py
---------
Defines the database tables as Python classes ("models").
Each class = one table; each attribute = one column.

Tables:
  Profile     - your headline, bio, contact info, stats (a single row)
  Project     - one row per project
  Skill       - one row per skill, grouped by category
  Experience  - hackathons, bootcamps, positions of responsibility
  Message     - contact-form submissions from visitors
"""
from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, JSON
from database import Base


def _now():
    return datetime.now(timezone.utc)


class Profile(Base):
    __tablename__ = "profile"
    id = Column(Integer, primary_key=True)
    name = Column(String, default="Rishabh Mishra")
    role = Column(String, default="Software Engineer")
    headline = Column(Text, default="")
    subheadline = Column(Text, default="")
    bio = Column(Text, default="")
    location = Column(String, default="")
    status = Column(String, default="")           # e.g. "Open to internships"
    email = Column(String, default="")
    phone = Column(String, default="")
    linkedin = Column(String, default="")
    github = Column(String, default="")
    # Free-form stats shown in the hero, stored as a list of {value, label}.
    stats = Column(JSON, default=list)


class Project(Base):
    __tablename__ = "projects"
    id = Column(Integer, primary_key=True)
    title = Column(String, nullable=False)
    subtitle = Column(String, default="")
    date = Column(String, default="")
    kind = Column(String, default="software")      # software | data | ml | embedded
    summary = Column(Text, default="")
    bullets = Column(JSON, default=list)           # list of strings
    tags = Column(JSON, default=list)              # list of strings
    repo = Column(String, default="")              # GitHub link (optional)
    link = Column(String, default="")              # live/demo link (optional)
    featured = Column(Boolean, default=False)
    sort = Column(Integer, default=0)              # lower shows first


class Skill(Base):
    __tablename__ = "skills"
    id = Column(Integer, primary_key=True)
    category = Column(String, nullable=False)      # e.g. "Languages & Programming"
    name = Column(String, nullable=False)          # e.g. "Python"
    level = Column(String, default="")             # optional note
    sort = Column(Integer, default=0)


class Experience(Base):
    __tablename__ = "experience"
    id = Column(Integer, primary_key=True)
    title = Column(String, nullable=False)
    org = Column(String, default="")
    role = Column(String, default="")
    period = Column(String, default="")
    kind = Column(String, default="experience")    # experience | position | education
    bullets = Column(JSON, default=list)
    sort = Column(Integer, default=0)


class Message(Base):
    __tablename__ = "messages"
    id = Column(Integer, primary_key=True)
    name = Column(String, nullable=False)
    email = Column(String, nullable=False)
    message = Column(Text, nullable=False)
    created_at = Column(DateTime, default=_now)
    read = Column(Boolean, default=False)
