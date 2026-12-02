import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getProducts } from "../services/productService";

import "./Products.css";

function Products() {

    const [products, setProducts] = useState([]);
    const [username, setUsername] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [addingProduct, setAddingProduct] = useState(null);


    useEffect(() => {

        loadProducts();

    }, []);


    const loadProducts = async () => {

        try {

            setLoading(true);
            setError("");

            const data = await getProducts();

            setProducts(
                data.products || []
            );

            if (data.user) {

                setUsername(
                    data.user.name ||
                    data.user.username ||
                    ""
                );

            }

        } catch (error) {

            console.error(
                "Loading products failed:",
                error
            );

            setError(
                error.message ||
                "Failed to load products"
            );

        } finally {

            setLoading(false);
        }
    };


    const addToCart = async (productId) => {

        if (!username) {

            alert(
                "User not found. Please login again."
            );

            return;
        }

        try {

            setAddingProduct(productId);

            const response = await fetch(
               `${import.meta.env.VITE_API_BASE_URL || "http://localhost:9090"}/api/cart/add`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    credentials: "include",

                    body: JSON.stringify({
                        username: username,
                        productId: productId,
                        quantity: 1
                    })
                }
            );


            if (response.ok) {

                alert(
                    "Product added to cart 🛒"
                );

            } else {

                const errorText =
                    await response.text();

                console.error(
                    "Add to cart failed:",
                    errorText
                );

                alert(
                    errorText ||
                    "Failed to add product to cart"
                );
            }

        } catch (error) {

            console.error(
                "Error adding product to cart:",
                error
            );

            alert(
                "Unable to connect to backend"
            );

        } finally {

            setAddingProduct(null);
        }
    };


    // ================= LOADING =================

    if (loading) {

        return (

            <div className="products-loading">

                <h2>
                    Loading products...
                </h2>

            </div>
        );
    }


    // ================= ERROR =================

    if (error) {

        return (

            <div className="products-error">

                <h2>
                    Something went wrong
                </h2>

                <p>
                    {error}
                </p>

                <button onClick={loadProducts}>
                    Try Again
                </button>

            </div>
        );
    }


    return (

        <div className="products-page">

            {/* ================= NAVBAR ================= */}

            <nav className="navbar">

                <Link
                    to="/home"
                    className="logo"
                >
                    Shop<span>Sphere</span>
                </Link>


                <div className="nav-links">

                    <Link to="/home">
                        Home
                    </Link>

                    <Link
                        to="/products"
                        className="active"
                    >
                        Products
                    </Link>

                    <Link to="/cart">
                        🛒 Cart
                    </Link>

                    <Link to="/orders">
                        📦 My Orders
                    </Link>

                    <span className="user-name">
                        👤 {username || "User"}
                    </span>

                </div>

            </nav>


            {/* ================= HEADER ================= */}

            <div className="products-header">

                <div>

                    <h1>
                        ShopSphere
                    </h1>

                    <p>
                        Welcome, {username} 👋
                    </p>

                </div>


                <div className="products-count">

                    {products.length} Products

                </div>

            </div>


            {/* ================= PRODUCTS ================= */}

            <div className="products-container">

                {products.map((product) => (

                    <div
                        className="product-card"
                        key={
                            product.product_id ??
                            product.productId
                        }
                    >

                        <div className="product-image-container">

                            <img
                                src={
                                    product.images?.[0] ||
                                    "/icons.svg"
                                }
                                alt={product.name}
                                className="product-image"
                            />

                        </div>


                        <div className="product-info">

                            <h3>
                                {product.name}
                            </h3>


                            <p className="product-description">
                                {product.description}
                            </p>


                            <div className="product-bottom">

                                <span className="product-price">
                                    ₹{product.price}
                                </span>


                                <span className="product-stock">
                                    {product.stock} left
                                </span>

                            </div>


                            <button
                                className="add-cart-btn"
                                onClick={() =>
                                    addToCart(
                                        product.product_id ??
                                        product.productId
                                    )
                                }
                                disabled={
                                    addingProduct ===
                                    (
                                        product.product_id ??
                                        product.productId
                                    )
                                }
                            >

                                {
                                    addingProduct ===
                                    (
                                        product.product_id ??
                                        product.productId
                                    )
                                        ? "Adding..."
                                        : "Add to Cart"
                                }

                            </button>

                        </div>

                    </div>

                ))}

            </div>

        </div>
    );
}

export default Products;