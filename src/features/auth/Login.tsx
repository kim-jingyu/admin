import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { authService } from "services/authService";

const Login: React.FC = () => {
	const [userId, setUserId] = useState<string>("");
	const [password, setPassword] = useState<string>("");
	const navigate = useNavigate();

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		try {
			const response = await authService.login(userId, password);

			if (response.statusCode === 201) {
				if (response.data.passwordResetRequired) {
					window.location.href = "/profile/reset-password";
				} else {
					window.location.href = "/";
				}
			}
		} catch (error) {
			console.error("Login failed:", error);
			toast.error("아이디 또는 비밀번호가 일치하지 않습니다.");
			// setError("Invalid userId or password. Please try again.");
		}
	};

	const handleSocialLogin = (provider) => {
		// 소셜 로그인 엔드포인트로 리다이렉트
		const baseUrl = "https://your-api.com/auth";
		window.location.href = `${baseUrl}/${provider}`;
	};

	return (
		<div className="min-h-screen flex items-center justify-center bg-gray-50">
			<div className="max-w-md w-full bg-white p-8 shadow rounded-md">
				<h2 className="text-2xl font-bold text-center mb-4">Login</h2>
				<form onSubmit={handleSubmit} className="space-y-4">
					<div>
						<label htmlFor="userId" className="block text-sm font-medium text-gray-700">
							UserId
						</label>
						<input
							type="string"
							id="userId"
							value={userId}
							onChange={(e) => setUserId(e.target.value)}
							required
							className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-sm focus:ring-indigo-500 focus:border-indigo-500"
						/>
					</div>
					<div>
						<label htmlFor="password" className="block text-sm font-medium text-gray-700">
							Password
						</label>
						<input
							type="password"
							id="password"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							required
							className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-sm focus:ring-indigo-500 focus:border-indigo-500"
						/>
					</div>
					<button type="submit" className="w-full bg-rose-400 text-white py-2 px-4 rounded-md hover:bg-rose-500">
						Login
					</button>
				</form>
			</div>
		</div>
	);
};

export default Login;
