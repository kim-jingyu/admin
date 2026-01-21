import Card from "components/Card";
import Button from "components/Form/Button";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import SimpleTable from "components/Table/Simple";
import _ from "lodash";
import { formatDate } from "components/Table/Simple/presets";
import { toast } from "react-toastify";
import PageTitle from "components/Title/Page";
import authClient from "apis/auth";
import { useAdmin } from "contexts/UserProvider";
import axios from "axios";
import { ADMIN_SERVER_DOMAIN, isLocalEnvironment } from "common/config";
import { getAccessToken } from "utils/authUtils";

const ProfilePage = () => {
	const { logout } = useAdmin();
	const [profileTableData, setProfileTableData] = useState([]);
	const [userId, setUserId] = useState("");
	const navigate = useNavigate();

	useEffect(() => {
		fetchProfile();
	}, []);

	const columnInfos = [
		{
			field: "key",
			label: "항목",
			visible: true,
		},
		{
			field: "value",
			label: "내용",
			visible: true,
		},
	];

	const fieldNameMapper = {
		// user_id: "사용자ID",
		adminId: "사용자ID",
		name: "이름",
		team: "팀",
		user_type: "사용자타입",
		nation: "국가",
		note: "비고",
		clinic_id: "의원ID",
		position: "직책",
		phoneNumber: "전화번호",
		birthdate: "생년월일",
		gender: "성별",
		address: "회원주소",
		source: "가입경로",
		point: "포인트",
		createdAt: "가입일",
		updatedAt: "수정일",
		line_user_name: "라인 사용자명",
		passwordResetRequired: "비밀번호 재설정 필요 여부",
	};

	const fetchProfile = async () => {
		try {
			const ret = await authClient.get("/profile");
			const profile = ret.data.data;
			console.log(ret.data.data);
			let tempTableData = Object.keys(
				_.omit(profile, [
					// "adminId",
					// // "password",
					"passwordResetRequired",
					// "createdAt",
					// "updatedAt",
					// "name",
					// "note",
					// "team",
					"password",
					"line_state",
					"line_user_id",
					"clinic_name",
					"line_user_name",
					"clinic_id",
				])
			).map((key) => {
				const isDate = ["createdAt", "updatedAt", "birthdate"].includes(key);
				return {
					key: fieldNameMapper[key] ?? key,
					value: isDate ? formatDate(profile[key]) : profile[key],
				};
			});
			let tempUserId = profile.adminId;
			console.log(tempUserId);
			console.log(tempTableData);
			setUserId(tempUserId);
			// const isSocial = tempUserId.startsWith("@");
			// if (isSocial) {
			// tempTableData = tempTableData.filter((elm) => elm.key !== "사용자ID");
			// }
			// // doctor
			setProfileTableData(tempTableData);
		} catch (e) {}
	};

	const onPasswordResetRequested = async () => {
		navigate("/profile/reset-password");
	};

	const onLogoutRequested = async () => {
		let serverDomain = ADMIN_SERVER_DOMAIN || "";
		serverDomain = serverDomain.replace(/\/admin\/?$/, "");
		const logoutUrl = `${serverDomain}/auth/logout/admin`;
		
		// 프로덕션 기본: 서버가 쿠키에서 토큰을 읽으므로 Authorization 헤더 불필요
		// 로컬 환경 예외: 개발 편의성을 위해 Authorization 헤더 설정
		const isLocal = isLocalEnvironment();
		
		const headers: Record<string, string> = {};
		if (isLocal) {
			// 로컬 환경: Authorization 헤더 설정
			const accessToken = getAccessToken();
			if (accessToken) {
				headers.Authorization = accessToken.startsWith("Bearer ") ? accessToken : `Bearer ${accessToken}`;
			}
		}
		// 프로덕션: 쿠키가 브라우저에 의해 자동 전송되고, 서버가 쿠키에서 토큰을 읽음
		
		await axios.post(logoutUrl, {}, {
			withCredentials: true,
			headers,
		});
		
		logout();
		toast.success("로그아웃 되었습니다.");
		navigate("/login");
	};

	return (
		<Card>
			<div className="p-3">
				<PageTitle>{"내 계정"}</PageTitle>
				<SimpleTable data={profileTableData} columns={columnInfos}></SimpleTable>
				<div className="flex justify-end space-x-2">
					{/* {!userId?.startsWith("@") && ( */}
					<div>
						<Button onButtonClicked={onPasswordResetRequested}>{"비밀번호 변경"}</Button>
					</div>
					{/* )} */}
					<div>
						<Button onButtonClicked={onLogoutRequested}>{"로그아웃"}</Button>
					</div>
				</div>
			</div>
		</Card>
	);
};

export default ProfilePage;
