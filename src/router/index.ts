import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "@/stores/auth";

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
			path: "/tasks",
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
			path: "/task/:id",
			name: "task-detail",
			component: () => import("../views/TaskDetailView.vue"),
			meta: { requiresAuth: true },
		},
	],
});

router.beforeEach((to, _from, next) => {
	const authStore = useAuthStore();

	if (to.meta.requiresAuth && !authStore.isAuthenticated) {
		next({ name: "login" });
	} else if (
		(to.name === "login" || to.name === "register") &&
		authStore.isAuthenticated
	) {
		next({ name: "tasks" });
	} else {
		next();
	}
});

export default router;
