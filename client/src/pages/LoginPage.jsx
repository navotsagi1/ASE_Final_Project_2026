import { useState } from "react";
import { Link } from "react-router-dom";

import AuthCard from "../components/AuthCard.jsx";
import "./LoginPage.css";

function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");

    function handleSubmit(event) {
        event.preventDefault();

        if (!email.trim() || !password.trim()) {
            setMessage("Please enter both email and password.");
            return;
        }

        setMessage(`Login submitted for ${email}`);
    }

    return (
        <AuthCard title="Login">
            <form className="login-form" onSubmit={handleSubmit}>
                <div className="form-field">
                    <label htmlFor="email">Email</label>

                    <input
                        id="email"
                        name="email"
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        required
                    />
                </div>

                <div className="form-field">
                    <label htmlFor="password">Password</label>

                    <input
                        id="password"
                        name="password"
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                    />
                </div>

                <button type="submit">Login</button>

                {message && (
                    <p className="form-message">
                        {message}
                    </p>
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