import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";

function StudentDashboardPage() {
    const { currentUser, logout } = useAuth();
    const navigate = useNavigate();

    async function handleLogout() {
        await logout();
        navigate("/");
    }

    return (
        <main>
            <h1>Student Dashboard</h1>

            <p>Welcome, {currentUser.fullName}.</p>
            <p>Signed in as: {currentUser.email}</p>

            <button type="button" onClick={handleLogout}>
                Logout
            </button>
        </main>
    );
}

export default StudentDashboardPage;