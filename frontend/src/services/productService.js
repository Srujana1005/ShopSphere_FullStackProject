const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:9090";

export const getProducts = async (category = "") => {

    let url = `${API_URL}/api/products`;

    if (category) {
        url += `?category=${encodeURIComponent(category)}`;
    }

    const response = await fetch(url, {
        method: "GET",
        credentials: "include"
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Failed to fetch products");
    }

    return data;
};