import { createContext, useContext, useEffect, useState } from "react";

interface User { id: number; username?: string; email: string; role_name: string }
interface AuthContextType { user: User | null; token: string | null; login: (u: User, t: string) => void; logout: () => void }

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        const storedToken = localStorage.getItem("token");
        if (storedUser && storedToken) {
            try { setUser(JSON.parse(storedUser)); setToken(storedToken); }
            catch { localStorage.removeItem("user"); setUser(null); }
        }
    }, []);

    const login = (u: User, t: string) => {
        setUser(u); setToken(t);
        localStorage.setItem("user", JSON.stringify(u));
        localStorage.setItem("token", t);
    };

    const logout = () => { setUser(null); setToken(null); localStorage.removeItem("user"); localStorage.removeItem("token"); };

    return <AuthContext.Provider value={{ user, token, login, logout }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => { const context = useContext(AuthContext); if (!context) throw new Error("useAuth must be used within AuthProvider"); return context; }
