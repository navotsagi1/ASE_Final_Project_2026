import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import AuthCard from "../components/AuthCard.jsx";
import FormField from "../components/FormField.jsx";
import { registerUser } from "../api/authApi.js";

import "./RegisterPage.css";

function RegisterPage() {
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [role, setRole] = useState("student");
    const [message, setMessage] = useState("");

    const navigate = useNavigate();

    async function handleSubmit(event) {
        event.preventDefault();

        if (
            !fullName.trim() ||
            !email.trim() ||
            !password ||
            !confirmPassword
        ) {
            setMessage("Please complete all fields.");
            return;
        }

        if (password !== confirmPassword) {
            setMessage("Passwords do not match.");
            return;
        }

        if (password.length < 8) {
            setMessage(
                "Password must contain at least 8 characters."
            );
            return;
        }

        try {
            setMessage("");

            await registerUser({
                full_name: fullName.trim(),
                email: email.trim(),
                password,
                role,
            });

            navigate("/");
        } catch (error) {
            setMessage(error.message);
        }
    }

    return (
        <AuthCard title="Register">
            <form className="register-form" onSubmit={handleSubmit}>
                <FormField
                    id="register-full-name"
                    label="Full name"
                    name="fullName"
                    value={fullName}
                    onChange={(event) =>
                        setFullName(event.target.value)
                    }
                    required
                />

                <FormField
                    id="register-email"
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
                    id="register-password"
                    label="Password"
                    name="password"
                    type="password"
                    value={password}
                    onChange={(event) =>
                        setPassword(event.target.value)
                    }
                    required
                />

                <FormField
                    id="register-confirm-password"
                    label="Confirm password"
                    name="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(event) =>
                        setConfirmPassword(event.target.value)
                    }
                    required
                />

                <div className="select-field">
                    <label htmlFor="register-role">Role</label>

                    <select
                        id="register-role"
                        name="role"
                        value={role}
                        onChange={(event) =>
                            setRole(event.target.value)
                        }
                    >
                        <option value="student">
                            Student
                        </option>
                        <option value="teacher">
                            Teacher
                        </option>
                    </select>
                </div>

                <button type="submit">
                    Create account
                </button>

                {message && (
                    <p className="form-message">
                        {message}
                    </p>
                )}
            </form>

            <p className="auth-link">
                Already have an account?{" "}
                <Link to="/">Login</Link>
            </p>
        </AuthCard>
    );
}

export default RegisterPage;

