
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from jose import jwt, JWTError

from app.database import get_db
from app.models.user import User
from app.auth.security import (
    verify_password,
    hash_password,
    create_access_token,
    SECRET_KEY,
    ALGORITHM
)
from app.schemas.auth import (
    LoginRequest,
    LoginResponse,
    EmployeeCreate,
    UserResponse
)
from app.schemas.auth import EmployeePermissionsUpdate


router = APIRouter(prefix="/api", tags=["Authentication"])

bearer_scheme = HTTPBearer()


# Get currently logged-in user
def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db)
):
    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = payload.get("sub")

        if user_id is None:
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication token"
            )

    except JWTError:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )

    user = db.query(User).filter(User.id == int(user_id)).first()

    if not user or not user.is_active:
        raise HTTPException(
            status_code=401,
            detail="User not found or inactive"
        )

    return user


# Admin-only access
def get_current_admin(
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    return current_user


# Login API
@router.post("/auth/login", response_model=LoginResponse)
def login(
    login_data: LoginRequest,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(
        User.email == login_data.email
    ).first()

    if not user or not verify_password(
        login_data.password,
        user.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not user.is_active:
        raise HTTPException(
            status_code=403,
            detail="Your account is inactive"
        )

    token = create_access_token(user.id, user.role)

    return {
        "access_token": token,
        "token_type": "bearer",
        "user_id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role
    }


# Get logged-in user details
@router.get("/auth/me", response_model=UserResponse)
def get_me(
    current_user: User = Depends(get_current_user)
):
    return current_user


# Admin creates Employee account

@router.post("/users", response_model=UserResponse)
def create_employee(
    employee_data: EmployeeCreate,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin)
):
    existing_user = db.query(User).filter(
        User.email == employee_data.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    new_employee = User(
        name=employee_data.name,
        email=employee_data.email,
        password_hash=hash_password(employee_data.password),
        role="employee",

        can_create_clients=employee_data.can_create_clients,
        can_edit_clients=employee_data.can_edit_clients,
        can_delete_clients=employee_data.can_delete_clients,

        can_create_leads=employee_data.can_create_leads,
        can_edit_leads=employee_data.can_edit_leads,
        can_delete_leads=employee_data.can_delete_leads
    )

    db.add(new_employee)
    db.commit()
    db.refresh(new_employee)

    return new_employee



# VIEW ALL EMPLOYEES
@router.get("/users", response_model=list[UserResponse])
def get_employees(
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin)
):
    employees = (
        db.query(User)
        .filter(User.role == "employee")
        .order_by(User.id.desc())
        .all()
    )

    return employees


# UPDATE EMPLOYEE PERMISSIONS
@router.patch("/users/{user_id}/permissions", response_model=UserResponse)
def update_employee_permissions(
    user_id: int,
    permissions: EmployeePermissionsUpdate,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin)
):
    employee = (
        db.query(User)
        .filter(User.id == user_id, User.role == "employee")
        .first()
    )

    if not employee:
        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    permission_data = permissions.model_dump(exclude_unset=True)

    if not permission_data:
        raise HTTPException(
            status_code=400,
            detail="No permissions were provided"
        )

    for key, value in permission_data.items():
        if value is not None:
            setattr(employee, key, value)

    db.commit()
    db.refresh(employee)

    return employee
