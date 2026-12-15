from pydantic import BaseModel, ConfigDict, EmailStr, Field, HttpUrl


class CaseStudy(BaseModel):
    overview: str
    role: str
    technologies: list[str]
    highlights: list[str]
    challenge: str
    result: str


class ProjectOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    slug: str
    title: str
    category: str
    date_label: str
    tagline: str
    description: str
    technologies: list[str]
    graphic_label: str
    live_url: HttpUrl | None
    repo_url: HttpUrl | None
    case_study: CaseStudy


class ContactCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    subject: str = Field(min_length=3, max_length=160)
    message: str = Field(min_length=10, max_length=5000)
    website: str = Field(default="", max_length=200)


class ContactReceipt(BaseModel):
    message: str
