import re
from datetime import date, datetime, timezone
from typing import Annotated, Literal
from urllib.parse import urlparse

from pydantic import AfterValidator, AwareDatetime, BaseModel, BeforeValidator, Field, StringConstraints, model_validator

# Project categories: the four areas in display order (Finance added as the fourth area in
# December 2026), plus "Other"
CategoryName = Literal["Strategy", "Finance", "Data & Analytics", "Market & Business Intelligence", "Other"]

# Names used before December 2026. Still accepted on read and on write, and normalised to the
# new names, so the API works before and after scripts/migrate_categories.py has been run.
LEGACY_CATEGORIES: dict[str, str] = {
    "Analytics": "Data & Analytics",
    "Market Intelligence": "Market & Business Intelligence",
}


def normalise_category(value: object) -> object:
    return LEGACY_CATEGORIES.get(value, value) if isinstance(value, str) else value


def category_aliases(category: str) -> list[str]:
    """Every stored value that means `category` (the new name plus any legacy names)."""
    return [category, *[old for old, new in LEGACY_CATEGORIES.items() if new == category]]


Category = Annotated[CategoryName, BeforeValidator(normalise_category)]
# Accepted as a query parameter: the new names and the legacy ones
CategoryParam = Literal[
    "Strategy", "Finance", "Data & Analytics", "Market & Business Intelligence", "Other",
    "Analytics", "Market Intelligence",
]

AuthorType = Literal["host", "group", "individual"]
# What a project document is. Documents without the field are projects.
ProjectKind = Literal["project", "capital_forum"]


def _check_url(value: str) -> str:
    """Accept http(s) URLs or paths of files uploaded through this API."""
    value = value.strip()
    if value.startswith("/files/"):
        if ".." in value or "\\" in value:
            raise ValueError("invalid file path")
        return value
    parsed = urlparse(value)
    if parsed.scheme in {"http", "https"} and parsed.netloc:
        return value
    raise ValueError("must be an http(s) URL or an uploaded file path")


Url = Annotated[str, StringConstraints(max_length=500), AfterValidator(_check_url)]
Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)]
Tag = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=30)]


class ProjectLink(BaseModel):
    label: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=60)]
    url: Url


class ProjectBase(BaseModel):
    title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=3, max_length=120)]
    summary: Annotated[str, StringConstraints(strip_whitespace=True, min_length=10, max_length=300)]
    description: Annotated[str, StringConstraints(strip_whitespace=True, max_length=10000)] = ""
    category: Category
    # Who did the work: the host (TFQX itself), a group, or an individual
    author_type: AuthorType
    author_name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]
    members: list[Name] = Field(default_factory=list, max_length=15)
    tags: list[Tag] = Field(default_factory=list, max_length=8)
    cover_image: Url | None = None
    links: list[ProjectLink] = Field(default_factory=list, max_length=8)
    completed_on: date | None = None
    featured: bool = False
    # "capital_forum" = a Capital Forum report (shown on /capital-forum, never on /work)
    kind: ProjectKind = "project"

    # Case-study fields (all optional; documents saved before they existed read as empty)
    outcome: Annotated[str, StringConstraints(strip_whitespace=True, max_length=160)] = ""  # one line, on cards
    question: Annotated[str, StringConstraints(strip_whitespace=True, max_length=3000)] = ""
    approach: Annotated[str, StringConstraints(strip_whitespace=True, max_length=5000)] = ""
    findings: Annotated[str, StringConstraints(strip_whitespace=True, max_length=5000)] = ""
    client_quote: Annotated[str, StringConstraints(strip_whitespace=True, max_length=600)] = ""
    client_quote_by: Annotated[str, StringConstraints(strip_whitespace=True, max_length=120)] = ""  # e.g. "Name, Role, Company"

    # Capital Forum reports: the report itself, as a file uploaded through /api/uploads (/files/...)
    # or an http(s) URL. Optional; documents saved before it existed read as None.
    report_file: Url | None = None


class ProjectOut(ProjectBase):
    id: str
    created_at: datetime
    updated_at: datetime
    views: int = 0  # counted by POST /api/projects/{id}/view; never set by the host


class ProjectList(BaseModel):
    items: list[ProjectOut]
    total: int


class CategoryCount(BaseModel):
    category: CategoryName
    count: int


class CategoryCountList(BaseModel):
    items: list[CategoryCount]


# ---------------------------------------------------------------- enquiries

EnquiryType = Literal["company", "student", "other"]
EnquiryStatus = Literal["new", "handled"]

_EMAIL_RE = re.compile(r"[^@\s]+@[^@\s]+\.[^@\s]+")


def _check_email(value: str) -> str:
    value = value.strip().lower()
    if not _EMAIL_RE.fullmatch(value):
        raise ValueError("enter a valid email address")
    return value


Email = Annotated[str, StringConstraints(strip_whitespace=True, max_length=254), AfterValidator(_check_email)]

# "Start a project" fields (docs/website-content.md, Start a Project). Added December 2026; all
# optional, and enquiries stored before then read with the defaults.
# The four areas plus "Not sure". Legacy names are normalised like project categories.
EnquiryArea = Literal["Strategy", "Finance", "Data & Analytics", "Market & Business Intelligence", "Not sure"]
ShortText = Annotated[str, StringConstraints(strip_whitespace=True, max_length=100)]

_BARE_DOMAIN_RE = re.compile(r"[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+(?::\d{1,5})?(?:[/?#]\S*)?", re.I)


def _empty_to_none(value: object) -> object:
    return None if isinstance(value, str) and not value.strip() else value


def _check_company_url(value: str) -> str:
    """A full http(s) URL, or a bare domain such as example.com (stored as https://example.com)."""
    value = value.strip()
    if "://" not in value:
        if not _BARE_DOMAIN_RE.fullmatch(value):
            raise ValueError("enter a web address such as example.com or https://www.linkedin.com/company/...")
        value = f"https://{value}"
    parsed = urlparse(value)
    if parsed.scheme not in {"http", "https"} or not parsed.netloc or "." not in parsed.netloc or " " in value:
        raise ValueError("enter a web address such as example.com or https://www.linkedin.com/company/...")
    return value


CompanyUrl = Annotated[
    str, StringConstraints(strip_whitespace=True, max_length=200), AfterValidator(_check_company_url)
]


class EnquiryCreate(BaseModel):
    type: EnquiryType
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=100)]
    email: Email
    # Company name, or college / university for students (optional)
    organization: Annotated[str, StringConstraints(strip_whitespace=True, max_length=150)] = ""
    message: Annotated[str, StringConstraints(strip_whitespace=True, min_length=10, max_length=3000)]
    # Start a project (optional; "" or missing = not given). Not named `website`: that is the honeypot.
    stage: ShortText = ""
    area: Annotated[EnquiryArea | None, BeforeValidator(normalise_category), BeforeValidator(_empty_to_none)] = None
    timeline: ShortText = ""
    budget: ShortText = ""
    company_url: Annotated[CompanyUrl | None, BeforeValidator(_empty_to_none)] = None  # website or LinkedIn
    # Honeypot: hidden on the page, so only bots fill it in. Never stored.
    website: str = Field(default="", max_length=200)


class EnquiryOut(BaseModel):
    id: str
    type: EnquiryType
    name: str
    email: str
    organization: str = ""
    message: str
    stage: str = ""
    area: str | None = None
    timeline: str = ""
    budget: str = ""
    company_url: str | None = None
    status: EnquiryStatus
    created_at: datetime


class EnquiryList(BaseModel):
    items: list[EnquiryOut]
    total: int
    new_count: int  # unread enquiries across the whole inbox, whatever the filter


class EnquiryStatusUpdate(BaseModel):
    status: EnquiryStatus


# ------------------------------------------------------- openings and applications

OpeningStatus = Literal["open", "closed"]
OpeningKind = Literal["project", "role"]  # a project opening or a role opening
StudyYear = Literal["First year", "Second year", "Third year", "Fourth year", "Postgraduate", "Other"]
ApplicationStatus = Literal["new", "shortlisted", "declined"]


def _check_http_url(value: str) -> str:
    parsed = urlparse(value.strip())
    if parsed.scheme in {"http", "https"} and parsed.netloc:
        return value.strip()
    raise ValueError("must be a web address starting with http:// or https://")


HttpUrl = Annotated[str, StringConstraints(strip_whitespace=True, max_length=300), AfterValidator(_check_http_url)]
Line = Annotated[str, StringConstraints(strip_whitespace=True, max_length=80)]


Skill = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=40)]
ListItem = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=160)]


class OpeningBase(BaseModel):
    title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=3, max_length=100)]
    # Team or vertical the role belongs to (optional): shown as a label. Legacy team names
    # ("Analytics", "Market Intelligence") are read and saved as the new ones, like project categories.
    group: Annotated[
        str, BeforeValidator(normalise_category), StringConstraints(strip_whitespace=True, max_length=60)
    ] = ""
    summary: Annotated[str, StringConstraints(strip_whitespace=True, min_length=10, max_length=300)]
    description: Annotated[str, StringConstraints(strip_whitespace=True, max_length=5000)] = ""
    eligibility: Line = ""  # e.g. "First year students"
    commitment: Line = ""  # e.g. "Six to eight hours a week"
    duration: Line = ""  # e.g. "One academic year"
    order: int = Field(default=100, ge=0, le=10000)  # lower numbers are listed first
    status: OpeningStatus = "open"
    # Added December 2026. Documents saved before then read with these defaults.
    kind: OpeningKind = "project"
    apply_url: HttpUrl | None = None  # this opening's Google Form; the site falls back to its default form
    deadline: date | None = None  # last day to apply; hidden publicly after this day ends (India time)
    skills: list[Skill] = Field(default_factory=list, max_length=10)  # skills needed (optional)
    team_size: Annotated[str, StringConstraints(strip_whitespace=True, max_length=40)] = ""  # e.g. "4 to 5 students"
    # Shown on the opening's page as "What you would do" / "What we look for" (optional; added
    # December 2026, so older openings read as empty lists)
    responsibilities: list[ListItem] = Field(default_factory=list, max_length=8)
    requirements: list[ListItem] = Field(default_factory=list, max_length=8)


class OpeningOut(OpeningBase):
    id: str
    created_at: datetime
    updated_at: datetime
    deadline_passed: bool = False  # the deadline day has ended (India time)
    closed: bool = False  # not accepting applications: status "closed" or deadline passed
    closing_soon: bool = False  # open, and the deadline is 7 days away or less (calculated, not stored)


class OpeningList(BaseModel):
    items: list[OpeningOut]


class OpeningManageOut(OpeningOut):
    applications: int = 0
    new_applications: int = 0


class OpeningManageList(BaseModel):
    items: list[OpeningManageOut]


class ApplicationCreate(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=100)]
    email: Email
    college: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=150)]
    year: StudyYear
    message: Annotated[str, StringConstraints(strip_whitespace=True, min_length=20, max_length=3000)]
    link: HttpUrl | None = None  # LinkedIn, résumé or portfolio (optional)
    website: str = Field(default="", max_length=200)  # honeypot: never stored


class ApplicationOut(BaseModel):
    id: str
    opening_id: str
    opening_title: str
    name: str
    email: str
    college: str
    year: StudyYear
    message: str
    link: str | None = None
    status: ApplicationStatus
    created_at: datetime


class ApplicationList(BaseModel):
    items: list[ApplicationOut]
    total: int
    new_count: int  # unread applications across all openings, whatever the filter


class ApplicationStatusUpdate(BaseModel):
    status: ApplicationStatus

# ---------- Events (added December 2026; a new collection, so there are no older documents) ----------

EventKind = Literal["workshop", "talk", "competition", "orientation", "other"]
EventStatus = Literal["published", "draft"]


def _to_utc(value: datetime) -> datetime:
    return value.astimezone(timezone.utc)


# Must carry a time zone (e.g. "2026-12-20T18:00:00+05:30"); stored in UTC
UtcDatetime = Annotated[AwareDatetime, AfterValidator(_to_utc)]


class EventBase(BaseModel):
    title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=3, max_length=120)]
    kind: EventKind = "other"
    description: Annotated[str, StringConstraints(strip_whitespace=True, max_length=2000)] = ""
    organiser: Annotated[str, StringConstraints(strip_whitespace=True, max_length=100)] = ""
    starts_at: UtcDatetime
    ends_at: UtcDatetime | None = None
    venue: Annotated[str, StringConstraints(strip_whitespace=True, max_length=120)] = ""
    online_url: HttpUrl | None = None
    registration_url: HttpUrl | None = None
    image: Url | None = None  # an uploaded file (/files/...) or an http(s) address
    status: EventStatus = "draft"

    @model_validator(mode="after")
    def _ends_after_start(self):
        if self.ends_at is not None and self.ends_at < self.starts_at:
            raise ValueError("ends_at must not be before starts_at")
        return self


class EventOut(EventBase):
    id: str
    created_at: datetime
    updated_at: datetime
    finished: bool = False  # the event has ended (ends_at, or starts_at when there is no end time)


class EventList(BaseModel):
    items: list[EventOut]
    # Published events in each group, whatever ?when= asked for (for the tabs on /events)
    upcoming_count: int = 0
    past_count: int = 0


class EventManageList(BaseModel):
    items: list[EventOut]


# ---------- Team (added December 2026; a new collection, so there are no older documents) ----------

TeamSection = Literal["leadership", "directorate", "associate"]
TeamStatus = Literal["published", "draft"]
TEAM_SECTIONS: tuple[str, ...] = ("leadership", "directorate", "associate")  # display order

_TEAM_PHOTO_RE = re.compile(r"^/(files|team)/[A-Za-z0-9][A-Za-z0-9._-]*\.(jpe?g|png|webp)$", re.I)


def _check_team_photo(value: str) -> str:
    """An uploaded photo (/files/...) or one of the site's own photos (/team/... in frontend/public)."""
    value = value.strip()
    if ".." in value or not _TEAM_PHOTO_RE.match(value):
        raise ValueError("must be an uploaded photo (/files/...) or a site photo (/team/...)")
    return value


TeamPhoto = Annotated[str, StringConstraints(max_length=200), AfterValidator(_check_team_photo)]


class TeamBase(BaseModel):
    # Empty only for a vacant role ("We're hiring" card)
    name: Annotated[str, StringConstraints(strip_whitespace=True, max_length=80)] = ""
    title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]
    section: TeamSection
    photo: Annotated[TeamPhoto | None, BeforeValidator(_empty_to_none)] = None
    linkedin: Annotated[HttpUrl | None, BeforeValidator(_empty_to_none)] = None
    order: int = Field(default=100, ge=0, le=10000)  # lower numbers first within a section
    vacant: bool = False  # an open role: title only, links to /openings
    status: TeamStatus = "draft"

    @model_validator(mode="after")
    def _vacant_or_named(self):
        if self.vacant:
            # An open role has no person: drop anything that belongs to one
            self.name, self.photo, self.linkedin = "", None, None
        elif not self.name:
            raise ValueError("a name is required unless this is an open role")
        return self


class TeamOut(TeamBase):
    id: str
    created_at: datetime
    updated_at: datetime


class TeamList(BaseModel):
    items: list[TeamOut]


class TeamReorder(BaseModel):
    """Entry ids in their new order; each gets order 10, 20, 30... (ids not listed are left alone)."""
    ids: list[Annotated[str, StringConstraints(min_length=1, max_length=40)]] = Field(min_length=1, max_length=200)
