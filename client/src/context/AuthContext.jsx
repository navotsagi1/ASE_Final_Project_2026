import { createContext, useContext, useEffect, useState } from "react";
import { getCurrentUser } from "../api/authApi.js";
import { logoutUser } from "../api/authApi.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function restoreSession() {
            try {
                const user = await getCurrentUser();
                setCurrentUser(user);
            } catch (error) {
                console.error("Failed to restore session:", error);
                setCurrentUser(null);
            } finally {
                setLoading(false);
            }
        }

        restoreSession();
    }, []);

    function login(user) {
        setCurrentUser(user);
    }

   async function logout() {
        await logoutUser();
        setCurrentUser(null);
    }

    return (
        <AuthContext.Provider
            value={{
                currentUser,
                isAuthenticated: !!currentUser,
                loading,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}