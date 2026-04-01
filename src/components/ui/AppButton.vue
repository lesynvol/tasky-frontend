<script setup lang="ts">
defineProps<{
	loading?: boolean;
	disabled?: boolean;
	variant?: "primary" | "accent";
}>();
</script>

<template>
  <button
    :disabled="disabled || loading"
    class="px-10 py-2.5 rounded-full text-sm font-semibold transition-opacity disabled:opacity-50"
    :style="{
      backgroundColor: variant === 'accent' ? '#e8c445' : '#6a9a7e',
      color: '#ffffff',
    }"
  >
    <slot />
  </button>
</template>