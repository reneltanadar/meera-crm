
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.client import Client
from app.auth.routes import get_current_user
from app.schemas.client import ClientCreate, ClientUpdate, ClientResponse


router = APIRouter(
    prefix="/api/clients",
    tags=["Clients & Leads"]
)


def check_permission(user, record_type: str, action: str):
    if user.role.lower() == "admin":
        return

    permission_name = (
        f"can_{action}_{'clients' if record_type == 'client' else 'leads'}"
    )

    if not getattr(user, permission_name, False):
        raise HTTPException(
            status_code=403,
            detail=f"You do not have permission to {action} this {record_type}."
        )


# CREATE CLIENT OR LEAD
@router.post("/", response_model=ClientResponse)
def create_client(
    client_data: ClientCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    check_permission(current_user, client_data.type, "create")

    new_client = Client(**client_data.model_dump())

    db.add(new_client)
    db.commit()
    db.refresh(new_client)

    return new_client


# VIEW ALL CLIENTS OR LEADS
@router.get("/", response_model=list[ClientResponse])
def get_clients(
    client_type: str | None = None,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    query = db.query(Client)

    if client_type:
        query = query.filter(Client.type == client_type.lower())

    return query.order_by(Client.id.desc()).all()


# VIEW ONE CLIENT OR LEAD
@router.get("/{client_id}", response_model=ClientResponse)
def get_client(
    client_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    client = db.query(Client).filter(Client.id == client_id).first()

    if not client:
        raise HTTPException(status_code=404, detail="Record not found")

    return client


# UPDATE CLIENT OR LEAD
@router.put("/{client_id}", response_model=ClientResponse)
def update_client(
    client_id: int,
    client_data: ClientUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    client = db.query(Client).filter(Client.id == client_id).first()

    if not client:
        raise HTTPException(status_code=404, detail="Record not found")

    update_data = client_data.model_dump(exclude_unset=True)

    # Prevent changing a record from Client to Lead or vice versa.
    if "type" in update_data and update_data["type"] != client.type:
        raise HTTPException(
            status_code=400,
            detail="Changing the record type is not allowed."
        )

    check_permission(current_user, client.type, "edit")

    for key, value in update_data.items():
        setattr(client, key, value)

    db.commit()
    db.refresh(client)

    return client


# DELETE CLIENT OR LEAD
@router.delete("/{client_id}")
def delete_client(
    client_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    client = db.query(Client).filter(Client.id == client_id).first()

    if not client:
        raise HTTPException(status_code=404, detail="Record not found")

    check_permission(current_user, client.type, "delete")

    db.delete(client)
    db.commit()

    return {"message": "Record deleted successfully"}
