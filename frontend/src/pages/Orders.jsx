import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import "./Orders.css";

function Orders() {

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const API_URL =
        import.meta.env.VITE_API_BASE_URL ||
        "http://localhost:9090";

    const loadOrders = useCallback(async () => {

        try {

            setLoading(true);
            setError("");

            const response = await fetch(
                `${API_URL}/api/orders`,
                {
                    method: "GET",
                    credentials: "include"
                }
            );

            if (!response.ok) {
                const message = await response.text();
                throw new Error(message || "Failed to load orders");
            }

            const data = await response.json();

            console.log("Orders API response:", data);

            const products = Array.isArray(data.products)
                ? data.products
                : [];

            const groupedOrders = {};

            products.forEach((product) => {

                const orderId = product.order_id;

                if (!orderId) return;

                if (!groupedOrders[orderId]) {

                    groupedOrders[orderId] = {
                        orderId,
                        items: [],
                        totalAmount: 0
                    };
                }

                groupedOrders[orderId].items.push(product);

                groupedOrders[orderId].totalAmount +=
                    Number(product.total_price || 0);
            });

            setOrders(Object.values(groupedOrders));

        } catch (error) {

            console.error("Failed to load orders:", error);

            setError(
                error.message || "Unable to load orders"
            );

        } finally {
            setLoading(false);
        }

    }, [API_URL]);

    useEffect(() => {
        loadOrders();
    }, [loadOrders]);

    const getTotalQuantity = (items) => {
        return items.reduce(
            (total, item) =>
                total + Number(item.quantity || 0),
            0
        );
    };

    const renderNavbar = () => (

        <nav className="orders-navbar">

            <Link to="/home" className="orders-logo">
                Shop<span>Sphere</span>
            </Link>

            <div className="orders-nav-links">

                <Link to="/home">Home</Link>

                <Link to="/products">Products</Link>

                <Link to="/cart">🛒 Cart</Link>

                <Link
                    to="/orders"
                    className="active-orders"
                >
                    📦 My Orders
                </Link>

                <Link to="/profile">👤 Profile</Link>

            </div>

        </nav>
    );

    if (loading) {

        return (
            <div className="orders-page">
                {renderNavbar()}

                <div className="orders-loading">
                    <h2>Loading your orders...</h2>
                </div>
            </div>
        );
    }

    if (error) {

        return (
            <div className="orders-page">
                {renderNavbar()}

                <div className="orders-error">
                    <h2>Unable to load orders</h2>
                    <p>{error}</p>
                    <button onClick={loadOrders}>
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    if (orders.length === 0) {

        return (
            <div className="orders-page">
                {renderNavbar()}

                <div className="empty-orders">

                    <div className="empty-orders-icon">
                        📦
                    </div>

                    <h1>No Orders Yet</h1>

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

    return (

        <div className="orders-page">

            {renderNavbar()}

            <div className="orders-container">

                <div className="orders-heading">

                    <div>
                        <p>YOUR PURCHASES</p>
                        <h1>My Orders</h1>
                    </div>

                    <span className="orders-count">
                        {orders.length}{" "}
                        {orders.length === 1 ? "Order" : "Orders"}
                    </span>

                </div>

                <div className="orders-list">

                    {orders.map((order) => (

                        <div
                            className="order-card"
                            key={order.orderId}
                        >

                            {/* ORDER HEADER */}

                            <div className="order-card-header">

                                <div>
                                    <span className="order-label">
                                        ORDER ID
                                    </span>

                                    <h2>{order.orderId}</h2>
                                </div>

                                <span className="order-status success">
                                    PAID
                                </span>

                            </div>

                            {/* ORDER SUMMARY */}

                            <div className="order-details">

                                <div>
                                    <span>Total Items</span>
                                    <strong>
                                        {getTotalQuantity(order.items)}
                                    </strong>
                                </div>

                                <div>
                                    <span>Total Amount</span>
                                    <strong>
                                        ₹{order.totalAmount.toFixed(2)}
                                    </strong>
                                </div>

                            </div>

                            {/* ORDERED PRODUCTS */}

                            <div className="order-items">

                                <h3>Ordered Products</h3>

                                {order.items.map((item, index) => (

                                    <div
                                        className="order-item"
                                        key={`${item.product_id}-${index}`}
                                    >

                                        <div className="order-product-image">

                                            <img
                                                src={
                                                    item.image_url ||
                                                    "/icons.svg"
                                                }
                                                alt={item.name || "Product"}
                                                onError={(e) => {
                                                    e.currentTarget.onerror = null;
                                                    e.currentTarget.src = "/icons.svg";
                                                }}
                                            />

                                        </div>

                                        <div className="order-product-info">

                                            <h4>{item.name}</h4>

                                            <p>
                                                {item.description}
                                            </p>

                                            <span>
                                                ₹
                                                {Number(
                                                    item.price_per_unit || 0
                                                ).toFixed(2)}
                                                {" × "}
                                                {item.quantity}
                                            </span>

                                        </div>

                                        <div className="order-item-price">
                                            ₹
                                            {Number(
                                                item.total_price || 0
                                            ).toFixed(2)}
                                        </div>

                                    </div>

                                ))}

                            </div>

                        </div>

                    ))}

                </div>

            </div>

        </div>
    );
}

export default Orders;