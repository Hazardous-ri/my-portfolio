"""
seed.py
-------
Fills the database with your real resume data the FIRST time the app runs
(only if the tables are empty). After that, you edit everything from the
admin dashboard — this file is just the starting point.

The framing here is deliberately SOFTWARE-FIRST: languages and data/ML come
first, the ECE coursework is presented as the foundation underneath.
"""
from database import SessionLocal
from models import Profile, Project, Skill, Experience


def seed_if_empty() -> None:
    db = SessionLocal()
    try:
        if db.query(Profile).first() is None:
            db.add(Profile(
                name="Rishabh Mishra",
                role="Software Engineer · ML in progress",
                headline="I turn signals into software.",
                subheadline=(
                    "An ECE student who fell for code. I build software from "
                    "first principles — and I'm on my way into machine learning."
                ),
                bio=(
                    "My background is Electronics & Communication, so I understand "
                    "systems from the silicon up. But my work lives in software: "
                    "writing Python, solving data-structure problems, and turning "
                    "messy real-world data into something a program can reason about. "
                    "Projects like a Python water-quality model and pollution tracking "
                    "are my on-ramp into machine learning — the direction I'm "
                    "building toward next."
                ),
                location="IIIT Una, Himachal Pradesh, India",
                status="Open to software & ML internships",
                email="rishabhmi309@gmail.com",
                phone="+917879530463",
                linkedin="https://www.linkedin.com/in/rishabh-mishra-661745323",
                github="https://github.com/rishabhmi309",
                stats=[
                    {"value": "100+", "label": "DSA problems solved"},
                    {"value": "7.52", "label": "CGPA (current)"},
                    {"value": "3", "label": "Projects shipped"},
                    {"value": "4+", "label": "Languages"},
                ],
            ))

        if db.query(Project).first() is None:
            db.add_all([
                Project(
                    title="Water Hardness Detection Model",
                    subtitle="Python data-analysis model — my ML on-ramp",
                    date="2025", kind="data", featured=True, sort=0,
                    summary="A Python model that judges water quality from turbidity (NTU) data.",
                    bullets=[
                        "Built a Python pipeline to assess water quality using NTU (Nephelometric Turbidity Units).",
                        "Applied data preprocessing and analysis to evaluate hardness and quality.",
                        "Surfaced insights through data visualization and interpretation.",
                        "Groundwork for supervised ML: clean data in, prediction out.",
                    ],
                    tags=["Python", "Pandas", "NumPy", "Matplotlib", "scikit-learn", "Data Analysis"],
                ),
                Project(
                    title="PolluTrack",
                    subtitle="Environmental data monitoring",
                    date="2025", kind="data", sort=1,
                    summary="Tracking and analyzing pollution levels from environmental data.",
                    bullets=[
                        "Tracked and analyzed pollution levels using real environmental data.",
                        "Drove project planning, implementation, and monitoring strategy.",
                        "Focused on turning raw readings into clear analysis and reporting.",
                    ],
                    tags=["Python", "Data Analysis", "Monitoring", "Reporting"],
                ),
                Project(
                    title="Smart Car Automation System",
                    subtitle="Embedded control logic across multiple sensors",
                    date="May 2025", kind="embedded", sort=2,
                    summary="Sensor-driven automation: the control software behind a self-adjusting car.",
                    bullets=[
                        "Wrote the decision logic coordinating a rain sensor, LDR, relays, and DC motors.",
                        "Automatic headlights that respond to ambient light via an LDR.",
                        "Rain-sensing automatic wipers and multi-sensor autonomous decisions.",
                        "Simulated and validated the full system in Proteus before hardware.",
                    ],
                    tags=["C / Embedded", "Arduino", "Sensors", "Control Logic", "Proteus"],
                ),
            ])

        if db.query(Skill).first() is None:
            groups = {
                "Languages & Programming": ["Python", "C++", "C", "Java", "HTML", "CSS"],
                "Data & Machine Learning": ["Pandas", "NumPy", "Matplotlib", "scikit-learn"],
                "CS & Math Foundations": [
                    "Data Structures & Algorithms", "Linear Algebra",
                    "Probability & Random Processes", "Discrete Maths",
                ],
                "Developer Tools": ["Git", "GitHub", "VS Code"],
                "Systems & Hardware (ECE core)": [
                    "Signals & Systems", "Microprocessors & Microcontrollers",
                    "Digital Electronics", "Control Systems", "Proteus", "Arduino IDE",
                ],
            }
            sort = 0
            for category, names in groups.items():
                for n in names:
                    db.add(Skill(category=category, name=n, sort=sort))
                    sort += 1

        if db.query(Experience).first() is None:
            db.add_all([
                Experience(
                    title="B.Tech — Electronics & Communication Engineering",
                    org="Indian Institute of Information Technology, Una",
                    role="CGPA 7.52 (current) · Roll No. 24258",
                    period="2024 — Present", kind="education", sort=0,
                    bullets=["Coursework spans programming, data structures, probability, and signals."],
                ),
                Experience(
                    title="Senior Secondary", org="M.P. Board", role="86.2%",
                    period="2024", kind="education", sort=1, bullets=[],
                ),
                Experience(
                    title="Secondary", org="M.P. Board", role="96.0%",
                    period="2022", kind="education", sort=2, bullets=[],
                ),
                Experience(
                    title="Hack The Hills — Hackathon", org="", role="Participant",
                    period="2025", kind="experience", sort=3,
                    bullets=[
                        "Built under time pressure in a team to solve a real-world problem.",
                        "Sharpened rapid prototyping and collaboration.",
                    ],
                ),
                Experience(
                    title="Drone Bootcamp", org="", role="Participant",
                    period="2025", kind="experience", sort=4,
                    bullets=[
                        "Hands-on training in drone technology and its applications.",
                        "Exposure to flight systems, controls, and real-world use cases.",
                    ],
                ),
                Experience(
                    title="Volunteer — Aavesh Club",
                    org="Indian Institute of Information Technology, Una",
                    role="Volunteer", period="Aug 2024 — Apr 2025",
                    kind="position", sort=5, bullets=[],
                ),
            ])

        db.commit()
    finally:
        db.close()
