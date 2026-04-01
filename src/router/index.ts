import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "../stores/auth";

const router = createRouter({
	history: createWebHistory(import.meta.env.BASE_URL),
	routes: [
		{
			path: "/login",
			name: "login",
			component: () => import("../views/LoginView.vue"),
		},
		{
			path: "/register",
			name: "register",
			component: () => import("../views/RegisterView.vue"),
		},
		{
			path: "/",
			name: "tasks",
			component: () => import("../views/TasksView.vue"),
			meta: { requiresAuth: true },
		},
		{
			path: "/archive",
			name: "archive",
			component: () => import("../views/ArchiveView.vue"),
			meta: { requiresAuth: true },
		},
		{
			path: "/today",
			name: "today",
			component: () => import("../views/TodayView.vue"),
			meta: { requiresAuth: true },
		},
		{
			path: "/calendar",
			name: "calendar",
			component: () => import("../views/CalendarView.vue"),
			meta: { requiresAuth: true },
		},
		{
			path: "/profile",
			name: "profile",
			component: () => import("../views/ProfileView.vue"),
			meta: { requiresAuth: true },
		},
		{
			path: "/tasks/:id",
			name: "task-detail",
			component: () => import("../views/TaskDetailView.vue"),
			meta: { requiresAuth: true },
		},
	],
});

router.beforeEach((to, _from) => {
	const authStore = useAuthStore();

	if (to.meta.requiresAuth && !authStore.isAuthenticated) {
		return { name: "login" };
	}

	if (
		(to.name === "login" || to.name === "register") &&
		authStore.isAuthenticated
	) {
		return { name: "tasks" };
	}

	return true;
});

export default router;
