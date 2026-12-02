
const API_URL =
    `${import.meta.env.VITE_API_BASE_URL || "http://localhost:9090"}/admin/products`;

// =====================================================
// COMMON RESPONSE HANDLER
// =====================================================

const handleResponse = async (response, defaultMessage) => {

    const responseText = await response.text();

    let data = null;

    if (responseText) {
        try {
            data = JSON.parse(responseText);
        } catch {
            data = responseText;
        }
    }

    if (!response.ok) {

        const errorMessage =
            typeof data === "string"
                ? data
                : data?.error ||
                  data?.message ||
                  defaultMessage;

        throw new Error(errorMessage);
    }

    return data;
};

// =====================================================
// GET PRODUCT BY ID
// =====================================================

export const getProductById = async (productId) => {

    const response = await fetch(
        `${API_URL}/${productId}`,
        {
            method: "GET",
            credentials: "include"
        }
    );

    return handleResponse(
        response,
        "Product not found"
    );
};

// =====================================================
// ADD PRODUCT
// =====================================================

export const addProduct = async (productData) => {

    const response = await fetch(
        `${API_URL}/add`,
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "include",

            body: JSON.stringify(productData)
        }
    );

    return handleResponse(
        response,
        "Failed to add product"
    );
};

// =====================================================
// UPDATE PRODUCT
// =====================================================

export const updateProduct = async (
    productId,
    productData
) => {

    const response = await fetch(
        `${API_URL}/${productId}`,
        {
            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "include",

            body: JSON.stringify(productData)
        }
    );

    return handleResponse(
        response,
        "Failed to update product"
    );
};

// =====================================================
// DELETE PRODUCT
// =====================================================

export const deleteProduct = async (productId) => {

    const response = await fetch(
        `${API_URL}/${productId}`,
        {
            method: "DELETE",
            credentials: "include"
        }
    );

    return handleResponse(
        response,
        "Failed to delete product"
    );
};
