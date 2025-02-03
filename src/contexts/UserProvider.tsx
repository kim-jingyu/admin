import React, { createContext, useContext, useEffect, useState } from "react";
import authClient from "apis/auth";

interface Admin {
	adminId: string;
	name: string;
	note: string;
	team: string;
	passwordResetRequired: boolean;
}

interface AdminContextType {
	admin: Admin | null | string;
	isLoggedIn: boolean;
	logout: () => void;
}

const UserContext = createContext<AdminContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
	const [admin, setAdmin] = useState<Admin | "loading" | null>("loading");
	const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);

	useEffect(() => {
		const fetchUser = async () => {
			try {
				const response = await authClient.get("/profile/me");
				console.log(response);
				setAdmin(response.data.data);
				setIsLoggedIn(true);
			} catch (error) {
				setAdmin(null);
				setIsLoggedIn(false);
			}
		};

		const token = localStorage.getItem("access_token");
		if (token) {
			fetchUser();
		} else {
			setAdmin(null);
		}
	}, []);

	const logout = () => {
		localStorage.removeItem("access_token");
		localStorage.removeItem("refresh_token");
		setAdmin(null);
		setIsLoggedIn(false);
	};

	return <UserContext.Provider value={{ admin, isLoggedIn, logout }}>{admin === "loading" ? <div>Loading...</div> : children}</UserContext.Provider>;
};

export const useAdmin = () => {
	const context = useContext(UserContext);
	if (!context) {
		throw new Error("useUser must be used within a UserProvider");
	}
	return context;
};
