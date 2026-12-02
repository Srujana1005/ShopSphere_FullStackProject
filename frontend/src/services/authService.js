const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:9090";


// =====================================================
// LOGIN
// =====================================================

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


// =====================================================
// REGISTER
// =====================================================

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


// =====================================================
// GET PROFILE
// =====================================================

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


// =====================================================
// LOGOUT
// =====================================================

export const logoutUser = async () => {

    const response = await fetch(
        `${API_URL}/api/auth/logout`,
        {
            method: "POST",

            credentials: "include"
        }
    );

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.error || "Logout failed"
        );
    }

    return data;
};