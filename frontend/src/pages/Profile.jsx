import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getProfile } from "../services/authService";

import "./Profile.css";

function Profile() {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const loadProfile = async () => {

            try {

                setLoading(true);
                setError("");

                const data = await getProfile();

                setUser(data);

            } catch (error) {

                console.error(
                    "Profile loading failed:",
                    error
                );

                setError(
                    error.message ||
                    "Unable to load profile"
                );

            } finally {

                setLoading(false);

            }
        };

        loadProfile();

    }, []);


    if (loading) {

        return (
            <div className="profile-page">

                <div className="profile-loading">
                    Loading profile...
                </div>

            </div>
        );
    }


    if (error) {

        return (
            <div className="profile-page">

                <div className="profile-error">

                    <h2>
                        Unable to load profile
                    </h2>

                    <p>
                        {error}
                    </p>

                    <Link to="/home">
                        Back to Home
                    </Link>

                </div>

            </div>
        );
    }


    return (

        <div className="profile-page">

            {/* ================= NAVBAR ================= */}

            <nav className="profile-navbar">

                <Link
                    to="/home"
                    className="profile-logo"
                >
                    Shop<span>Sphere</span>
                </Link>

                <div className="profile-nav-links">

                    <Link to="/home">
                        Home
                    </Link>

                    <Link to="/products">
                        Products
                    </Link>

                    <Link to="/cart">
                        🛒 Cart
                    </Link>

                    <Link to="/orders">
                        📦 My Orders
                    </Link>

                    <Link
                        to="/profile"
                        className="active-profile"
                    >
                        👤 Profile
                    </Link>

                </div>

            </nav>


            {/* ================= PROFILE ================= */}

            <div className="profile-container">

                <div className="profile-header">

                    <div className="profile-avatar">
                        {user?.username
                            ?.charAt(0)
                            .toUpperCase()}
                    </div>

                    <div>

                        <p>
                            MY ACCOUNT
                        </p>

                        <h1>
                            Profile
                        </h1>

                    </div>

                </div>


                <div className="profile-card">

                    <div className="profile-card-header">

                        <h2>
                            Personal Information
                        </h2>

                    </div>


                    <div className="profile-details">

                        <div className="profile-row">

                            <span>
                                User ID
                            </span>

                            <strong>
                                {user?.user_id}
                            </strong>

                        </div>


                        <div className="profile-row">

                            <span>
                                Username
                            </span>

                            <strong>
                                {user?.username}
                            </strong>

                        </div>


                        <div className="profile-row">

                            <span>
                                Email
                            </span>

                            <strong>
                                {user?.email}
                            </strong>

                        </div>


                        <div className="profile-row">

                            <span>
                                Account Type
                            </span>

                            <strong className="profile-role">
                                {user?.role}
                            </strong>

                        </div>

                    </div>

                </div>


                <div className="profile-actions">

                    <Link
                        to="/home"
                        className="profile-back-btn"
                    >
                        ← Back to Home
                    </Link>

                </div>

            </div>

        </div>
    );
}

export default Profile;