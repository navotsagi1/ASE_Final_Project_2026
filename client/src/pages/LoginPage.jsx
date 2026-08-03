import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import AuthCard from "../components/AuthCard.jsx";
import FormField from "../components/FormField.jsx";
import { useAuth } from "../context/AuthContext.jsx";

import "./LoginPage.css";

function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("student");
    const [message, setMessage] = useState("");

    const { login } = useAuth();
    const navigate = useNavigate();

    function handleSubmit(event) {
        event.preventDefault();

        if (!email.trim() || !password.trim()) {
            setMessage("Please enter both email and password.");
            return;
        }

        const temporaryUser = {
            id: 1,
            fullName:
                role === "teacher"
                    ? "Temporary Teacher"
                    : "Temporary Student",
            email,
            role,
        };

        login(temporaryUser);

        if (role === "teacher") {
            navigate("/teacher");
        } else {
            navigate("/student");
        }
    }

    return (
        <AuthCard title="Login">
            <form className="login-form" onSubmit={handleSubmit}>
                <FormField
                    id="login-email"
                    label="Email"
                    name="email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                />

                <FormField
                    id="login-password"
                    label="Password"
                    name="password"
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                />

                <div className="select-field">
                    <label htmlFor="login-role">
                        Temporary role
                    </label>

                    <select
                        id="login-role"
                        value={role}
                        onChange={(event) => setRole(event.target.value)}
                    >
                        <option value="student">Student</option>
                        <option value="teacher">Teacher</option>
                    </select>
                </div>

                <button type="submit">Login</button>

                {message && (
                    <p className="form-message">{message}</p>
                )}
            </form>

            <p className="auth-link">
                Don&apos;t have an account?{" "}
                <Link to="/register">Register</Link>
            </p>
        </AuthCard>
    );
}

export default LoginPage;