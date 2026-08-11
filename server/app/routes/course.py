from flask import Blueprint, jsonify, request, session

from app.extensions import db
from app.models import Course, User


courses_bp = Blueprint(
    "courses",
    __name__,
    url_prefix="/api/courses"
)


# +=============== Course Creation ===============+
@courses_bp.post("")
def create_course():
    user_id = session.get("user_id")

    if not user_id:
        return jsonify({"error": "Not authenticated"}), 401

    user = db.session.get(User, user_id)

    if not user:
        session.clear()
        return jsonify({"error": "Not authenticated"}), 401

    if user.role != "teacher":
        return jsonify({"error": "Teacher access required"}), 403

    data = request.get_json()

    if not data:
        return jsonify({"error": "Request body must be JSON"}), 400

    name = data.get("name")
    description = data.get("description")

    if not name or not name.strip():
        return jsonify({"error": "Course name is required"}), 400

    course = Course(
        name=name.strip(),
        description=description.strip() if description else None,
        teacher_id=user.id,
    )

    db.session.add(course)
    db.session.commit()

    return jsonify({
        "id": course.id,
        "name": course.name,
        "description": course.description,
        "teacher_id": course.teacher_id,
        "created_at": course.created_at.isoformat(),
    }), 201





# +=============== Get Courses ===============+
@courses_bp.get("")
def get_teacher_courses():
    user_id = session.get("user_id")

    if not user_id:
        return jsonify({"error": "Not authenticated"}), 401

    user = db.session.get(User, user_id)

    if not user:
        session.clear()
        return jsonify({"error": "Not authenticated"}), 401

    if user.role != "teacher":
        return jsonify({"error": "Teacher access required"}), 403

    courses = (
        Course.query
        .filter_by(teacher_id=user.id)
        .order_by(Course.created_at.desc())
        .all()
    )

    return jsonify([
        {
            "id": course.id,
            "name": course.name,
            "description": course.description,
            "teacher_id": course.teacher_id,
            "created_at": course.created_at.isoformat(),
        }
        for course in courses
    ]), 200