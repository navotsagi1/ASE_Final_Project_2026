import os


class Config:
    SECRET_KEY = os.getenv("SECRET_KEY")
    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URL")
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    @classmethod
    def validate(cls):
        if cls.SQLALCHEMY_DATABASE_URI is None:
            raise RuntimeError(
                "DATABASE_URL is missing. Create server/.env."
            )