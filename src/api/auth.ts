import type { User } from "../types";
import { api } from "./client";

interface AuthResponse {
	token: string;
	user: User;
}

export const authApi = {
	register: (data: { email: string; name: string; password: string }) =>
		api.post<AuthResponse>("/auth/register", data),

	login: (data: { email: string; password: string }) =>
		api.post<AuthResponse>("/auth/login", data),
};
