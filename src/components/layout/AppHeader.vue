<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "../../stores/auth";

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const mobileMenuOpen = ref(false);

const greeting = computed(() => {
	const hour = new Date().getHours();
	if (hour < 12) return "Good morning!";
	if (hour < 18) return "Good afternoon!";
	return "Good evening!";
});

const navItems = [
	{ name: "Tasks", route: "tasks" },
	{ name: "Archive", route: "archive" },
	{ name: "Today", route: "today" },
	{ name: "Calendar", route: "calendar" },
];

function isActive(routeName: string) {
	return route.name === routeName;
}
</script>

<template>
  <header
    class="px-6 py-3 flex items-center justify-between"
    style="background-color: #8aaa95"
  >
    <h2 class="text-xl font-bold" style="color: #3d5a47">{{ greeting }}</h2>

    <!-- Desktop nav -->
    <nav class="hidden md:flex items-center gap-2">
      <RouterLink
        v-for="item in navItems"
        :key="item.route"
        :to="{ name: item.route }"
        class="px-5 py-2 rounded-full text-sm font-semibold transition-colors"
        :style="{
          backgroundColor: isActive(item.route) ? '#3d5a47' : '#e8c445',
          color: isActive(item.route) ? '#ffffff' : '#3d5a47',
        }"
      >
        {{ item.name }}
      </RouterLink>

      <!-- Avatar -->
      <RouterLink :to="{ name: 'profile' }" class="ml-2">
        <div
          class="w-10 h-10 rounded-full overflow-hidden border-2"
          style="border-color: #3d5a47; background-color: #c8ddd0"
        >
          <img
            v-if="authStore.user?.avatarUrl"
            :src="`/avatars/${authStore.user.avatarUrl}.png`"
            class="w-full h-full object-cover"
          />
          <div
            v-else
            class="w-full h-full flex items-center justify-center text-sm font-bold"
            style="color: #3d5a47"
          >
            {{ authStore.user?.name?.charAt(0).toUpperCase() }}
          </div>
        </div>
      </RouterLink>
    </nav>

    <!-- Mobile nav -->
    <div class="flex md:hidden items-center gap-3">
      <RouterLink :to="{ name: 'profile' }">
        <div
          class="w-10 h-10 rounded-full overflow-hidden border-2"
          style="border-color: #3d5a47; background-color: #c8ddd0"
        >
          <img
            v-if="authStore.user?.avatarUrl"
            :src="`/avatars/${authStore.user.avatarUrl}.png`"
            class="w-full h-full object-cover"
          />
          <div
            v-else
            class="w-full h-full flex items-center justify-center text-sm font-bold"
            style="color: #3d5a47"
          >
            {{ authStore.user?.name?.charAt(0).toUpperCase() }}
          </div>
        </div>
      </RouterLink>

      <button
        @click="mobileMenuOpen = !mobileMenuOpen"
        class="flex flex-col gap-1 p-1"
      >
        <span class="block w-6 h-0.5" style="background-color: #3d5a47"></span>
        <span class="block w-6 h-0.5" style="background-color: #3d5a47"></span>
        <span class="block w-4 h-0.5" style="background-color: #3d5a47"></span>
      </button>
    </div>

    <!-- Mobile dropdown menu -->
    <div
      v-if="mobileMenuOpen"
      class="absolute top-16 right-4 z-50 rounded-2xl shadow-lg p-4 flex flex-col gap-2"
      style="background-color: #8aaa95"
    >
      <RouterLink
        v-for="item in navItems"
        :key="item.route"
        :to="{ name: item.route }"
        class="px-5 py-2 rounded-full text-sm font-semibold text-center"
        :style="{
          backgroundColor: isActive(item.route) ? '#3d5a47' : '#e8c445',
          color: isActive(item.route) ? '#ffffff' : '#3d5a47',
        }"
        @click="mobileMenuOpen = false"
      >
        {{ item.name }}
      </RouterLink>
    </div>
  </header>
</template>
