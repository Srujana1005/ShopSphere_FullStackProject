import { useEffect, useState } from "react";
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

            setProducts(data.products || []);

            if (data.user) {
                setUsername(data.user.name);
            }

        } catch (error) {

            console.error(error);
            setError(error.message);

        } finally {

            setLoading(false);
        }
    };


    const addToCart = async (productId) => {

        if (!username) {
            alert("User not found. Please login again.");
            return;
        }

        try {

            setAddingProduct(productId);

            const response = await fetch(
                "http://localhost:9090/api/cart/add",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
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

                alert("Product added to cart 🛒");

            } else {

                const errorText = await response.text();

                console.error(
                    "Add to cart failed:",
                    errorText
                );

                alert("Failed to add product to cart");
            }

        } catch (error) {

            console.error(
                "Error adding product to cart:",
                error
            );

            alert("Unable to connect to backend");

        } finally {

            setAddingProduct(null);
        }
    };


    if (loading) {
        return (
            <div className="products-loading">
                <h2>Loading products...</h2>
            </div>
        );
    }


    if (error) {
        return (
            <div className="products-error">

                <h2>Something went wrong</h2>

                <p>{error}</p>

                <button onClick={loadProducts}>
                    Try Again
                </button>

            </div>
        );
    }


    return (
        <div className="products-page">

            <div className="products-header">

                <div>

                    <h1>ShopSphere</h1>

                    <p>
                        Welcome, {username} 👋
                    </p>

                </div>


                <div className="products-count">

                    {products.length} Products

                </div>

            </div>


            <div className="products-container">

                {products.map((product) => (

                    <div
                        className="product-card"
                        key={product.product_id}
                    >

                        <div className="product-image-container">

                            <img
                                src={product.images?.[0]}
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
                                        product.product_id
                                    )
                                }
                                disabled={
                                    addingProduct ===
                                    product.product_id
                                }
                            >

                                {addingProduct ===
                                product.product_id
                                    ? "Adding..."
                                    : "Add to Cart"}

                            </button>

                        </div>

                    </div>

                ))}

            </div>

        </div>
    );
}

export default Products;