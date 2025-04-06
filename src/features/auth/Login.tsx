import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "services/authService";

const Login: React.FC = () => {
	const [userId, setUserId] = useState<string>("");
	const [password, setPassword] = useState<string>("");
	const navigate = useNavigate();

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		try {
			const response = await authService.login(userId, password);
			console.log(response);

			if (response.statusCode === 201) {
				// Save the access token in localStorage
				// const { access_token } = response.data.data;
				// localStorage.setItem("access_token", access_token);
				// alert("Login successful!");
				// navigate("/");
				window.location.href = "/";
			}
		} catch (error) {
			console.error("Login failed:", error);
			// setError("Invalid userId or password. Please try again.");
		}
		navigate("/");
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
					<button type="submit" className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700">
						Login
					</button>
				</form>
			</div>
		</div>
	);
};

export default Login;
