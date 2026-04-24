<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "../../stores/auth";

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const mobileMenuOpen = ref(false);
const profileMenuOpen = ref(false);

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

function logout() {
	authStore.logout();
	router.push({ name: "login" });
}
</script>

<template>
  <header
    class="px-6 py-3 flex items-center justify-between relative"
    style="background-color: #8aaa95"
  >
    <h2 class="text-xl font-bold" style="color: #3d5a47">{{ greeting }}</h2>

    <!-- Desktop nav -->
    <nav class="hidden md:flex items-center gap-2">
      <RouterLink
        v-for="item in navItems"
        :key="item.route"
        :to="{ name: item.route }"
        class="px-5 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer"
        :style="{
          backgroundColor: isActive(item.route) ? '#3d5a47' : '#e8c445',
          color: isActive(item.route) ? '#ffffff' : '#3d5a47',
        }"
      >
        {{ item.name }}
      </RouterLink>

      <!-- Avatar з dropdown -->
      <div
        class="relative ml-2"
        v-click-outside="() => (profileMenuOpen = false)"
        @click.stop
      >
        <button
          class="w-10 h-10 rounded-full overflow-hidden border-2 cursor-pointer hover:brightness-95 transition-all"
          style="border-color: #3d5a47; background-color: #c8ddd0"
          @click.stop="profileMenuOpen = !profileMenuOpen"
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
        </button>

        <!-- Dropdown меню -->
        <div
          v-if="profileMenuOpen"
          class="absolute right-0 top-12 z-50 rounded-2xl shadow-lg overflow-hidden"
          style="
            background-color: #ffffff;
            border: 1px solid #e8f0eb;
            min-width: 160px;
          "
        >
          <RouterLink
            :to="{ name: 'profile' }"
            class="flex items-center gap-2 px-4 py-3 text-sm cursor-pointer hover:brightness-95 transition-all"
            style="color: #3d5a47; background-color: #f5f7f5"
            @click="profileMenuOpen = false"
          >
            Profile
          </RouterLink>
          <button
            class="w-full flex items-center gap-2 px-4 py-3 text-sm cursor-pointer hover:brightness-95 transition-all text-left"
            style="color: #e74c3c; background-color: #f5f7f5"
            @click="logout"
          >
            Log out
          </button>
        </div>
      </div>
    </nav>

    <!-- Mobile nav -->
    <div class="flex md:hidden items-center gap-3">
      <!-- Mobile avatar -->
      <button
        class="w-10 h-10 rounded-full overflow-hidden border-2 cursor-pointer"
        style="border-color: #3d5a47; background-color: #c8ddd0"
        @click="router.push({ name: 'profile' })"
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
      </button>

      <!-- Burger button -->
      <button
        class="flex flex-col gap-1 p-1 cursor-pointer"
        @click="mobileMenuOpen = !mobileMenuOpen"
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
        class="px-5 py-2 rounded-full text-sm font-semibold text-center cursor-pointer"
        :style="{
          backgroundColor: isActive(item.route) ? '#3d5a47' : '#e8c445',
          color: isActive(item.route) ? '#ffffff' : '#3d5a47',
        }"
        @click="mobileMenuOpen = false"
      >
        {{ item.name }}
      </RouterLink>

      <button
        class="px-5 py-2 rounded-full text-sm font-semibold text-center cursor-pointer hover:brightness-95 transition-all"
        style="background-color: #e74c3c; color: #ffffff"
        @click="
          () => {
            logout();
            mobileMenuOpen = false;
          }
        "
      >
        Log out
      </button>
    </div>
  </header>
</template>
