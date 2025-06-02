import authClient from "apis/auth";
import { commonClient } from "apis/common";

const login = async (userId: string, password: string) => {
	const response = await commonClient.post("/auth/login/admin", { userId, password });
	const { access_token, refresh_token } = response.data.data;

	localStorage.setItem("access_token", access_token);
	localStorage.setItem("refresh_token", refresh_token);

	return response.data;
};

const signup = async (email: string, password: string, name: string, phoneNumber: string) => {
	const response = await commonClient.post("/signup", {
		email,
		password,
		name,
		phoneNumber,
	});
	return response.data;
};

const sendVerificationCode = async (email: string) => {
	const response = await commonClient.post("/send-verification-code", { email });
	return response.data;
};

const verifyCode = async (email: string, code: string) => {
	const response = await commonClient.post("/verify-code", { email, code });
	return response.data;
};

const checkEmailAvailability = async (email: string) => {
	const response = await commonClient.post("/check-email", { email });
	return response.data;
};

const getCurrentUser = async () => {
	const response = await authClient.get("/profile/me");
	return response.data.data;
};

const logout = () => {
	localStorage.removeItem("access_token");
	localStorage.removeItem("refresh_token");
	// window.location.href = "/login"; // Redirect to login page
};

export const authService = {
	login,
	signup,
	sendVerificationCode,
	verifyCode,
	checkEmailAvailability,
	getCurrentUser,
	logout,
};
