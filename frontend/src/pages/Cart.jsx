import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProfile } from "../services/authService";
import { getCartItems, updateCartItem, deleteCartItem } from "../services/cartService";
import { getProducts } from "../services/productService";
import "./Cart.css";

function Cart() {

    const [cartItems, setCartItems] = useState([]);
    const [products, setProducts] = useState([]);
    const [username, setUsername] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [updatingId, setUpdatingId] = useState(null);
    const [deletingId, setDeletingId] = useState(null);


    // ================= LOAD CART =================

    const loadCart = async () => {

        try {

            setLoading(true);
            setError("");

            // Get logged-in user
            const user = await getProfile();

            setUsername(user.username);

            // Get cart items
            const cartData = await getCartItems(user.username);

            // Get products so we can get their images
            const productData = await getProducts();

            setCartItems(cartData || []);
            setProducts(productData.products || []);

        } catch (error) {

            console.error("Cart loading failed:", error);

            setError(
                error.message || "Failed to load cart"
            );

        } finally {

            setLoading(false);

        }
    };


    useEffect(() => {

        loadCart();

    }, []);


    // ================= GET PRODUCT IMAGE =================

    const getProductImage = (productId) => {

        const product = products.find(
            (p) =>
                Number(p.product_id ?? p.productId) ===
                Number(productId)
        );

        if (product && product.images && product.images.length > 0) {

            return product.images[0];

        }

        // fallback image
        return "/icons.svg";
    };


    // ================= UPDATE QUANTITY =================

    const changeQuantity = async (item, newQuantity) => {

        if (newQuantity < 1) {
            return;
        }

        if (newQuantity > item.product.stock) {

            alert(
                `Only ${item.product.stock} items are available.`
            );

            return;
        }

        try {

            setUpdatingId(item.id);

            await updateCartItem(
                username,
                item.product.productId,
                newQuantity
            );

            // Update frontend immediately
            setCartItems((previousItems) =>

                previousItems.map((cartItem) =>

                    cartItem.id === item.id
                        ? {
                            ...cartItem,
                            quantity: newQuantity
                        }
                        : cartItem

                )

            );

        } catch (error) {

            console.error(
                "Quantity update failed:",
                error
            );

            alert(
                error.message ||
                "Failed to update quantity"
            );

        } finally {

            setUpdatingId(null);

        }
    };


    // ================= DELETE ITEM =================

    const handleDelete = async (item) => {

        const confirmDelete = window.confirm(
            `Remove "${item.product.name}" from your cart?`
        );

        if (!confirmDelete) {
            return;
        }

        try {

            setDeletingId(item.id);

            await deleteCartItem(
                username,
                item.product.productId
            );

            setCartItems((previousItems) =>

                previousItems.filter(
                    (cartItem) =>
                        cartItem.id !== item.id
                )

            );

        } catch (error) {

            console.error(
                "Delete failed:",
                error
            );

            alert(
                error.message ||
                "Failed to remove item"
            );

        } finally {

            setDeletingId(null);

        }
    };


    // ================= CALCULATIONS =================

    const totalItems = cartItems.reduce(
        (total, item) =>
            total + item.quantity,
        0
    );


    const subtotal = cartItems.reduce(
        (total, item) =>
            total +
            Number(item.product.price) *
            item.quantity,
        0
    );


    // ================= LOADING =================

    if (loading) {

        return (
            <div className="cart-loading">

                <h2>Loading your cart...</h2>

            </div>
        );
    }


    // ================= ERROR =================

    if (error) {

        return (
            <div className="cart-error">

                <h2>Unable to load cart</h2>

                <p>{error}</p>

                <button onClick={loadCart}>
                    Try Again
                </button>

            </div>
        );
    }


    // ================= EMPTY CART =================

    if (cartItems.length === 0) {

        return (
            <div className="cart-page">

                <nav className="cart-navbar">

                    <Link
                        to="/home"
                        className="cart-logo"
                    >
                        Shop<span>Sphere</span>
                    </Link>

                    <div className="cart-nav-links">

                        <Link to="/home">
                            Home
                        </Link>

                        <Link to="/products">
                            Products
                        </Link>

                        <Link to="/cart">
                            🛒 Cart
                        </Link>

                    </div>

                </nav>


                <div className="empty-cart">

                    <div className="empty-cart-icon">
                        🛒
                    </div>

                    <h1>Your Cart is Empty</h1>

                    <p>
                        Looks like you haven't added
                        anything to your cart yet.
                    </p>

                    <Link
                        to="/products"
                        className="continue-shopping-btn"
                    >
                        Start Shopping →
                    </Link>

                </div>

            </div>
        );
    }


    // ================= CART PAGE =================

    return (

        <div className="cart-page">

            {/* ================= NAVBAR ================= */}

            <nav className="cart-navbar">

                <Link
                    to="/home"
                    className="cart-logo"
                >
                    Shop<span>Sphere</span>
                </Link>


                <div className="cart-nav-links">

                    <Link to="/home">
                        Home
                    </Link>

                    <Link to="/products">
                        Products
                    </Link>

                    <Link
                        to="/cart"
                        className="active-cart"
                    >
                        🛒 Cart
                    </Link>

                </div>

            </nav>


            {/* ================= HEADER ================= */}

            <div className="cart-container">

                <div className="cart-heading">

                    <div>

                        <p>
                            YOUR SHOPPING CART
                        </p>

                        <h1>
                            My Cart
                        </h1>

                    </div>


                    <span className="cart-count">

                        {totalItems}{" "}
                        {totalItems === 1
                            ? "item"
                            : "items"}

                    </span>

                </div>


                {/* ================= MAIN CONTENT ================= */}

                <div className="cart-layout">


                    {/* ================= CART ITEMS ================= */}

                    <div className="cart-items">

                        {cartItems.map((item) => (

                            <div
                                className="cart-item"
                                key={item.id}
                            >

                                {/* PRODUCT IMAGE */}

                                <div className="cart-product-image">

                                    <img
                                        src={getProductImage(
                                            item.product.productId
                                        )}
                                        alt={
                                            item.product.name
                                        }
                                        className="cart-image"
                                    />

                                </div>


                                {/* PRODUCT DETAILS */}

                                <div className="cart-product-details">

                                    <h2>
                                        {item.product.name}
                                    </h2>


                                    <p className="cart-description">

                                        {item.product.description}

                                    </p>


                                    <p className="cart-stock">

                                        {item.product.stock}{" "}
                                        available

                                    </p>


                                    <p className="cart-unit-price">

                                        ₹
                                        {Number(
                                            item.product.price
                                        ).toFixed(2)}

                                    </p>

                                </div>


                                {/* QUANTITY */}

                                <div className="quantity-section">

                                    <span>
                                        Quantity
                                    </span>


                                    <div className="quantity-control">

                                        <button
                                            onClick={() =>
                                                changeQuantity(
                                                    item,
                                                    item.quantity - 1
                                                )
                                            }
                                            disabled={
                                                updatingId ===
                                                item.id ||
                                                item.quantity <= 1
                                            }
                                        >
                                            −
                                        </button>


                                        <span>
                                            {updatingId === item.id
                                                ? "..."
                                                : item.quantity}
                                        </span>


                                        <button
                                            onClick={() =>
                                                changeQuantity(
                                                    item,
                                                    item.quantity + 1
                                                )
                                            }
                                            disabled={
                                                updatingId ===
                                                item.id ||
                                                item.quantity >=
                                                item.product.stock
                                            }
                                        >
                                            +
                                        </button>

                                    </div>

                                </div>


                                {/* ITEM TOTAL */}

                                <div className="cart-item-total">

                                    ₹
                                    {(
                                        Number(
                                            item.product.price
                                        ) *
                                        item.quantity
                                    ).toFixed(2)}

                                </div>


                                {/* DELETE */}

                                <button
                                    className="delete-cart-btn"
                                    onClick={() =>
                                        handleDelete(item)
                                    }
                                    disabled={
                                        deletingId === item.id
                                    }
                                    title="Remove from cart"
                                >

                                    {deletingId === item.id
                                        ? "..."
                                        : "🗑️"}

                                </button>

                            </div>

                        ))}

                    </div>


                    {/* ================= SUMMARY ================= */}

                    <div className="order-summary">

                        <h2>
                            Order Summary
                        </h2>


                        <div className="summary-row">

                            <span>
                                Items
                            </span>

                            <span>
                                {totalItems}
                            </span>

                        </div>


                        <div className="summary-row">

                            <span>
                                Subtotal
                            </span>

                            <span>
                                ₹
                                {subtotal.toFixed(2)}
                            </span>

                        </div>


                        <div className="summary-row">

                            <span>
                                Delivery
                            </span>

                            <span className="free">
                                FREE
                            </span>

                        </div>


                        <hr />


                        <div className="summary-total">

                            <span>
                                Total
                            </span>

                            <strong>
                                ₹
                                {subtotal.toFixed(2)}
                            </strong>

                        </div>


                        <button
                            className="checkout-btn"
                            onClick={() =>
                                alert(
                                    "Checkout coming soon!"
                                )
                            }
                        >
                            Proceed to Checkout →
                        </button>


                        <Link
                            to="/products"
                            className="continue-shopping"
                        >
                            ← Continue Shopping
                        </Link>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default Cart;