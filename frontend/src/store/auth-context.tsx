"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { businessAPI } from "@/services/api";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  businessId: string | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const fetchBusinessId = async () => {
    try {
      const { data } = await businessAPI.getMyBusinesses();
      if (data && data.length > 0) {
        const id = data[0].id;
        localStorage.setItem("businessId", id);
        setBusinessId(id);
      }
    } catch (error) {
      console.error("Failed to fetch business", error);
    }
  };

  useEffect(() => {
    const init = async () => {
      const storedToken = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user");
      const storedBusinessId = localStorage.getItem("businessId");

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
        if (storedBusinessId) {
          setBusinessId(storedBusinessId);
        } else {
          // Verify if they actually don't have one on server
          try {
            const { data } = await businessAPI.getMyBusinesses();
            if (data && data.length > 0) {
              const id = data[0].id;
              localStorage.setItem("businessId", id);
              setBusinessId(id);
            }
          } catch (e) {
            // silent
          }
        }
      }
      setIsLoading(false);
    };

    init();
  }, []);

  const login = async (newToken: string, newUser: User) => {
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);

    // Fetch the business ID right after login
    try {
      const { data } = await businessAPI.getMyBusinesses();
      if (data && data.length > 0) {
        const id = data[0].id;
        localStorage.setItem("businessId", id);
        setBusinessId(id);
      }
    } catch (error) {
      console.error("Failed to fetch business on login", error);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("businessId");
    setToken(null);
    setUser(null);
    setBusinessId(null);
    router.push("/login");
  };

  return (
    <AuthContext.Provider value={{ user, token, businessId, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
