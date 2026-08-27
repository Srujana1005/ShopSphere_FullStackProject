import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import { loginUser } from "../services/authService";

import "./Auth.css";


function Login() {

    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);


    // =====================================================
    // LOGIN
    // =====================================================

    const handleLogin = async (e) => {

        e.preventDefault();

        setError("");
        setLoading(true);

        try {

            const data = await loginUser(
                username,
                password
            );

            console.log(
                "Login successful:",
                data
            );


            // =================================================
            // CHECK ROLE
            // =================================================

            if (data.role === "ADMIN") {

                console.log(
                    "Admin login detected"
                );

                navigate(
                    "/admin/dashboard",
                    {
                        replace: true
                    }
                );

            } else {

                console.log(
                    "Customer login detected"
                );

                navigate(
                    "/home",
                    {
                        replace: true
                    }
                );
            }

        } catch (error) {

            console.error(
                "Login error:",
                error
            );

            setError(
                error.message ||
                "Login failed. Please try again."
            );

        } finally {

            setLoading(false);
        }
    };


    return (

        <div className="auth-page">

            <div className="auth-container">


                {/* =================================================
                    LOGO
                ================================================= */}

                <Link
                    to="/login"
                    className="auth-logo"
                >
                    Shop<span>Sphere</span>
                </Link>


                {/* =================================================
                    CARD
                ================================================= */}

                <div className="auth-card">


                    {/* HEADER */}

                    <div className="auth-header">

                        <p className="auth-small-title">
                            WELCOME BACK
                        </p>

                        <h1>
                            Sign In
                        </h1>

                        <p>
                            Welcome back! Sign in to continue
                            shopping with ShopSphere.
                        </p>

                    </div>


                    {/* =================================================
                        ERROR
                    ================================================= */}

                    {error && (

                        <div className="auth-error">
                            {error}
                        </div>

                    )}


                    {/* =================================================
                        LOGIN FORM
                    ================================================= */}

                    <form onSubmit={handleLogin}>


                        {/* USERNAME */}

                        <div className="form-group">

                            <label>
                                Username
                            </label>

                            <input
                                type="text"
                                placeholder="Enter username"
                                value={username}
                                onChange={(e) =>
                                    setUsername(
                                        e.target.value
                                    )
                                }
                                autoComplete="username"
                                required
                            />

                        </div>


                        {/* PASSWORD */}

                        <div className="form-group">

                            <label>
                                Password
                            </label>

                            <input
                                type="password"
                                placeholder="Enter password"
                                value={password}
                                onChange={(e) =>
                                    setPassword(
                                        e.target.value
                                    )
                                }
                                autoComplete="current-password"
                                required
                            />

                        </div>


                        {/* LOGIN BUTTON */}

                        <button
                            type="submit"
                            className="auth-submit"
                            disabled={loading}
                        >

                            {loading
                                ? "Signing in..."
                                : "Sign In"
                            }

                        </button>

                    </form>


                    {/* =================================================
                        SIGNUP
                    ================================================= */}

                    <div className="auth-footer">

                        <span>
                            Don't have an account?
                        </span>

                        <Link to="/signup">
                            Create Account
                        </Link>

                    </div>

                </div>


                {/* COPYRIGHT */}

                <p className="auth-copyright">
                    © 2026 ShopSphere. All rights reserved.
                </p>

            </div>

        </div>
    );
}

export default Login;