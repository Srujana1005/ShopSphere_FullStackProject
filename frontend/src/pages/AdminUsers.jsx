import { useState } from "react";

import {
    getUserById,
    updateUser
} from "../services/adminUserService";

import "./AdminUsers.css";


function AdminUsers() {

    const [userId, setUserId] = useState("");

    const [user, setUser] = useState(null);

    const [username, setUsername] = useState("");

    const [email, setEmail] = useState("");

    const [role, setRole] = useState("");

    const [loading, setLoading] = useState(false);

    const [updating, setUpdating] = useState(false);

    const [error, setError] = useState("");

    const [message, setMessage] = useState("");


    // =====================================================
    // GET USER
    // =====================================================

    const handleGetUser = async () => {

        if (!userId) {

            setError("Please enter User ID");

            return;
        }

        try {

            setLoading(true);

            setError("");

            setMessage("");

            setUser(null);

            const data =
                await getUserById(
                    Number(userId)
                );

            setUser(data);

            setUsername(
                data.username || ""
            );

            setEmail(
                data.email || ""
            );

            setRole(
                data.role || ""
            );

        } catch (err) {

            console.error(
                "Get user error:",
                err
            );

            setError(
                err.message ||
                "Unable to find user"
            );

        } finally {

            setLoading(false);
        }
    };


    // =====================================================
    // UPDATE USER
    // =====================================================

    const handleUpdateUser = async () => {

        if (!user) {

            setError(
                "Get a user first"
            );

            return;
        }

        try {

            setUpdating(true);

            setError("");

            setMessage("");

            const updatedUser =
                await updateUser(
                    user.user_id ?? user.userId,
                    username,
                    email,
                    role
                );

            setUser(updatedUser);

            setUsername(
                updatedUser.username || ""
            );

            setEmail(
                updatedUser.email || ""
            );

            setRole(
                updatedUser.role || ""
            );

            setMessage(
                "User updated successfully"
            );

        } catch (err) {

            console.error(
                "Update user error:",
                err
            );

            setError(
                err.message ||
                "Unable to update user"
            );

        } finally {

            setUpdating(false);
        }
    };


    return (

        <div className="admin-users">

            {/* =================================================
                HEADER
            ================================================= */}

            <div className="admin-users-header">

                <h1>
                    Manage Users
                </h1>

                <p>
                    Enter a User ID to view and update user details.
                </p>

            </div>


            {/* =================================================
                SEARCH
            ================================================= */}

            <div className="user-search">

                <label>
                    User ID
                </label>

                <div className="user-search-row">

                    <input
                        type="number"
                        placeholder="Enter User ID"
                        value={userId}
                        onChange={(e) =>
                            setUserId(
                                e.target.value
                            )
                        }
                    />

                    <button
                        onClick={handleGetUser}
                        disabled={loading}
                    >

                        {loading
                            ? "Loading..."
                            : "Get User"}

                    </button>

                </div>

            </div>


            {/* =================================================
                ERROR
            ================================================= */}

            {error && (

                <div className="admin-error">
                    {error}
                </div>

            )}


            {/* =================================================
                SUCCESS
            ================================================= */}

            {message && (

                <div className="admin-success">
                    {message}
                </div>

            )}


            {/* =================================================
                USER DETAILS
            ================================================= */}

            {user && (

                <div className="user-details">

                    <h2>
                        User Details
                    </h2>


                    {/* USER ID */}

                    <div className="form-group">

                        <label>
                            User ID
                        </label>

                        <input
                            type="text"
                            value={
                                user.user_id ??
                                user.userId ??
                                ""
                            }
                            disabled
                        />

                    </div>


                    {/* USERNAME */}

                    <div className="form-group">

                        <label>
                            Username
                        </label>

                        <input
                            type="text"
                            value={username}
                            onChange={(e) =>
                                setUsername(
                                    e.target.value
                                )
                            }
                        />

                    </div>


                    {/* EMAIL */}

                    <div className="form-group">

                        <label>
                            Email
                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(e) =>
                                setEmail(
                                    e.target.value
                                )
                            }
                        />

                    </div>


                    {/* ROLE */}

                    <div className="form-group">

                        <label>
                            Role
                        </label>

                        <select
                            value={role}
                            onChange={(e) =>
                                setRole(
                                    e.target.value
                                )
                            }
                        >

                            <option value="">
                                Select Role
                            </option>

                            <option value="CUSTOMER">
                                CUSTOMER
                            </option>

                            <option value="ADMIN">
                                ADMIN
                            </option>

                        </select>

                    </div>


                    {/* UPDATE BUTTON */}

                    <button
                        className="update-user-btn"
                        onClick={handleUpdateUser}
                        disabled={updating}
                    >

                        {updating
                            ? "Updating..."
                            : "Update User"}

                    </button>

                </div>

            )}

        </div>
    );
}

export default AdminUsers;