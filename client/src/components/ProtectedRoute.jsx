import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function ProtectedRoute({ children, requiredRole }) {
    const {
        currentUser,
        isAuthenticated,
        loading,
    } = useAuth();
    
    if (loading) {
        return <p>Loading...</p>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    if (
        requiredRole &&
        currentUser.role !== requiredRole
    ) {
        if (currentUser.role === "teacher") {
            return <Navigate to="/teacher" replace />;
        }

        return <Navigate to="/student" replace />;
    }

    return children;
}

export default ProtectedRoute;