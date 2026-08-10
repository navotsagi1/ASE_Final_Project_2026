from app.extensions import db


class SubmissionAnswer(db.Model):
    __tablename__ = "submission_answers"

    id = db.Column(db.Integer, primary_key=True)

    submission_id = db.Column(
        db.Integer,
        db.ForeignKey("submissions.id"),
        nullable=False
    )

    question_id = db.Column(
        db.Integer,
        db.ForeignKey("questions.id"),
        nullable=False
    )

    selected_option_id = db.Column(
        db.Integer,
        db.ForeignKey("answer_options.id"),
        nullable=True
    )

    text_answer = db.Column(
        db.Text,
        nullable=True
    )

    awarded_points = db.Column(
        db.Float,
        nullable=True
    )

    __table_args__ = (
        db.UniqueConstraint(
            "submission_id",
            "question_id",
            name="uq_submission_question"
        ),
    )