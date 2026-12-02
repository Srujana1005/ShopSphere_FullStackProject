const API_URL = `${import.meta.env.VITE_API_BASE_URL || "http://localhost:9090"}/admin/user`;


// =====================================================
// GET USER BY ID
// =====================================================

export const getUserById = async (userId) => {

    const response = await fetch(
        `${API_URL}/getbyid/${userId}`,
        {
            method: "GET",
            credentials: "include"
        }
    );

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.error || "User not found"
        );
    }

    return data;
};


// =====================================================
// UPDATE USER
// =====================================================

export const updateUser = async (
    userId,
    username,
    email,
    role
) => {

    const response = await fetch(
        `${API_URL}/modify`,
        {
            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "include",

            body: JSON.stringify({

                userId: Number(userId),

                username: username,

                email: email,

                role: role
            })
        }
    );

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.error || "Failed to update user"
        );
    }

    return data;
};