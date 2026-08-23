const API_URL = "http://localhost:9090";


export const loginUser = async (username, password) => {

    const response = await fetch(
        `${API_URL}/api/auth/login`,
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "include",

            body: JSON.stringify({
                username,
                password
            })
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.error || "Login failed"
        );
    }

    return data;
};


export const registerUser = async (
    username,
    email,
    password
) => {

    const response = await fetch(
        `${API_URL}/api/users/register`,
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "include",

            body: JSON.stringify({
                username,
                email,
                password
            })
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.error || "Registration failed"
        );
    }

    return data;
};


export const getProfile = async () => {

    const response = await fetch(
        `${API_URL}/api/users/profile`,
        {
            method: "GET",
            credentials: "include"
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.error || "Not authenticated"
        );
    }

    return data;
};