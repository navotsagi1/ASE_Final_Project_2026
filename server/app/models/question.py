from app.extensions import db


class Question(db.Model):
    __tablename__ = "questions"

    id = db.Column(db.Integer, primary_key=True)

    assessment_id = db.Column(
        db.Integer,
        db.ForeignKey("assessments.id"),
        nullable=False
    )

    text = db.Column(
        db.Text,
        nullable=False
    )

    question_type = db.Column(
        db.String(30),
        nullable=False
    )

    points = db.Column(
        db.Float,
        nullable=False,
        default=1.0
    )

    position = db.Column(
        db.Integer,
        nullable=False
    )