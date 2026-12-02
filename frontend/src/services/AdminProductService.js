const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:9090";

// =====================================================
// GET PRODUCT BY ID
// =====================================================

export const getProductById = async (productId) => {

    const response = await fetch(
        `${API_URL}/admin/products/${productId}`,
        {
            method: "GET",
            credentials: "include"
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            typeof data === "string"
                ? data
                : data.error || "Product not found"
        );
    }

    return data;
};


// =====================================================
// ADD PRODUCT
// =====================================================

export const addProduct = async (productData) => {

    const response = await fetch(
        `${API_URL}/admin/products/add`,
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "include",

            body: JSON.stringify(productData)
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            typeof data === "string"
                ? data
                : data.error || "Failed to add product"
        );
    }

    return data;
};


// =====================================================
// UPDATE PRODUCT
// =====================================================

export const updateProduct = async (
    productId,
    productData
) => {

    const response = await fetch(
        `${API_URL}/admin/products/${productId}`,
        {
            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "include",

            body: JSON.stringify(productData)
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            typeof data === "string"
                ? data
                : data.error || "Failed to update product"
        );
    }

    return data;
};


// =====================================================
// DELETE PRODUCT
// =====================================================

export const deleteProduct = async (productId) => {

    const response = await fetch(
        `${API_URL}/admin/products/${productId}`,
        {
            method: "DELETE",
            credentials: "include"
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            typeof data === "string"
                ? data
                : data.error || "Failed to delete product"
        );
    }

    return data;
};