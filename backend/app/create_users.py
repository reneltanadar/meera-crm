from getpass import getpass

from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.user import User
from app.auth.security import hash_password


def create_user(db: Session):

    name = input("Enter name: ").strip()
    email = input("Enter email: ").strip().lower()

    role = input("Enter role (admin/employee): ").strip().lower()

    if role not in ["admin", "employee"]:
        print("Invalid role.")
        return

    if db.query(User).filter(User.email == email).first():
        print("This email already exists.")
        return

    password = getpass("Enter password: ")
    confirm_password = getpass("Confirm password: ")

    if password != confirm_password:
        print("Passwords do not match.")
        return

    if len(password) < 8:
        print("Password must contain at least 8 characters.")
        return

    user = User(
        name=name,
        email=email,
        password_hash=hash_password(password),
        role=role,
        is_active=True
    )

    db.add(user)
    db.commit()

    print(f"{role.capitalize()} account created successfully!")


if __name__ == "__main__":

    db = SessionLocal()

    try:
        create_user(db)
    finally:
        db.close()