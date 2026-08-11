from flask import Blueprint, jsonify, request, session

from app.extensions import db
from app.models import Course, User, Enrollment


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
def get_courses():
    user_id = session.get("user_id")

    if not user_id:
        return jsonify({"error": "Not authenticated"}), 401

    user = db.session.get(User, user_id)

    if not user:
        session.clear()
        return jsonify({"error": "Not authenticated"}), 401

    if user.role == "teacher":
        courses = (
            Course.query
            .filter_by(teacher_id=user.id)
            .order_by(Course.created_at.desc())
            .all()
        )

    elif user.role == "student":
        courses = (
            Course.query
            .join(
                Enrollment,
                Enrollment.course_id == Course.id
            )
            .filter(
                Enrollment.student_id == user.id
            )
            .order_by(Course.created_at.desc())
            .all()
        )

    else:
        return jsonify({"error": "Invalid role"}), 403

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





# +=============== Course Enrollment ===============+
@courses_bp.post("/<int:course_id>/enroll")
def enroll_student(course_id):
    user_id = session.get("user_id")

    if not user_id:
        return jsonify({"error": "Not authenticated"}), 401

    teacher = db.session.get(User, user_id)

    if not teacher or teacher.role != "teacher":
        return jsonify({"error": "Teacher access required"}), 403

    course = db.session.get(Course, course_id)

    if not course:
        return jsonify({"error": "Course not found"}), 404

    if course.teacher_id != teacher.id:
        return jsonify({"error": "You do not manage this course"}), 403

    data = request.get_json()

    if not data or not data.get("email"):
        return jsonify({"error": "Student email is required"}), 400

    student = User.query.filter_by(
        email=data["email"].strip()
    ).first()

    if not student:
        return jsonify({"error": "Student not found"}), 404

    if student.role != "student":
        return jsonify({"error": "User is not a student"}), 400

    existing = Enrollment.query.filter_by(
        student_id=student.id,
        course_id=course.id
    ).first()

    if existing:
        return jsonify({"error": "Student already enrolled"}), 409

    enrollment = Enrollment(
        student_id=student.id,
        course_id=course.id
    )

    db.session.add(enrollment)
    db.session.commit()

    return jsonify({
        "id": enrollment.id,
        "student": {
            "id": student.id,
            "full_name": student.full_name,
            "email": student.email,
        },
        "course_id": course.id,
    }), 201