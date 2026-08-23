import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Products from "./pages/Products";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Home from "./pages/Home";

function App() {

    return (

        <BrowserRouter>

            <Routes>

                <Route
                    path="/"
                    element={
                        <Navigate to="/login" />
                    }
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/signup"
                    element={<Signup />}
                />

                <Route
                    path="/home"
                    element={<Home />}
                />

                {/* Products Page */}
                <Route
                    path="/products"
                    element={<Products />}
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;