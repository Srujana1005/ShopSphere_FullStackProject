import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

// ================= USER PAGES =================

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Home from "./pages/Home";
import Products from "./pages/Products";
import Cart from "./pages/Cart";
import Orders from "./pages/Orders";
import Profile from "./pages/Profile";
// ================= ADMIN PAGES =================

import AdminDashboard from "./pages/AdminDashboard";
import AdminBusiness from "./pages/AdminBusiness";
import AdminProducts from "./pages/AdminProducts";
import AdminUsers from "./pages/AdminUsers";

// ================= ROUTE =================

import ProtectedRoute from "./ProtectedRoute";


function App() {

    return (

        <BrowserRouter>

            <Routes>

                {/* =====================================================
                    ROOT
                ===================================================== */}

                <Route
                    path="/"
                    element={
                        <Navigate
                            to="/login"
                            replace
                        />
                    }
                />


                {/* =====================================================
                    USER LOGIN
                ===================================================== */}

                <Route
                    path="/login"
                    element={<Login />}
                />
                


                {/* =====================================================
                    USER SIGNUP
                ===================================================== */}

                <Route
                    path="/signup"
                    element={<Signup />}
                />


                {/* =====================================================
                    USER HOME
                ===================================================== */}

                <Route
                    path="/home"
                    element={
                        <ProtectedRoute>
                            <Home />
                        </ProtectedRoute>
                    }
                />


                {/* =====================================================
                    USER PRODUCTS
                ===================================================== */}

                <Route
                    path="/products"
                    element={
                        <ProtectedRoute>
                            <Products />
                        </ProtectedRoute>
                    }
                />


                {/* =====================================================
                    USER CART
                ===================================================== */}

                <Route
                    path="/cart"
                    element={
                        <ProtectedRoute>
                            <Cart />
                        </ProtectedRoute>
                    }
                />


                {/* =====================================================
                    USER ORDERS
                ===================================================== */}

                <Route
                    path="/orders"
                    element={
                        <ProtectedRoute>
                            <Orders />
                        </ProtectedRoute>
                    }
                />
<Route
    path="/profile"
    element={<Profile />}
/>

                {/* =====================================================
                    ADMIN DASHBOARD
                ===================================================== */}

                <Route
                    path="/admin/dashboard"
                    element={
                        <ProtectedRoute>
                            <AdminDashboard />
                        </ProtectedRoute>
                    }
                />


                {/* =====================================================
                    ADMIN BUSINESS
                ===================================================== */}

                <Route
                    path="/admin/business"
                    element={
                        <ProtectedRoute>
                            <AdminBusiness />
                        </ProtectedRoute>
                    }
                />


                {/* =====================================================
                    ADMIN PRODUCTS
                ===================================================== */}

                <Route
                    path="/admin/products"
                    element={
                        <ProtectedRoute>
                            <AdminProducts />
                        </ProtectedRoute>
                    }
                />


                {/* =====================================================
                    ADMIN USERS
                ===================================================== */}

                <Route
                    path="/admin/users"
                    element={
                        <ProtectedRoute>
                            <AdminUsers />
                        </ProtectedRoute>
                    }
                />


                {/* =====================================================
                    UNKNOWN URL
                ===================================================== */}

                <Route
                    path="*"
                    element={
                        <Navigate
                            to="/login"
                            replace
                        />
                    }
                />

            </Routes>

        </BrowserRouter>
    );
}


export default App;