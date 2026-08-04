from dotenv import load_dotenv
from flask import Flask
from sqlalchemy import text

load_dotenv()

from .config import Config
from .extensions import db, migrate


def create_app() -> Flask:
    Config.validate()

    app = Flask(__name__)
    app.config.from_object(Config)

    db.init_app(app)


    from app import models 
    migrate.init_app(app, db)

    @app.get("/api/health")
    def health_check():
        return {
            "status": "ok",
            "message": "Assessment Management API is running",
        }

    @app.get("/api/health/database")
    def database_health_check():
        db.session.execute(text("SELECT 1"))

        return {
            "status": "ok",
            "message": "Database connection is working",
        }

    return app