import { Link } from "react-router-dom";

import "./AdminDashboard.css";

function AdminDashboard() {

    return (

        <div className="admin-dashboard">

            {/* =====================================================
                HEADER
            ===================================================== */}

            <div className="admin-header">

                <h1>
                    ShopSphere Admin
                </h1>

                <p>
                    Manage your ShopSphere store
                </p>

            </div>


            {/* =====================================================
                ADMIN NAVIGATION
            ===================================================== */}

            <div className="admin-navigation">


                {/* ================= BUSINESS ================= */}

                <Link
                    to="/admin/business"
                    className="admin-card"
                >

                    <div className="admin-card-icon">
                        📊
                    </div>

                    <h2>
                        Business
                    </h2>

                    <p>
                        View business reports and sales
                        performance.
                    </p>

                    <span className="admin-card-button">
                        Open Business
                    </span>

                </Link>


                {/* ================= PRODUCTS ================= */}

                <Link
                    to="/admin/products"
                    className="admin-card"
                >

                    <div className="admin-card-icon">
                        📦
                    </div>

                    <h2>
                        Products
                    </h2>

                    <p>
                        Search, add, update and delete
                        products.
                    </p>

                    <span className="admin-card-button">
                        Manage Products
                    </span>

                </Link>


                {/* ================= USERS ================= */}

                <Link
                    to="/admin/users"
                    className="admin-card"
                >

                    <div className="admin-card-icon">
                        👥
                    </div>

                    <h2>
                        Users
                    </h2>

                    <p>
                        Search and manage registered
                        users.
                    </p>

                    <span className="admin-card-button">
                        Manage Users
                    </span>

                </Link>


            </div>


            {/* =====================================================
                FOOTER
            ===================================================== */}

            <div className="admin-footer">

                <p>
                    ShopSphere Admin Panel © 2026
                </p>

            </div>

        </div>
    );
}

export default AdminDashboard;