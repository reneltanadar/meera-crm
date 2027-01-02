from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from app.database import engine
from app.auth.routes import router as auth_router
from app.dashboard.routes import router as dashboard_router
from app.clients.routes import router as clients_router
from app.projects.routes import router as projects_router

app = FastAPI(
    title="MeeraAI CRM API",
    description="Backend API for MeeraAI Internal CRM",
    version="1.0.0"
)

# Allow frontend to communicate with backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(dashboard_router)
app.include_router(clients_router)
app.include_router(projects_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to MeeraAI CRM API"
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "success",
        "message": "Backend connected successfully!"
    }

@app.get("/api/db-check")
def database_check():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "success",
            "message": "PostgreSQL connected successfully!"
        }

    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }