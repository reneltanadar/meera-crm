
from datetime import date, datetime, timezone

from sqlalchemy import (
    String, Text, Date, DateTime,
    ForeignKey, Table, Column
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from app.models.user import User

# Connect multiple employees to multiple projects
project_members = Table(
    "project_members",
    Base.metadata,
    Column(
        "project_id",
        ForeignKey("projects.id", ondelete="CASCADE"),
        primary_key=True
    ),
    Column(
        "user_id",
        ForeignKey("users.id", ondelete="CASCADE"),
        primary_key=True
    )
)


class Project(Base):
    __tablename__ = "projects"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    project_name: Mapped[str] = mapped_column(String(150))

    client_id: Mapped[int] = mapped_column(
        ForeignKey("clients.id", ondelete="RESTRICT"),
        index=True
    )

    description: Mapped[str | None] = mapped_column(
        Text, nullable=True
    )

    status: Mapped[str] = mapped_column(String(30))

    start_date: Mapped[date | None] = mapped_column(
        Date, nullable=True
    )

    end_date: Mapped[date | None] = mapped_column(
        Date, nullable=True
    )

    # Assigned Team Lead
    team_lead_id: Mapped[int | None] = mapped_column(
        ForeignKey("users.id", ondelete="RESTRICT"),
        nullable=True,
        index=True
    )

    # Team Lead relationship
    team_lead: Mapped["User | None"] = relationship(
        "User",
        foreign_keys=[team_lead_id],
        back_populates="led_projects"
    )

    # Project team members
    team_members: Mapped[list["User"]] = relationship(
        "User",
        secondary=project_members,
        back_populates="assigned_projects"
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )
