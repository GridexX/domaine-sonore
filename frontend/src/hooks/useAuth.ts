import { useEffect, useState } from "react";

export const useAuth = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [adminToken, setAdminToken] = useState<string | null>(null);
    useEffect(() => {
    // Check if admin token exists
    const token = localStorage.getItem('admin-token');
    setIsAuthenticated(!!token);
    setAdminToken(token);
    }, []);
    return { isAuthenticated, adminToken };
}