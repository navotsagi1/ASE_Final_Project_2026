import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";
import {
    createCourse,
    getTeacherCourses,
} from "../api/courseApi.js";


function TeacherDashboardPage() {
    const { currentUser, logout } = useAuth();
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [courses, setCourses] = useState([]);
    const [message, setMessage] = useState("");


    useEffect(() => {
        async function loadCourses() {
            try {
                const data = await getTeacherCourses();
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

                {message && (
                    <p>{message}</p>
                )}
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
                                                navigate(`/courses/${course.id}`)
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
        </main>
    );
}


export default TeacherDashboardPage;

