import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerUser } from "../services/authService";

function Signup() {

    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);


    const handleSignup = async (e) => {

        e.preventDefault();

        setError("");
        setLoading(true);

        try {

            const data = await registerUser(
                username,
                email,
                password
            );

            console.log(
                "Registration successful:",
                data
            );

            alert(
                "Registration successful! Please sign in."
            );

            navigate("/login");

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

                <h2>Create Account</h2>

                <p className="auth-subtitle">
                    Join ShopSphere today.
                </p>


                <form onSubmit={handleSignup}>

                    <label>
                        Username
                    </label>

                    <input
                        type="text"
                        placeholder="Choose a username"
                        value={username}
                        onChange={(e) =>
                            setUsername(e.target.value)
                        }
                        required
                    />


                    <label>
                        Email
                    </label>

                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) =>
                            setEmail(e.target.value)
                        }
                        required
                    />


                    <label>
                        Password
                    </label>

                    <input
                        type="password"
                        placeholder="Create a password"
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
                            ? "Creating account..."
                            : "Sign Up"
                        }

                    </button>

                </form>


                <p className="auth-footer">

                    Already have an account?

                    {" "}

                    <Link to="/login">
                        Sign In
                    </Link>

                </p>

            </div>

        </div>
    );
}

export default Signup;