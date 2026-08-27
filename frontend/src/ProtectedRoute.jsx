import { useEffect, useState } from "react";
import {
    Navigate,
    useLocation
} from "react-router-dom";

import { getProfile } from "./services/authService";


function ProtectedRoute({ children }) {

    const [loading, setLoading] = useState(true);
    const [authenticated, setAuthenticated] = useState(false);

    const location = useLocation();


    useEffect(() => {

        const checkAuthentication = async () => {

            try {

                await getProfile();

                setAuthenticated(true);

            } catch (error) {

                console.error(
                    "Authentication check failed:",
                    error
                );

                setAuthenticated(false);

            } finally {

                setLoading(false);
            }
        };


        checkAuthentication();

    }, []);


    if (loading) {

        return (
            <div>
                Checking authentication...
            </div>
        );
    }


    if (!authenticated) {

        return (
            <Navigate
                to="/login"
                replace
                state={{
                    from: location
                }}
            />
        );
    }


    return children;
}


export default ProtectedRoute;