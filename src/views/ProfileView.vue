<script setup lang="ts">
import { onMounted, ref } from "vue";
import { api } from "../api/client";
import AppLayout from "../components/layout/AppLayout.vue";
import AuthShapes from "../components/ui/AuthShapes.vue";
import { useAuthStore } from "../stores/auth";

const authStore = useAuthStore();

const name = ref("");
const email = ref("");
const password = ref("");
const confirmPassword = ref("");
const selectedAvatar = ref("");
const loading = ref(false);
const error = ref("");
const success = ref(false);

const avatars = [
	{ id: "bee", src: "../../public/avatars/bee.png" },
	{ id: "giraffe", src: "/avatars/giraffe.png" },
	{ id: "gorilla", src: "/avatars/gorilla.png" },
	{ id: "hamster", src: "/avatars/hamster.png" },
	{ id: "hippo", src: "/avatars/hippo.png" },
	{ id: "lion", src: "/avatars/lion.png" },
	{ id: "octopus", src: "/avatars/octopus.png" },
	{ id: "puffin", src: "/avatars/puffin.png" },
	{ id: "salamander", src: "/avatars/salamander.png" },
	{ id: "seal", src: "/avatars/seal.png" },
	{ id: "whale", src: "/avatars/whale.png" },
];

onMounted(() => {
	if (authStore.user) {
		name.value = authStore.user.name;
		email.value = authStore.user.email;
		selectedAvatar.value = authStore.user.avatarUrl ?? "";
	}
});

async function save() {
	if (password.value && password.value !== confirmPassword.value) {
		error.value = "Passwords do not match";
		return;
	}

	loading.value = true;
	error.value = "";
	success.value = false;

	try {
		const data: Record<string, string> = {
			name: name.value,
			email: email.value,
		};

		if (selectedAvatar.value) data.avatarUrl = selectedAvatar.value;
		if (password.value) data.password = password.value;

		const updated = await api.patch<{
			id: string;
			name: string;
			email: string;
			avatarUrl?: string;
		}>("/user/me", data);

		authStore.user = {
			...authStore.user!,
			name: updated.name,
			email: updated.email,
			avatarUrl: updated.avatarUrl,
		};
		localStorage.setItem("user", JSON.stringify(authStore.user));

		password.value = "";
		confirmPassword.value = "";
		success.value = true;
	} catch (e) {
		error.value = e instanceof Error ? e.message : "Error saving profile";
	} finally {
		loading.value = false;
	}
}
</script>

<template>
  <AppLayout>
    <div
      class="relative min-h-full flex items-center justify-center py-12 px-4"
    >
      <AuthShapes />

      <div
        class="relative z-10 flex flex-col items-center gap-6 w-full max-w-md"
      >
        <h1 class="text-2xl font-bold" style="color: #3d5a47">Your profile</h1>

        <!-- Avatar picker -->
        <div class="flex flex-wrap gap-3 justify-center">
          <button
            v-for="avatar in avatars"
            :key="avatar.id"
            class="w-14 h-14 rounded-full overflow-hidden cursor-pointer transition-all hover:scale-110"
            :style="{
              outline:
                selectedAvatar === avatar.id ? '3px solid #3d5a47' : 'none',
              outlineOffset: '2px',
            }"
            @click="selectedAvatar = avatar.id"
          >
            <img
              :src="avatar.src"
              :alt="avatar.id"
              class="w-full h-full object-cover"
            />
          </button>
        </div>

        <!-- Error -->
        <div
          v-if="error"
          class="w-full text-sm rounded-xl p-3"
          style="background-color: #fef2f2; color: #dc2626"
        >
          {{ error }}
        </div>

        <!-- Success -->
        <div
          v-if="success"
          class="w-full text-sm rounded-xl p-3"
          style="background-color: #e8f0eb; color: #6a9a7e"
        >
          Profile saved successfully!
        </div>

        <!-- Form -->
        <div class="flex flex-col gap-3 w-full">
          <input
            v-model="name"
            type="text"
            placeholder="User name"
            class="w-full px-5 py-3 rounded-full text-sm outline-none"
            style="border: 1.5px solid #c8ddd0; color: #3d5a47"
          />
          <input
            v-model="email"
            type="email"
            placeholder="Email"
            class="w-full px-5 py-3 rounded-full text-sm outline-none"
            style="border: 1.5px solid #c8ddd0; color: #3d5a47"
          />
          <input
            v-model="password"
            type="password"
            placeholder="Password"
            class="w-full px-5 py-3 rounded-full text-sm outline-none"
            style="border: 1.5px solid #c8ddd0; color: #3d5a47"
          />
          <input
            v-model="confirmPassword"
            type="password"
            placeholder="Confirm password"
            class="w-full px-5 py-3 rounded-full text-sm outline-none"
            style="border: 1.5px solid #c8ddd0; color: #3d5a47"
          />
        </div>

        <!-- Save button -->
        <button
          class="px-10 py-2.5 rounded-full text-sm font-semibold cursor-pointer transition-all hover:brightness-95 disabled:opacity-50"
          style="background-color: #3d5a47; color: white"
          :disabled="loading"
          @click="save"
        >
          {{ loading ? "Saving..." : "Save" }}
        </button>
      </div>
    </div>
  </AppLayout>
</template>
