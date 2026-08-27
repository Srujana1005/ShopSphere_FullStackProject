import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    getProfile,
    logoutUser
} from "../services/authService";

import "./Home.css";

function Home() {

    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [loggingOut, setLoggingOut] = useState(false);


    // =====================================================
    // LOAD PROFILE
    // =====================================================

    useEffect(() => {

        const loadProfile = async () => {

            try {

                const data = await getProfile();

                setUser(data);

            } catch (error) {

                console.error(
                    "Profile loading failed:",
                    error
                );

            }

        };

        loadProfile();

    }, []);


    // =====================================================
    // LOGOUT
    // =====================================================

    const handleLogout = async () => {

        if (loggingOut) {
            return;
        }

        const confirmLogout =
            window.confirm(
                "Are you sure you want to logout?"
            );

        if (!confirmLogout) {
            return;
        }

        try {

            setLoggingOut(true);

            await logoutUser();

            alert("Logout successful!");

            // Remove user information from frontend
            setUser(null);

            // Redirect to login
            navigate("/login", {
                replace: true
            });

        } catch (error) {

            console.error(
                "Logout failed:",
                error
            );

            alert(
                error.message ||
                "Logout failed. Please try again."
            );

        } finally {

            setLoggingOut(false);
        }
    };


    return (

        <div className="home-page">

            {/* ================= NAVBAR ================= */}

            <nav className="navbar">

                <Link
                    to="/home"
                    className="logo"
                >
                    Shop<span>Sphere</span>
                </Link>


                <div className="search-box">

                    <input
                        type="text"
                        placeholder="Search products..."
                    />

                    <button>
                        🔍
                    </button>

                </div>


                <div className="nav-links">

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


                    {/* USERNAME */}

                   <Link
    to="/profile"
    className="user-name"
>
    👤 {user?.username || "User"}
</Link>


                    {/* LOGOUT */}

                    <button
                        className="logout-btn"
                        onClick={handleLogout}
                        disabled={loggingOut}
                    >
                        {loggingOut
                            ? "Logging out..."
                            : "Logout"
                        }
                    </button>

                </div>

            </nav>


            {/* ================= HERO ================= */}

            <section className="hero-section">

                <div className="hero-content">

                    <p className="hero-small-title">
                        WELCOME TO SHOPSPHERE
                    </p>

                    <h1>
                        Everything You Need.
                        <br />
                        <span>
                            All in One Place.
                        </span>
                    </h1>

                    <p className="hero-description">
                        Discover amazing products,
                        great prices, and a shopping
                        experience made for you.
                    </p>

                    <div className="hero-buttons">

                        <Link
                            to="/products"
                            className="shop-button"
                        >
                            Shop Now →
                        </Link>

                        <button
                            className="explore-button"
                        >
                            Explore Categories
                        </button>

                    </div>

                </div>


                <div className="hero-visual">

                    <div className="hero-circle">

                        <div className="shopping-bag">
                            🛍️
                        </div>

                    </div>


                    <div className="floating-card card-one">
                        ⭐ 4.9 Rating
                    </div>


                    <div className="floating-card card-two">
                        🚚 Fast Delivery
                    </div>

                </div>

            </section>


            {/* ================= BENEFITS ================= */}

            <section className="benefits">

                <div className="benefit">

                    <div className="benefit-icon">
                        🚚
                    </div>

                    <div>
                        <h3>
                            Free Delivery
                        </h3>

                        <p>
                            On orders above ₹499
                        </p>
                    </div>

                </div>


                <div className="benefit">

                    <div className="benefit-icon">
                        🔒
                    </div>

                    <div>
                        <h3>
                            Secure Payment
                        </h3>

                        <p>
                            100% secure checkout
                        </p>
                    </div>

                </div>


                <div className="benefit">

                    <div className="benefit-icon">
                        ↩️
                    </div>

                    <div>
                        <h3>
                            Easy Returns
                        </h3>

                        <p>
                            Simple return process
                        </p>
                    </div>

                </div>


                <div className="benefit">

                    <div className="benefit-icon">
                        💬
                    </div>

                    <div>
                        <h3>
                            24/7 Support
                        </h3>

                        <p>
                            We're here to help
                        </p>
                    </div>

                </div>

            </section>


            {/* ================= CATEGORIES ================= */}

            <section className="categories-section">

                <div className="section-heading">

                    <div>

                        <p>
                            EXPLORE
                        </p>

                        <h2>
                            Shop by Category
                        </h2>

                    </div>

                    <Link to="/products">
                        View All →
                    </Link>

                </div>


                <div className="category-grid">

                    <Link
                        to="/products?category=Electronics"
                        className="category-card electronics"
                    >

                        <div className="category-icon">
                            💻
                        </div>

                        <h3>
                            Electronics
                        </h3>

                        <p>
                            Latest gadgets & devices
                        </p>

                    </Link>


                    <Link
                        to="/products?category=Fashion"
                        className="category-card fashion"
                    >

                        <div className="category-icon">
                            👕
                        </div>

                        <h3>
                            Fashion
                        </h3>

                        <p>
                            Style for every occasion
                        </p>

                    </Link>


                    <Link
                        to="/products?category=Home"
                        className="category-card home-category"
                    >

                        <div className="category-icon">
                            🏠
                        </div>

                        <h3>
                            Home & Living
                        </h3>

                        <p>
                            Make your space beautiful
                        </p>

                    </Link>


                    <Link
                        to="/products?category=Beauty"
                        className="category-card beauty"
                    >

                        <div className="category-icon">
                            ✨
                        </div>

                        <h3>
                            Beauty
                        </h3>

                        <p>
                            Care & beauty essentials
                        </p>

                    </Link>

                </div>

            </section>


            {/* ================= FEATURED ================= */}

            <section className="featured-section">

                <div className="featured-text">

                    <p>
                        SHOP SMART
                    </p>

                    <h2>
                        Find What You Love.
                    </h2>

                    <p>
                        Browse our collection and discover
                        products selected for every lifestyle.
                    </p>

                    <Link
                        to="/products"
                        className="shop-button"
                    >
                        Browse Products →
                    </Link>

                </div>


                <div className="featured-icon">
                    🛒
                </div>

            </section>


            {/* ================= FOOTER ================= */}

            <footer>

                <div className="footer-logo">
                    Shop<span>Sphere</span>
                </div>

                <p>
                    Your everyday shopping destination.
                </p>

                <p className="copyright">
                    © 2026 ShopSphere.
                    All rights reserved.
                </p>

            </footer>

        </div>
    );
}

export default Home;