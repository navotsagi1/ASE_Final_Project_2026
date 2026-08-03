import { Navigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";

function ProtectedRoute({ children, requiredRole }) {
    const { currentUser, isAuthenticated } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    if (requiredRole && currentUser.role !== requiredRole) {
        const correctDashboard =
            currentUser.role === "teacher"
                ? "/teacher"
                : "/student";

        return <Navigate to={correctDashboard} replace />;
    }

    return children;
}

export default ProtectedRoute;