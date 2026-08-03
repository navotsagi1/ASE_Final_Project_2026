from flask import Flask

def create_app() -> Flask:
    app = Flask(__name__)

    @app.get("/api/health")
    def health_check():
        return {
            "status": "ok",
            "message": "Assessment Management API is running",
        }


    return app