<script setup lang="ts">
import { computed } from "vue";

const greeting = computed(() => {
	const hour = new Date().getHours();
	if (hour < 12) return "Good morning!";
	if (hour < 18) return "Good afternoon!";
	return "Good evening!";
});
</script>

<template>
  <footer class="px-6 py-4" style="background-color: #8aaa95">
    <h2 class="text-xl font-bold" style="color: #3d5a47">{{ greeting }}</h2>
  </footer>
</template>