import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loginUser } from "../services/authService";

function Login() {

    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);


    const handleLogin = async (e) => {

        e.preventDefault();

        setError("");
        setLoading(true);

        try {

            const data = await loginUser(
                username,
                password
            );

            console.log("Login successful:", data);

            // Login successful
            navigate("/home");

        } catch (error) {

            console.error(error);

            setError(error.message);

        } finally {

            setLoading(false);

        }
    };


    return (

        <div className="auth-container">

            <div className="auth-card">

                <h1>ShopSphere</h1>

                <h2>Sign In</h2>

                <p className="auth-subtitle">
                    Welcome back! Please sign in.
                </p>


                <form onSubmit={handleLogin}>

                    <label>
                        Username
                    </label>

                    <input
                        type="text"
                        placeholder="Enter username"
                        value={username}
                        onChange={(e) =>
                            setUsername(e.target.value)
                        }
                        required
                    />


                    <label>
                        Password
                    </label>

                    <input
                        type="password"
                        placeholder="Enter password"
                        value={password}
                        onChange={(e) =>
                            setPassword(e.target.value)
                        }
                        required
                    />


                    {error && (
                        <p className="error-message">
                            {error}
                        </p>
                    )}


                    <button
                        type="submit"
                        disabled={loading}
                    >

                        {loading
                            ? "Signing in..."
                            : "Sign In"
                        }

                    </button>

                </form>


                <p className="auth-footer">

                    Don't have an account?

                    {" "}

                    <Link to="/signup">
                        Create account
                    </Link>

                </p>

            </div>

        </div>
    );
}

export default Login;