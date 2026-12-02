import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import "./Orders.css";

function Orders() {

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // =====================================================
    // LOAD ORDERS
    // =====================================================

    const loadOrders = async () => {

        try {

            setLoading(true);
            setError("");

            const response = await fetch(
                `${import.meta.env.VITE_API_BASE_URL || "http://localhost:9090"}/api/orders`,
                {
                    method: "GET",
                    credentials: "include"
                }
            );

            if (!response.ok) {

                const message = await response.text();

                throw new Error(
                    message || "Failed to load orders"
                );
            }

            const data = await response.json();

            console.log("Orders API response:", data);

            // =================================================
            // BACKEND RETURNS:
            //
            // {
            //     role: "CUSTOMER",
            //     username: "sruj",
            //     products: [...]
            // }
            //
            // So we need to group products by order_id.
            // =================================================

            const products = Array.isArray(data.products)
                ? data.products
                : [];

            const groupedOrders = {};

            products.forEach((product) => {

                const orderId = product.order_id;

                if (!orderId) {
                    return;
                }

                if (!groupedOrders[orderId]) {

                    groupedOrders[orderId] = {
                        orderId: orderId,
                        items: [],
                        totalAmount: 0
                    };
                }

                groupedOrders[orderId].items.push(product);

                groupedOrders[orderId].totalAmount +=
                    Number(product.total_price || 0);
            });

            const orderArray =
                Object.values(groupedOrders);

            console.log(
                "Grouped orders:",
                orderArray
            );

            setOrders(orderArray);

        } catch (error) {

            console.error(
                "Failed to load orders:",
                error
            );

            setError(
                error.message ||
                "Unable to load orders"
            );

        } finally {

            setLoading(false);
        }
    };


    useEffect(() => {

        loadOrders();

    }, []);


    // =====================================================
    // LOADING
    // =====================================================

    if (loading) {

        return (

            <div className="orders-page">

                <nav className="orders-navbar">

                    <Link
                        to="/home"
                        className="orders-logo"
                    >
                        Shop<span>Sphere</span>
                    </Link>

                    <div className="orders-nav-links">

                        <Link to="/home">
                            Home
                        </Link>

                        <Link to="/products">
                            Products
                        </Link>

                        <Link to="/cart">
                            🛒 Cart
                        </Link>

                        <Link
                            to="/orders"
                            className="active-orders"
                        >
                            📦 My Orders
                        </Link>

                    </div>

                </nav>

                <div className="orders-loading">

                    <h2>
                        Loading your orders...
                    </h2>

                </div>

            </div>
        );
    }


    // =====================================================
    // ERROR
    // =====================================================

    if (error) {

        return (

            <div className="orders-page">

                <nav className="orders-navbar">

                    <Link
                        to="/home"
                        className="orders-logo"
                    >
                        Shop<span>Sphere</span>
                    </Link>

                    <div className="orders-nav-links">

                        <Link to="/home">
                            Home
                        </Link>

                        <Link to="/products">
                            Products
                        </Link>

                        <Link to="/cart">
                            🛒 Cart
                        </Link>

                        <Link
                            to="/orders"
                            className="active-orders"
                        >
                            📦 My Orders
                        </Link>

                    </div>

                </nav>

                <div className="orders-error">

                    <h2>
                        Unable to load orders
                    </h2>

                    <p>
                        {error}
                    </p>

                    <button onClick={loadOrders}>
                        Try Again
                    </button>

                </div>

            </div>
        );
    }


    // =====================================================
    // NO ORDERS
    // =====================================================

    if (orders.length === 0) {

        return (

            <div className="orders-page">

                <nav className="orders-navbar">

                    <Link
                        to="/home"
                        className="orders-logo"
                    >
                        Shop<span>Sphere</span>
                    </Link>

                    <div className="orders-nav-links">

                        <Link to="/home">
                            Home
                        </Link>

                        <Link to="/products">
                            Products
                        </Link>

                        <Link to="/cart">
                            🛒 Cart
                        </Link>

                        <Link
                            to="/orders"
                            className="active-orders"
                        >
                            📦 My Orders
                        </Link>

                    </div>

                </nav>

                <div className="empty-orders">

                    <div className="empty-orders-icon">
                        📦
                    </div>

                    <h1>
                        No Orders Yet
                    </h1>

                    <p>
                        You haven't placed any orders yet.
                    </p>

                    <Link
                        to="/products"
                        className="shop-now-btn"
                    >
                        Start Shopping →
                    </Link>

                </div>

            </div>
        );
    }


    // =====================================================
    // ORDERS PAGE
    // =====================================================

    return (

        <div className="orders-page">

            {/* ================= NAVBAR ================= */}

            <nav className="orders-navbar">

                <Link
                    to="/home"
                    className="orders-logo"
                >
                    Shop<span>Sphere</span>
                </Link>

                <div className="orders-nav-links">

                    <Link to="/home">
                        Home
                    </Link>

                    <Link to="/products">
                        Products
                    </Link>

                    <Link to="/cart">
                        🛒 Cart
                    </Link>

                    <Link
                        to="/orders"
                        className="active-orders"
                    >
                        📦 My Orders
                    </Link>

                </div>

            </nav>


            {/* ================= ORDERS CONTAINER ================= */}

            <div className="orders-container">

                {/* ================= HEADER ================= */}

                <div className="orders-heading">

                    <div>

                        <p>
                            YOUR PURCHASES
                        </p>

                        <h1>
                            My Orders
                        </h1>

                    </div>

                    <span className="orders-count">

                        {orders.length}{" "}

                        {orders.length === 1
                            ? "Order"
                            : "Orders"}

                    </span>

                </div>


                {/* ================= ORDER LIST ================= */}

                <div className="orders-list">

                    {orders.map((order) => (

                        <div
                            className="order-card"
                            key={order.orderId}
                        >

                            {/* ================= ORDER HEADER ================= */}

                            <div className="order-card-header">

                                <div>

                                    <span className="order-label">
                                        ORDER ID
                                    </span>

                                    <h2>
                                        {order.orderId}
                                    </h2>

                                </div>

                                <span className="order-status success">
                                    PAID
                                </span>

                            </div>


                            {/* ================= ORDER TOTAL ================= */}

                            <div className="order-details">

                                <div>

                                    <span>
                                        Total Items
                                    </span>

                                    <strong>
                                        {order.items.reduce(
                                            (total, item) =>
                                                total +
                                                Number(
                                                    item.quantity || 0
                                                ),
                                            0
                                        )}
                                    </strong>

                                </div>


                                <div>

                                    <span>
                                        Total Amount
                                    </span>

                                    <strong>
                                        ₹
                                        {order.totalAmount.toFixed(2)}
                                    </strong>

                                </div>

                            </div>


                            {/* ================= PRODUCTS ================= */}

                            <div className="order-items">

                                <h3>
                                    Ordered Products
                                </h3>


                                {order.items.map(
                                    (item, index) => (

                                        <div
                                            className="order-item"
                                            key={
                                                item.product_id +
                                                "-" +
                                                index
                                            }
                                        >

                                            {/* PRODUCT IMAGE */}

                                            <div className="order-product-image">

                                                <img
                                                    src={
                                                        item.image_url
                                                    }
                                                    alt={
                                                        item.name
                                                    }
                                                />

                                            </div>


                                            {/* PRODUCT INFORMATION */}

                                            <div className="order-product-info">

                                                <h4>
                                                    {item.name}
                                                </h4>

                                                <p>
                                                    {item.description}
                                                </p>

                                                <span>
                                                    ₹
                                                    {Number(
                                                        item.price_per_unit
                                                    ).toFixed(2)}
                                                    {" "} × {" "}
                                                    {item.quantity}
                                                </span>

                                            </div>


                                            {/* ITEM TOTAL */}

                                            <div className="order-item-price">

                                                ₹
                                                {Number(
                                                    item.total_price
                                                ).toFixed(2)}

                                            </div>

                                        </div>

                                    )
                                )}

                            </div>

                        </div>

                    ))}

                </div>

            </div>

        </div>
    );
}

export default Orders;