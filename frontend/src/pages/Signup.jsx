import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import { registerUser } from "../services/authService";

import "./Auth.css";

function Signup() {

    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);


    const handleSignup = async (e) => {

        e.preventDefault();

        setError("");
        setLoading(true);

        try {

            const data = await registerUser(
                username,
                email,
                password
            );

            console.log(
                "Registration successful:",
                data
            );

            alert(
                "Registration successful! Please sign in."
            );

            navigate("/login", {
                replace: true
            });

        } catch (error) {

            console.error(error);

            setError(
                error.message ||
                "Registration failed. Please try again."
            );

        } finally {

            setLoading(false);

        }
    };


    return (

        <div className="auth-page">

            <div className="auth-container">

                {/* LOGO */}

                <Link
                    to="/login"
                    className="auth-logo"
                >
                    Shop<span>Sphere</span>
                </Link>


                {/* CARD */}

                <div className="auth-card">

                    <div className="auth-header">

                        <p className="auth-small-title">
                            JOIN SHOPSPHERE
                        </p>

                        <h1>
                            Create Account
                        </h1>

                        <p>
                            Create your account and start
                            shopping with ShopSphere.
                        </p>

                    </div>


                    {error && (
                        <div className="auth-error">
                            {error}
                        </div>
                    )}


                    <form onSubmit={handleSignup}>

                        <div className="form-group">

                            <label>
                                Username
                            </label>

                            <input
                                type="text"
                                placeholder="Choose a username"
                                value={username}
                                onChange={(e) =>
                                    setUsername(e.target.value)
                                }
                                autoComplete="username"
                                required
                            />

                        </div>


                        <div className="form-group">

                            <label>
                                Email
                            </label>

                            <input
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) =>
                                    setEmail(e.target.value)
                                }
                                autoComplete="email"
                                required
                            />

                        </div>


                        <div className="form-group">

                            <label>
                                Password
                            </label>

                            <input
                                type="password"
                                placeholder="Create a password"
                                value={password}
                                onChange={(e) =>
                                    setPassword(e.target.value)
                                }
                                autoComplete="new-password"
                                required
                            />

                        </div>


                        <button
                            type="submit"
                            className="auth-submit"
                            disabled={loading}
                        >
                            {loading
                                ? "Creating account..."
                                : "Create Account"
                            }
                        </button>

                    </form>


                    <div className="auth-footer">

                        <span>
                            Already have an account?
                        </span>

                        <Link to="/login">
                            Sign In
                        </Link>

                    </div>

                </div>


                <p className="auth-copyright">
                    © 2026 ShopSphere. All rights reserved.
                </p>

            </div>

        </div>
    );
}

export default Signup;