import React, { createContext, useState } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    // We start as not authenticated so the Login screen always shows first
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);

    const loginAsAdmin = (password) => {
        // Hardcoded for simple local restaurant admin logic
        if (password === '74590') {
            setIsAdmin(true);
            setIsAuthenticated(true);
            return true;
        }
        return false;
    };

    const loginAsGuest = () => {
        setIsAdmin(false);
        setIsAuthenticated(true);
    };

    const logout = () => {
        setIsAdmin(false);
        setIsAuthenticated(false);
    };

    return (
        <AuthContext.Provider value={{ isAuthenticated, isAdmin, loginAsAdmin, loginAsGuest, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
