
from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.database import get_db
from app.models.project import Project
from app.models.user import User
from app.models.client import Client
from app.auth.routes import get_current_user, get_current_admin


router = APIRouter(prefix="/api/projects", tags=["Projects"])


# REQUEST SCHEMAS

class ProjectCreate(BaseModel):
    project_name: str
    client_id: int
    description: str | None = None
    status: str = "planning"
    start_date: date | None = None
    end_date: date | None = None
    team_lead_id: int
    team_member_ids: list[int] = Field(default_factory=list)


class ProjectUpdate(BaseModel):
    project_name: str | None = None
    client_id: int | None = None
    description: str | None = None
    status: str | None = None
    start_date: date | None = None
    end_date: date | None = None


class ProjectTeamUpdate(BaseModel):
    team_member_ids: list[int]


# HELPER FUNCTIONS

def validate_employee_ids(db, employee_ids):
    employee_ids = list(dict.fromkeys(employee_ids))

    if not employee_ids:
        return []

    employees = (
        db.query(User)
        .filter(
            User.id.in_(employee_ids),
            User.role == "employee",
            User.is_active == True
        )
        .all()
    )

    if len(employees) != len(employee_ids):
        raise HTTPException(
            status_code=400,
            detail="One or more selected employees are invalid or inactive"
        )

    return employees


def get_project_or_404(db, project_id):
    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    return project


def check_project_access(project, user):
    if user.role == "admin":
        return

    is_team_lead = project.team_lead_id == user.id
    is_team_member = any(
        member.id == user.id for member in project.team_members
    )

    if not is_team_lead and not is_team_member:
        raise HTTPException(
            status_code=403,
            detail="You do not have access to this project"
        )


def project_response(project):
    return {
        "id": project.id,
        "project_name": project.project_name,
        "client_id": project.client_id,
        "description": project.description,
        "status": project.status,
        "start_date": project.start_date,
        "end_date": project.end_date,
        "team_lead_id": project.team_lead_id,
        "team_member_ids": [
            member.id for member in project.team_members
        ],
        "created_at": project.created_at
    }


# CREATE PROJECT - ADMIN ONLY

@router.post("/")
def create_project(
    data: ProjectCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    client = db.query(Client).filter(
        Client.id == data.client_id
    ).first()

    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    if data.end_date and data.start_date and data.end_date < data.start_date:
        raise HTTPException(
            status_code=400,
            detail="End date cannot be before start date"
        )

    if data.team_lead_id in data.team_member_ids:
        raise HTTPException(
            status_code=400,
            detail="Team Lead should not also be a Team Member"
        )

    team_lead = validate_employee_ids(db, [data.team_lead_id])[0]
    team_members = validate_employee_ids(db, data.team_member_ids)

    project = Project(
        project_name=data.project_name,
        client_id=data.client_id,
        description=data.description,
        status=data.status,
        start_date=data.start_date,
        end_date=data.end_date,
        team_lead_id=team_lead.id,
        team_members=team_members
    )

    db.add(project)
    db.commit()
    db.refresh(project)

    return project_response(project)


# VIEW PROJECTS

@router.get("/")
def get_projects(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Project)

    if current_user.role != "admin":
        query = query.filter(
            or_(
                Project.team_lead_id == current_user.id,
                Project.team_members.any(User.id == current_user.id)
            )
        )

    projects = query.order_by(Project.id.desc()).all()
    return [project_response(project) for project in projects]


# VIEW SINGLE PROJECT

@router.get("/{project_id}")
def get_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = get_project_or_404(db, project_id)
    check_project_access(project, current_user)
    return project_response(project)


# UPDATE PROJECT - ADMIN ONLY

@router.put("/{project_id}")
def update_project(
    project_id: int,
    data: ProjectUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    project = get_project_or_404(db, project_id)
    update_data = data.model_dump(exclude_unset=True)

    if "client_id" in update_data:
        client = db.query(Client).filter(
            Client.id == update_data["client_id"]
        ).first()

        if not client:
            raise HTTPException(status_code=404, detail="Client not found")

    new_start = update_data.get("start_date", project.start_date)
    new_end = update_data.get("end_date", project.end_date)

    if new_start and new_end and new_end < new_start:
        raise HTTPException(
            status_code=400,
            detail="End date cannot be before start date"
        )

    for key, value in update_data.items():
        setattr(project, key, value)

    db.commit()
    db.refresh(project)
    return project_response(project)


# MANAGE PROJECT TEAM - ADMIN OR ASSIGNED TEAM LEAD

@router.put("/{project_id}/team")
def update_project_team(
    project_id: int,
    data: ProjectTeamUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = get_project_or_404(db, project_id)

    is_admin = current_user.role == "admin"
    is_team_lead = project.team_lead_id == current_user.id

    if not (is_admin or is_team_lead):
        raise HTTPException(
            status_code=403,
            detail="Only Admin or this project's Team Lead can manage its team"
        )

    if project.team_lead_id in data.team_member_ids:
        raise HTTPException(
            status_code=400,
            detail="Team Lead should not also be a Team Member"
        )

    team_members = validate_employee_ids(db, data.team_member_ids)

    project.team_members = team_members

    db.commit()
    db.refresh(project)

    return project_response(project)


# DELETE PROJECT - ADMIN ONLY

@router.delete("/{project_id}")
def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    project = get_project_or_404(db, project_id)

    db.delete(project)
    db.commit()

    return {"message": "Project deleted successfully"}


# GET AVAILABLE EMPLOYEES FOR PROJECT TEAM MANAGEMENT
@router.get("/{project_id}/available-members")
def get_available_members(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = get_project_or_404(db, project_id)

    if (
        current_user.role != "admin"
        and project.team_lead_id != current_user.id
    ):
        raise HTTPException(
            status_code=403,
            detail="Only Admin or this project's Team Lead can manage its team"
        )

    employees = (
        db.query(User)
        .filter(
            User.role == "employee",
            User.is_active == True
        )
        .order_by(User.name)
        .all()
    )

    return [
        {
            "id": employee.id,
            "name": employee.name,
            "email": employee.email
        }
        for employee in employees
    ]
