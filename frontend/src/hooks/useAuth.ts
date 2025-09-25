import { useEffect, useState } from "react";

export const useAuth = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    
    useEffect(() => {
    // Check if admin token exists
    const token = localStorage.getItem('admin-token');
    setIsAuthenticated(!!token);
    }, []);
    return { isAuthenticated };
}