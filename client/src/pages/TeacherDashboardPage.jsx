import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";
import {
    createCourse,
    getCourses,
    enrollStudent,
} from "../api/courseApi.js";


function TeacherDashboardPage() {
    const { currentUser, logout } = useAuth();
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [courses, setCourses] = useState([]);
    const [message, setMessage] = useState("");

    const [selectedCourseId, setSelectedCourseId] = useState("");
    const [studentEmail, setStudentEmail] = useState("");


    useEffect(() => {
        async function loadCourses() {
            try {
                const data = await getCourses();
                setCourses(data);
            } catch (error) {
                setMessage(error.message);
            }
        }

        loadCourses();
    }, []);


    async function handleCreateCourse(event) {
        event.preventDefault();

        if (!name.trim()) {
            setMessage("Course name is required.");
            return;
        }

        try {
            setMessage("");

            const course = await createCourse({
                name: name.trim(),
                description: description.trim(),
            });

            setCourses((currentCourses) => [
                course,
                ...currentCourses,
            ]);

            setName("");
            setDescription("");

            setMessage(
                `Course "${course.name}" created successfully.`
            );
        } catch (error) {
            setMessage(error.message);
        }
    }


    async function handleEnrollStudent(event) {
        event.preventDefault();

        if (!selectedCourseId) {
            setMessage("Please select a course.");
            return;
        }

        if (!studentEmail.trim()) {
            setMessage("Student email is required.");
            return;
        }

        try {
            setMessage("");

            await enrollStudent(
                selectedCourseId,
                studentEmail.trim()
            );

            setMessage("Student enrolled successfully.");
            setStudentEmail("");
        } catch (error) {
            setMessage(error.message);
        }
    }


    async function handleLogout() {
        try {
            await logout();
            navigate("/");
        } catch (error) {
            setMessage(error.message);
        }
    }


    return (
        <main>
            <header>
                <div>
                    <h1>Teacher Dashboard</h1>
                    <p>
                        Welcome, {currentUser.full_name}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleLogout}
                >
                    Logout
                </button>
            </header>


            <section>
                <h2>Create Course</h2>

                <form onSubmit={handleCreateCourse}>
                    <div>
                        <label htmlFor="course-name">
                            Course name
                        </label>

                        <input
                            id="course-name"
                            type="text"
                            value={name}
                            onChange={(event) =>
                                setName(event.target.value)
                            }
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="course-description">
                            Description
                        </label>

                        <textarea
                            id="course-description"
                            value={description}
                            onChange={(event) =>
                                setDescription(event.target.value)
                            }
                        />
                    </div>

                    <button type="submit">
                        Create course
                    </button>
                </form>
            </section>


            <section>
                <h2>Your Courses</h2>

                {courses.length === 0 ? (
                    <p>
                        You have not created any courses yet.
                    </p>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Description</th>
                                <th>Created</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {courses.map((course) => (
                                <tr key={course.id}>
                                    <td>{course.name}</td>

                                    <td>
                                        {course.description || "—"}
                                    </td>

                                    <td>
                                        {new Date(
                                            course.created_at
                                        ).toLocaleDateString()}
                                    </td>

                                    <td>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                navigate(
                                                    `/courses/${course.id}`
                                                )
                                            }
                                        >
                                            Open
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </section>


            <section>
                <h2>Enroll Student</h2>

                <form onSubmit={handleEnrollStudent}>
                    <div>
                        <label htmlFor="enrollment-course">
                            Course
                        </label>

                        <select
                            id="enrollment-course"
                            value={selectedCourseId}
                            onChange={(event) =>
                                setSelectedCourseId(
                                    event.target.value
                                )
                            }
                            required
                        >
                            <option value="">
                                Select course
                            </option>

                            {courses.map((course) => (
                                <option
                                    key={course.id}
                                    value={course.id}
                                >
                                    {course.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label htmlFor="student-email">
                            Student email
                        </label>

                        <input
                            id="student-email"
                            type="email"
                            value={studentEmail}
                            onChange={(event) =>
                                setStudentEmail(
                                    event.target.value
                                )
                            }
                            required
                        />
                    </div>

                    <button type="submit">
                        Enroll student
                    </button>
                </form>
            </section>


            {message && (
                <p>{message}</p>
            )}
        </main>
    );
}


export default TeacherDashboardPage;

