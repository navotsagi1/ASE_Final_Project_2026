from dotenv import load_dotenv
from flask import Flask
from sqlalchemy import text

load_dotenv()

from app.config import Config
from app.extensions import db, migrate
from app.routes.auth import auth_bp
from app.routes.course import courses_bp



def create_app() -> Flask:
    Config.validate()

    app = Flask(__name__)
    app.config.from_object(Config)

    db.init_app(app)

    # Import models so SQLAlchemy/Alembic discovers them
    from app import models

    migrate.init_app(app, db)

    # Register API blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(courses_bp)
    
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