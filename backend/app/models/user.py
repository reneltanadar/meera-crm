
from sqlalchemy import String, Boolean
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100))
    email: Mapped[str] = mapped_column(
        String(150), unique=True, index=True
    )
    password_hash: Mapped[str] = mapped_column(String(255))
    role: Mapped[str] = mapped_column(String(20))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    # Client permissions
    can_create_clients: Mapped[bool] = mapped_column(
        Boolean, default=False, server_default="false", nullable=False
    )
    can_edit_clients: Mapped[bool] = mapped_column(
        Boolean, default=False, server_default="false", nullable=False
    )
    can_delete_clients: Mapped[bool] = mapped_column(
        Boolean, default=False, server_default="false", nullable=False
    )

    # Lead permissions
    can_create_leads: Mapped[bool] = mapped_column(
        Boolean, default=False, server_default="false", nullable=False
    )
    can_edit_leads: Mapped[bool] = mapped_column(
        Boolean, default=False, server_default="false", nullable=False
    )
    can_delete_leads: Mapped[bool] = mapped_column(
        Boolean, default=False, server_default="false", nullable=False
    )
