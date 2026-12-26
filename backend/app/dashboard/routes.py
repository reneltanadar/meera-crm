
from datetime import date

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.models.client import Client
from app.models.project import Project
from app.auth.routes import get_current_user


router = APIRouter(
    prefix="/api/dashboard",
    tags=["Dashboard"]
)


@router.get("/stats")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    today = date.today()

    # Total clients
    total_clients = (
        db.query(func.count(Client.id))
        .filter(func.lower(Client.type) == "client")
        .scalar()
    ) or 0

    # Total leads
    total_leads = (
        db.query(func.count(Client.id))
        .filter(func.lower(Client.type) == "lead")
        .scalar()
    ) or 0

    # Total projects
    total_projects = db.query(
        func.count(Project.id)
    ).scalar() or 0

    # Ongoing projects
    ongoing_projects = (
        db.query(func.count(Project.id))
        .filter(func.lower(Project.status) == "ongoing")
        .scalar()
    ) or 0

    # Upcoming follow-ups (today or later)
    upcoming_query = (
        db.query(Client)
        .filter(Client.follow_up_date >= today)
        .order_by(Client.follow_up_date.asc())
    )

    upcoming_followups_count = upcoming_query.count()

    upcoming_followups = [
        {
            "id": client.id,
            "name": client.name,
            "company_name": client.company_name,
            "follow_up_date": client.follow_up_date
        }
        for client in upcoming_query.limit(5).all()
    ]

    return {
        "total_clients": total_clients,
        "total_leads": total_leads,
        "total_clients_and_leads": total_clients + total_leads,
        "total_projects": total_projects,
        "ongoing_projects": ongoing_projects,
        "upcoming_followups_count": upcoming_followups_count,
        "upcoming_followups": upcoming_followups
    }
