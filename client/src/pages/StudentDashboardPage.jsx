import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";
import { getCourses } from "../api/courseApi.js";


function StudentDashboardPage() {
    const { currentUser, logout } = useAuth();
    const navigate = useNavigate();

    const [courses, setCourses] = useState([]);
    const [message, setMessage] = useState("");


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
                    <h1>Student Dashboard</h1>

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
                <h2>Your Courses</h2>

                {courses.length === 0 ? (
                    <p>
                        You are not enrolled in any courses yet.
                    </p>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Description</th>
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

            {message && <p>{message}</p>}
        </main>
    );
}


export default StudentDashboardPage;