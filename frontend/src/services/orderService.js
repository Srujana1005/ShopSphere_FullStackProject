const API_URL = `${import.meta.env.VITE_API_BASE_URL || "http://localhost:9090"}/api/orders`;

export const getOrders = async () => {
    const response = await fetch(API_URL, {
        method: "GET",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Failed to fetch orders");
    }

    return await response.json();
};