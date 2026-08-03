import { Link } from "react-router-dom";

import AuthCard from "../components/AuthCard.jsx";

function RegisterPage() {
    return (
        <AuthCard title="Register">
            <p>The registration form will be added next.</p>

            <p className="auth-link">
                Already have an account?{" "}
                <Link to="/">Login</Link>
            </p>
        </AuthCard>
    );
}

export default RegisterPage;