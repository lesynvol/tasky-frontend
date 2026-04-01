import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { authApi } from "@/api/auth";
import type { User } from "../types";

export const useAuthStore = defineStore("auth", () => {
	const user = ref<User | null>(null);
	const token = ref<string | null>(localStorage.getItem("token"));

	const isAuthenticated = computed(() => !!token.value);

	async function register(email: string, name: string, password: string) {
		const data = await authApi.register({ email, name, password });
		token.value = data.token;
		user.value = data.user;
		localStorage.setItem("token", data.token);
	}

	async function login(email: string, password: string) {
		const data = await authApi.login({ email, password });
		token.value = data.token;
		user.value = data.user;
		localStorage.setItem("token", data.token);
	}

	function logout() {
		token.value = null;
		user.value = null;
		localStorage.removeItem("token");
	}

	return { user, token, isAuthenticated, register, login, logout };
});
