"""
database.py
-----------
Sets up the connection to the SQLite database.

SQLite is a database that lives in a single file (portfolio.db). No separate
database server to install or run — perfect for a personal site. When you
outgrow it, you can switch to PostgreSQL by changing DATABASE_URL only.
"""
from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# The .db file sits next to this file, inside the backend/ folder.
BASE_DIR = Path(__file__).resolve().parent
DATABASE_URL = f"sqlite:///{BASE_DIR / 'portfolio.db'}"

# check_same_thread=False is required for SQLite when used with a web server.
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    """FastAPI dependency: hands each request its own database session,
    then closes it afterwards. Used with Depends(get_db)."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
