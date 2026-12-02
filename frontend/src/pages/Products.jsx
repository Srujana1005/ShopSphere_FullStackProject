import {
    useCallback,
    useEffect,
    useState
} from "react";

import {
    Link,
    useSearchParams,
    useNavigate
} from "react-router-dom";

import { getProducts } from "../services/productService";
import { getProfile } from "../services/authService";

import "./Products.css";

function Products() {

    const navigate = useNavigate();

    const [searchParams, setSearchParams] = useSearchParams();

    const [products, setProducts] = useState([]);
    const [username, setUsername] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [addingProduct, setAddingProduct] = useState(null);
    const [buyingProduct, setBuyingProduct] = useState(null);
    const [razorpayLoaded, setRazorpayLoaded] = useState(false);

    const [selectedCategory, setSelectedCategory] = useState(
        searchParams.get("category") || "all"
    );

    const [searchTerm, setSearchTerm] = useState(
        searchParams.get("search") || ""
    );

    const categories = [
        { id: 1, name: "Electronics" },
        { id: 2, name: "Clothing & Fashion" },
        { id: 3, name: "Footwear" },
        { id: 4, name: "Home & Furniture" },
        { id: 5, name: "Beauty & Personal Care" },
        { id: 6, name: "Sports & Fitness" }
    ];

    // LOAD RAZORPAY

    useEffect(() => {

        if (window.Razorpay) {
            setRazorpayLoaded(true);
            return;
        }

        const script = document.createElement("script");

        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.async = true;

        script.onload = () => setRazorpayLoaded(true);
        script.onerror = () => setRazorpayLoaded(false);

        document.body.appendChild(script);

        return () => {
            if (document.body.contains(script)) {
                document.body.removeChild(script);
            }
        };

    }, []);

    // LOAD PRODUCTS AND CUSTOMER PROFILE

    const loadProducts = useCallback(async () => {

        try {

            setLoading(true);
            setError("");

            const [productData, profileData] = await Promise.all([
                getProducts(),
                getProfile()
            ]);

            setProducts(productData.products || []);

            setUsername(
                profileData?.username ||
                profileData?.name ||
                profileData?.data?.username ||
                ""
            );

            console.log(
                "Products loaded:",
                productData.products
            );

        } catch (error) {

            console.error("Loading products failed:", error);

            setError(
                error.message || "Failed to load products"
            );

        } finally {
            setLoading(false);
        }

    }, []);

    useEffect(() => {
        loadProducts();
    }, [loadProducts]);

    // SYNC URL FILTERS

    useEffect(() => {

        setSelectedCategory(
            searchParams.get("category") || "all"
        );

        setSearchTerm(
            searchParams.get("search") || ""
        );

    }, [searchParams]);

    // CATEGORY CHANGE

    const handleCategoryChange = (categoryId) => {

        const params = new URLSearchParams(searchParams);

        if (categoryId === "all") {
            params.delete("category");
        } else {
            params.set("category", String(categoryId));
        }

        setSearchParams(params);
    };

    // SEARCH CHANGE

    const handleSearchChange = (value) => {

        const params = new URLSearchParams(searchParams);

        if (value.trim()) {
            params.set("search", value);
        } else {
            params.delete("search");
        }

        setSearchParams(params);
    };

    // RESET FILTERS

    const handleResetFilters = () => {
        setSearchParams({});
    };

    // CATEGORY MATCHING

    const getCategoryId = (product) => {

        const categoryId =
            product.category_id ??
            product.categoryId ??
            product.category?.categoryId ??
            product.category?.category_id;

        return categoryId == null
            ? null
            : Number(categoryId);
    };

    // FILTER PRODUCTS

    const filteredProducts = products.filter((product) => {

        const categoryId = getCategoryId(product);

        const matchesCategory =
            selectedCategory === "all" ||
            categoryId === Number(selectedCategory);

        const keyword = searchTerm.trim().toLowerCase();

        const matchesSearch =
            (product.name || "").toLowerCase().includes(keyword) ||
            (product.description || "").toLowerCase().includes(keyword);

        return matchesCategory && matchesSearch;

    });

    // ADD TO CART

    const addToCart = async (productId) => {

        if (!username) {
            alert("User not found. Please login again.");
            navigate("/login");
            return;
        }

        try {

            setAddingProduct(productId);

            const response = await fetch(
                `${import.meta.env.VITE_API_BASE_URL || "http://localhost:9090"}/api/cart/add`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        username,
                        productId,
                        quantity: 1
                    })
                }
            );

            if (response.ok) {
                alert("Product added to cart 🛒");
            } else {
                const errorText = await response.text();
                alert(errorText || "Failed to add product to cart");
            }

        } catch (error) {

            console.error("Add to cart failed:", error);
            alert("Unable to connect to backend");

        } finally {
            setAddingProduct(null);
        }
    };

    // VERIFY RAZORPAY PAYMENT

    const verifyPayment = async (paymentResponse) => {

        const response = await fetch(
            `${import.meta.env.VITE_API_BASE_URL || "http://localhost:9090"}/payment/verify`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({
                    razorpayOrderId:
                        paymentResponse.razorpay_order_id,

                    razorpayPaymentId:
                        paymentResponse.razorpay_payment_id,

                    razorpaySignature:
                        paymentResponse.razorpay_signature
                })
            }
        );

        const result = await response.text();

        if (!response.ok) {
            throw new Error(
                result || "Payment verification failed"
            );
        }

        alert("Payment successful!");
        navigate("/orders");
    };

    // BUY NOW

    const handleBuyNow = async (product) => {

        const productId =
            product.product_id ?? product.productId;

        if (!username) {
            alert("Please login again.");
            navigate("/login");
            return;
        }

        if (!product.stock || product.stock < 1) {
            alert("This product is currently out of stock.");
            return;
        }

        if (!razorpayLoaded || !window.Razorpay) {
            alert("Payment system is loading. Try again shortly.");
            return;
        }

        try {

            setBuyingProduct(productId);

            // Create order for only this product.

            const response = await fetch(
                `${import.meta.env.VITE_API_BASE_URL || "http://localhost:9090"}/payment/create/buy-now`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        productId,
                        quantity: 1
                    })
                }
            );

            if (!response.ok) {
                const message = await response.text();
                throw new Error(message || "Unable to create payment order");
            }

            const orderDetails = await response.json();

            if (
                !orderDetails.orderId ||
                !Number.isInteger(orderDetails.amount) ||
                orderDetails.amount <= 0
            ) {
                throw new Error("Invalid payment details received");
            }

            const options = {
                key: "rzp_test_TTDrFefxm9YP3C",
                amount: orderDetails.amount,
                currency: orderDetails.currency || "INR",
                name: "ShopSphere",
                description: `Purchase: ${product.name}`,
                order_id: orderDetails.orderId,

                handler: async (paymentResponse) => {
                    try {
                        await verifyPayment(paymentResponse);
                    } catch (error) {
                        console.error("Verification failed:", error);
                        alert(error.message);
                    }
                },

                prefill: {
                    name: username
                },

                theme: {
                    color: "#3399cc"
                },

                modal: {
                    ondismiss: () => {
                        console.log("Buy Now checkout closed");
                    }
                }
            };

            const razorpay = new window.Razorpay(options);

            razorpay.on("payment.failed", (paymentError) => {
                console.error(
                    "Payment failed:",
                    paymentError.error
                );

                alert(
                    paymentError.error.description ||
                    "Payment failed"
                );
            });

            razorpay.open();

        } catch (error) {

            console.error("Buy Now failed:", error);
            alert(error.message || "Unable to start payment");

        } finally {
            setBuyingProduct(null);
        }
    };

    // LOADING

    if (loading) {
        return (
            <div className="products-loading">
                <h2>Loading products...</h2>
            </div>
        );
    }

    // ERROR

    if (error) {
        return (
            <div className="products-error">
                <h2>Something went wrong</h2>
                <p>{error}</p>
                <button onClick={loadProducts}>Try Again</button>
            </div>
        );
    }

    return (

        <div className="products-page">

            {/* NAVBAR */}

            <nav className="navbar">

                <Link to="/home" className="logo">
                    Shop<span>Sphere</span>
                </Link>

                <div className="nav-links">

                    <Link to="/home">Home</Link>

                    <Link to="/products" className="active">
                        Products
                    </Link>

                    <Link to="/cart">🛒 Cart</Link>

                    <Link to="/orders">📦 My Orders</Link>

                    <Link to="/profile">
                        👤 {username || "Profile"}
                    </Link>

                </div>

            </nav>

            {/* HEADER */}

            <div className="products-header">

                <div>
                    <h1>ShopSphere</h1>
                    <p>Welcome, {username || "Customer"} 👋</p>
                </div>

                <div className="products-count">
                    {filteredProducts.length} Products
                </div>

            </div>

            {/* FILTER SECTION */}

            <div className="products-filter-section">

                <h2>Shop by Category</h2>

                <div className="category-list">

                    <button
                        className={
                            selectedCategory === "all"
                                ? "category-btn active"
                                : "category-btn"
                        }
                        onClick={() => handleCategoryChange("all")}
                    >
                        All Products
                    </button>

                    {categories.map((category) => (

                        <button
                            key={category.id}
                            className={
                                Number(selectedCategory) === category.id
                                    ? "category-btn active"
                                    : "category-btn"
                            }
                            onClick={() =>
                                handleCategoryChange(category.id)
                            }
                        >
                            {category.name}
                        </button>

                    ))}

                </div>

                <div className="product-search">

                    <input
                        type="text"
                        placeholder="Search products by name or keyword..."
                        value={searchTerm}
                        onChange={(e) =>
                            handleSearchChange(e.target.value)
                        }
                    />

                    {searchTerm && (
                        <button onClick={() => handleSearchChange("")}>
                            Clear
                        </button>
                    )}

                </div>

            </div>

            {/* PRODUCTS */}

            <div className="products-container">

                {filteredProducts.length > 0 ? (

                    filteredProducts.map((product) => {

                        const productId =
                            product.product_id ?? product.productId;

                        return (

                            <div
                                className="product-card"
                                key={productId}
                            >

                                <div className="product-image-container">

                                    <img
                                        src={
                                            product.images?.[0] ||
                                            "/icons.svg"
                                        }
                                        alt={product.name}
                                        className="product-image"
                                        onError={(e) => {
                                            e.currentTarget.onerror = null;
                                            e.currentTarget.src = "/icons.svg";
                                        }}
                                    />

                                </div>

                                <div className="product-info">

                                    <h3>{product.name}</h3>

                                    <p className="product-description">
                                        {product.description}
                                    </p>

                                    <div className="product-bottom">

                                        <span className="product-price">
                                            ₹{Number(product.price).toFixed(2)}
                                        </span>

                                        <span className="product-stock">
                                            {product.stock} left
                                        </span>

                                    </div>

                                    <div className="product-actions">

                                        <button
                                            className="add-cart-btn"
                                            onClick={() => addToCart(productId)}
                                            disabled={
                                                addingProduct === productId ||
                                                product.stock < 1
                                            }
                                        >
                                            {addingProduct === productId
                                                ? "Adding..."
                                                : "Add to Cart"}
                                        </button>

                                        <button
                                            className="buy-now-btn"
                                            onClick={() => handleBuyNow(product)}
                                            disabled={
                                                buyingProduct === productId ||
                                                product.stock < 1
                                            }
                                        >
                                            {buyingProduct === productId
                                                ? "Processing..."
                                                : "Buy Now"}
                                        </button>

                                    </div>

                                </div>

                            </div>
                        );
                    })

                ) : (

                    <div className="no-products">

                        <h2>No products found 😕</h2>

                        <p>
                            Try another keyword or select a different category.
                        </p>

                        <button onClick={handleResetFilters}>
                            View All Products
                        </button>

                    </div>

                )}

            </div>

        </div>
    );
}

export default Products;