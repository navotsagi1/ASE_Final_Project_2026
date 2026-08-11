import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import AuthCard from "../components/AuthCard.jsx";
import FormField from "../components/FormField.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { loginUser } from "../api/authApi.js";

import "./LoginPage.css";


function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");

    const { login } = useAuth();
    const navigate = useNavigate();

    async function handleSubmit(event) {
        event.preventDefault();

        if (!email.trim() || !password) {
            setMessage("Please enter your email and password.");
            return;
        }

        try {
            setMessage("");

            const user = await loginUser({
                email: email.trim(),
                password,
            });

            login(user);

            if (user.role === "teacher") {
                navigate("/teacher");
            } else {
                navigate("/student");
            }

        } catch (error) {
            setMessage(error.message);
        }
    }

    return (
        <AuthCard title="Login">
            <form onSubmit={handleSubmit}>
                <FormField
                    id="login-email"
                    label="Email"
                    name="email"
                    type="email"
                    value={email}
                    onChange={(event) =>
                        setEmail(event.target.value)
                    }
                    required
                />

                <FormField
                    id="login-password"
                    label="Password"
                    name="password"
                    type="password"
                    value={password}
                    onChange={(event) =>
                        setPassword(event.target.value)
                    }
                    required
                />

                <button type="submit">
                    Login
                </button>

                {message && (
                    <p className="form-message">
                        {message}
                    </p>
                )}
            </form>

            <p className="auth-link">
                Don't have an account?{" "}
                <Link to="/register">Register</Link>
            </p>
        </AuthCard>
    );
}


export default LoginPage;