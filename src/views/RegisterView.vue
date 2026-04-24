<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import AppButton from "../components/ui/AppButton.vue";
import AppInput from "../components/ui/AppInput.vue";
import AuthCard from "../components/ui/AuthCard.vue";
import AuthShapes from "../components/ui/AuthShapes.vue";
import { useAuthStore } from "../stores/auth";

const router = useRouter();
const authStore = useAuthStore();

const name = ref("");
const email = ref("");
const password = ref("");
const error = ref("");
const loading = ref(false);

const greeting = computed(() => {
	const hour = new Date().getHours();
	if (hour < 12) return "Good morning!";
	if (hour < 18) return "Good afternoon!";
	return "Good evening!";
});

async function handleRegister() {
	error.value = "";
	loading.value = true;
	try {
		await authStore.register(email.value, name.value, password.value);
		router.push({ name: "tasks" });
	} catch (e) {
		error.value = e instanceof Error ? e.message : "Помилка реєстрації";
	} finally {
		loading.value = false;
	}
}
</script>

<template>
  <div class="min-h-screen flex flex-col" style="background-color: #f5f7f5">
    <!-- Header -->
    <div class="px-6 py-4" style="background-color: #8aaa95">
      <h2 class="text-xl font-bold" style="color: #3d5a47">{{ greeting }}</h2>
    </div>

    <!-- Body -->
    <div class="relative flex-1">
      <AuthShapes />

      <div
        class="relative flex flex-col items-center justify-center min-h-full px-6 py-16"
      >
        <h1 class="text-3xl font-bold mb-8" style="color: #4a5a52">Welcome!</h1>

        <div
          v-if="error"
          class="w-full max-w-sm text-sm rounded-xl p-3 mb-4"
          style="background-color: #fef2f2; color: #dc2626"
        >
          {{ error }}
        </div>

        <AuthCard>
          <AppInput v-model="email" type="email" placeholder="Email" />
          <AppInput v-model="name" type="text" placeholder="Username" />
          <AppInput
            v-model="password"
            type="password"
            placeholder="Password"
            @keydown.enter="handleRegister"
          />
        </AuthCard>

        <AppButton class="mt-6" :loading="loading" @click="handleRegister">
          {{ loading ? "Creating..." : "Log In" }}
        </AppButton>

        <p class="mt-4 text-sm" style="color: #4a5a52">
          Have an account?
          <RouterLink
            to="/login"
            class="underline font-medium"
            style="color: #4a5a52"
          >
            Sign In
          </RouterLink>
        </p>
      </div>
    </div>
  </div>
</template>
