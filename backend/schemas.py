"""
schemas.py
----------
Pydantic "schemas" describe the shape of data going IN and OUT of the API.
FastAPI uses them to validate requests and to shape JSON responses.

Think of models.py as "how data is stored" and schemas.py as
"how data looks on the wire" (the JSON the browser sends/receives).
"""
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, Field, ConfigDict

ORM = ConfigDict(from_attributes=True)


# ---------- Profile ----------
class Stat(BaseModel):
    value: str
    label: str


class ProfileOut(BaseModel):
    model_config = ORM
    name: str
    role: str
    headline: str
    subheadline: str
    bio: str
    location: str
    status: str
    email: str
    phone: str
    linkedin: str
    github: str
    stats: list[Stat] = []


class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    role: Optional[str] = None
    headline: Optional[str] = None
    subheadline: Optional[str] = None
    bio: Optional[str] = None
    location: Optional[str] = None
    status: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    linkedin: Optional[str] = None
    github: Optional[str] = None
    stats: Optional[list[Stat]] = None


# ---------- Project ----------
class ProjectBase(BaseModel):
    title: str
    subtitle: str = ""
    date: str = ""
    kind: str = "software"
    summary: str = ""
    bullets: list[str] = []
    tags: list[str] = []
    repo: str = ""
    link: str = ""
    featured: bool = False
    sort: int = 0


class ProjectOut(ProjectBase):
    model_config = ORM
    id: int


class ProjectCreate(ProjectBase):
    pass


# ---------- Skill ----------
class SkillBase(BaseModel):
    category: str
    name: str
    level: str = ""
    sort: int = 0


class SkillOut(SkillBase):
    model_config = ORM
    id: int


class SkillCreate(SkillBase):
    pass


# ---------- Experience ----------
class ExperienceBase(BaseModel):
    title: str
    org: str = ""
    role: str = ""
    period: str = ""
    kind: str = "experience"
    bullets: list[str] = []
    sort: int = 0


class ExperienceOut(ExperienceBase):
    model_config = ORM
    id: int


class ExperienceCreate(ExperienceBase):
    pass


# ---------- Message ----------
class MessageCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    message: str = Field(min_length=1, max_length=4000)


class MessageOut(BaseModel):
    model_config = ORM
    id: int
    name: str
    email: str
    message: str
    created_at: datetime
    read: bool


# ---------- Auth ----------
class LoginIn(BaseModel):
    password: str


class TokenOut(BaseModel):
    token: str
