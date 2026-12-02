const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:9090";


// ================= GET CART =================

export const getCartItems = async (username) => {

    const response = await fetch(
        `${API_URL}/api/cart/items?username=${encodeURIComponent(username)}`,
        {
            method: "GET",
            credentials: "include"
        }
    );

    if (!response.ok) {

        const errorText = await response.text();

        throw new Error(
            errorText || "Failed to load cart"
        );
    }

    return await response.json();
};


// ================= UPDATE CART =================

export const updateCartItem = async (
    username,
    productId,
    quantity
) => {

    const response = await fetch(
        `${API_URL}/api/cart/update`,
        {
            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "include",

            body: JSON.stringify({
                username: username,
                productId: productId,
                quantity: quantity
            })
        }
    );

    if (!response.ok) {

        const errorText = await response.text();

        throw new Error(
            errorText || "Failed to update cart"
        );
    }

    return true;
};


// ================= DELETE CART ITEM =================

export const deleteCartItem = async (
    username,
    productId
) => {

    const response = await fetch(
        `${API_URL}/api/cart/delete`,
        {
            method: "DELETE",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "include",

            body: JSON.stringify({
                username: username,
                productId: productId
            })
        }
    );

    if (!response.ok) {

        const errorText = await response.text();

        throw new Error(
            errorText || "Failed to delete cart item"
        );
    }

    return true;
};


// ================= CART COUNT =================

export const getCartCount = async (username) => {

    const response = await fetch(
        `${API_URL}/api/cart/items/count?username=${encodeURIComponent(username)}`,
        {
            method: "GET",
            credentials: "include"
        }
    );

    if (!response.ok) {

        throw new Error(
            "Failed to get cart count"
        );
    }

    return await response.json();
};