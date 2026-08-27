
import { useState } from "react";

import {
    getProductById,
    updateProduct,
    deleteProduct
} from "../services/AdminProductService";

import "./AdminProducts.css";


function AdminProducts() {

    const [productId, setProductId] = useState("");
    const [product, setProduct] = useState(null);

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");


    // =====================================================
    // GET PRODUCT
    // =====================================================

    const handleGetProduct = async () => {

        if (!productId || Number(productId) <= 0) {

            setError("Please enter a valid Product ID");
            setMessage("");
            setProduct(null);

            return;
        }

        try {

            setLoading(true);
            setError("");
            setMessage("");
            setProduct(null);

            const data = await getProductById(
                Number(productId)
            );

            setProduct(data);

        } catch (err) {

            console.error(
                "Get product error:",
                err
            );

            setError(
                err.message || "Product not found"
            );

        } finally {

            setLoading(false);
        }
    };


    // =====================================================
    // UPDATE PRODUCT
    // =====================================================

    const handleUpdateProduct = async () => {

        if (!product) {
            setError("Search for a product first");
            return;
        }

        const id =
            product.productId ??
            product.product_id;

        const categoryId =
            product.category?.categoryId ??
            product.categoryId;

        if (!categoryId) {
            setError("Category ID is required");
            return;
        }

        try {

            setLoading(true);
            setError("");
            setMessage("");

            const updatedProduct =
                await updateProduct(
                    id,
                    {
                        name: product.name,
                        description: product.description,
                        price: Number(product.price),
                        stock: Number(product.stock),
                        categoryId: Number(categoryId),
                        imageUrl: product.imageUrl
                    }
                );

            setProduct(updatedProduct);

            setMessage(
                "Product updated successfully"
            );

        } catch (err) {

            console.error(
                "Update product error:",
                err
            );

            setError(
                err.message ||
                "Failed to update product"
            );

        } finally {

            setLoading(false);
        }
    };


    // =====================================================
    // DELETE PRODUCT
    // =====================================================

    const handleDeleteProduct = async () => {

        if (!product) {
            return;
        }

        const id =
            product.productId ??
            product.product_id;

        const confirmed =
            window.confirm(
                `Delete Product ID ${id}?`
            );

        if (!confirmed) {
            return;
        }

        try {

            setLoading(true);
            setError("");
            setMessage("");

            await deleteProduct(id);

            setProduct(null);
            setProductId("");

            setMessage(
                "Product deleted successfully"
            );

        } catch (err) {

            console.error(
                "Delete product error:",
                err
            );

            setError(
                err.message ||
                "Failed to delete product"
            );

        } finally {

            setLoading(false);
        }
    };


    // =====================================================
    // CLEAR
    // =====================================================

    const handleClear = () => {

        setProductId("");
        setProduct(null);
        setError("");
        setMessage("");

    };


    // =====================================================
    // UPDATE FIELD
    // =====================================================

    const updateField = (field, value) => {

        setProduct((previous) => ({
            ...previous,
            [field]: value
        }));

    };


    // =====================================================
    // CATEGORY ID
    // =====================================================

    const getCategoryId = () => {

        return (
            product?.category?.categoryId ??
            product?.categoryId ??
            ""
        );

    };


    // =====================================================
    // UI
    // =====================================================

    return (

        <div className="admin-products">


            {/* =================================================
                HEADER
            ================================================= */}

            <div className="admin-products-header">

                <div>

                    <span className="admin-page-label">
                        SHOPSPHERE ADMIN
                    </span>

                    <h1>
                        Product Management
                    </h1>

                    <p>
                        Search and manage products using
                        their Product ID.
                    </p>

                </div>

            </div>


            {/* =================================================
                SEARCH CARD
            ================================================= */}

            <div className="product-search">

                <div className="section-title">

                    <div className="section-icon">
                        🔎
                    </div>

                    <div>

                        <h2>
                            Find a Product
                        </h2>

                        <p>
                            Enter a Product ID to view
                            and manage its details.
                        </p>

                    </div>

                </div>


                <div className="product-search-form">

                    <div className="search-input-group">

                        <label>
                            Product ID
                        </label>

                        <input
                            type="number"
                            min="1"
                            placeholder="Enter Product ID"
                            value={productId}
                            onChange={(e) =>
                                setProductId(
                                    e.target.value
                                )
                            }
                            onKeyDown={(e) => {

                                if (e.key === "Enter") {
                                    handleGetProduct();
                                }

                            }}
                        />

                    </div>


                    <button
                        className="search-product-btn"
                        onClick={handleGetProduct}
                        disabled={loading}
                    >
                        {loading
                            ? "Searching..."
                            : "Search Product"
                        }
                    </button>


                    <button
                        className="clear-product-btn"
                        onClick={handleClear}
                        disabled={loading}
                    >
                        Clear
                    </button>

                </div>

            </div>


            {/* =================================================
                ERROR
            ================================================= */}

            {error && (

                <div className="admin-error">

                    <span>⚠</span>

                    {error}

                </div>

            )}


            {/* =================================================
                SUCCESS
            ================================================= */}

            {message && (

                <div className="admin-success">

                    <span>✓</span>

                    {message}

                </div>

            )}


            {/* =================================================
                PRODUCT DETAILS
            ================================================= */}

            {product && (

                <div className="product-details">


                    {/* =================================================
                        DETAILS HEADER
                    ================================================= */}

                    <div className="product-details-top">

                        <div>

                            <span className="admin-page-label">
                                PRODUCT INFORMATION
                            </span>

                            <h2>
                                Product Details
                            </h2>

                        </div>


                        <div className="product-id-badge">

                            Product ID #
                            {product.productId ??
                                product.product_id}

                        </div>

                    </div>


                    {/* =================================================
                        FORM
                    ================================================= */}

                    <div className="product-form">


                        {/* NAME */}

                        <div className="form-group">

                            <label>
                                Product Name
                            </label>

                            <input
                                type="text"
                                value={
                                    product.name || ""
                                }
                                onChange={(e) =>
                                    updateField(
                                        "name",
                                        e.target.value
                                    )
                                }
                            />

                        </div>


                        {/* PRICE */}

                        <div className="form-group">

                            <label>
                                Price
                            </label>

                            <div className="input-with-prefix">

                                <span>₹</span>

                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={
                                        product.price ?? ""
                                    }
                                    onChange={(e) =>
                                        updateField(
                                            "price",
                                            e.target.value
                                        )
                                    }
                                />

                            </div>

                        </div>


                        {/* STOCK */}

                        <div className="form-group">

                            <label>
                                Stock
                            </label>

                            <input
                                type="number"
                                min="0"
                                value={
                                    product.stock ?? ""
                                }
                                onChange={(e) =>
                                    updateField(
                                        "stock",
                                        e.target.value
                                    )
                                }
                            />

                        </div>


                        {/* CATEGORY */}

                        <div className="form-group">

                            <label>
                                Category ID
                            </label>

                            <input
                                type="number"
                                min="1"
                                value={getCategoryId()}
                                onChange={(e) =>
                                    updateField(
                                        "categoryId",
                                        Number(
                                            e.target.value
                                        )
                                    )
                                }
                            />

                        </div>


                        {/* DESCRIPTION */}

                        <div className="form-group full-width">

                            <label>
                                Description
                            </label>

                            <textarea
                                rows="5"
                                value={
                                    product.description ||
                                    ""
                                }
                                onChange={(e) =>
                                    updateField(
                                        "description",
                                        e.target.value
                                    )
                                }
                            />

                        </div>


                        {/* IMAGE URL */}

                        <div className="form-group full-width">

                            <label>
                                Image URL
                            </label>

                            <input
                                type="text"
                                placeholder="Enter product image URL"
                                value={
                                    product.imageUrl ||
                                    ""
                                }
                                onChange={(e) =>
                                    updateField(
                                        "imageUrl",
                                        e.target.value
                                    )
                                }
                            />

                        </div>

                    </div>


                    {/* =================================================
                        ACTIONS
                    ================================================= */}

                    <div className="product-actions">

                        <button
                            className="update-product-btn"
                            onClick={
                                handleUpdateProduct
                            }
                            disabled={loading}
                        >
                            {loading
                                ? "Updating..."
                                : "Update Product"
                            }
                        </button>


                        <button
                            className="delete-product-btn"
                            onClick={
                                handleDeleteProduct
                            }
                            disabled={loading}
                        >
                            Delete Product
                        </button>

                    </div>

                </div>

            )}


            {/* =================================================
                EMPTY STATE
            ================================================= */}

            {!product && !loading && !error && (

                <div className="product-empty">

                    <div className="empty-icon">
                        📦
                    </div>

                    <h3>
                        No Product Selected
                    </h3>

                    <p>
                        Enter a Product ID above to
                        view its details.
                    </p>

                </div>

            )}

        </div>
    );
}

export default AdminProducts;

