import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { authApi } from "../api/auth";
import type { User } from "../types";

export const useAuthStore = defineStore("auth", () => {
	const token = ref<string | null>(localStorage.getItem("token"));

	const storedUser = localStorage.getItem("user");
	const user = ref<User | null>(storedUser ? JSON.parse(storedUser) : null);

	const isAuthenticated = computed(() => !!token.value);

	async function register(email: string, name: string, password: string) {
		const data = await authApi.register({ email, name, password });
		token.value = data.token;
		user.value = data.user;
		localStorage.setItem("token", data.token);
		localStorage.setItem("user", JSON.stringify(data.user));
	}

	async function login(email: string, password: string) {
		const data = await authApi.login({ email, password });
		token.value = data.token;
		user.value = data.user;
		localStorage.setItem("token", data.token);
		localStorage.setItem("user", JSON.stringify(data.user));
	}

	function logout() {
		token.value = null;
		user.value = null;
		localStorage.removeItem("token");
		localStorage.removeItem("user");
	}

	return { user, token, isAuthenticated, register, login, logout };
});
