from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session

from .database import Base, engine, get_db
from .models import ContactMessage, Project
from .schemas import ContactCreate, ContactReceipt, ProjectOut
from .seed import seed_projects
from .settings import settings


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    with Session(engine) as db:
        seed_projects(db)
    yield


app = FastAPI(title="Ayan Sharma Portfolio API", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/projects", response_model=list[ProjectOut])
def list_projects(db: Session = Depends(get_db)) -> list[Project]:
    return list(db.scalars(select(Project).order_by(Project.sort_order)))


@app.post(
    "/api/contact",
    response_model=ContactReceipt,
    status_code=status.HTTP_201_CREATED,
)
def create_contact_message(
    payload: ContactCreate,
    db: Session = Depends(get_db),
) -> ContactReceipt:
    # Quietly accept bot submissions without storing them.
    if payload.website.strip():
        return ContactReceipt(message="Thanks for reaching out.")

    message = ContactMessage(
        name=payload.name.strip(),
        email=str(payload.email),
        subject=payload.subject.strip(),
        message=payload.message.strip(),
    )
    db.add(message)
    db.commit()
    return ContactReceipt(message="Thanks for reaching out. Your message has been received.")
