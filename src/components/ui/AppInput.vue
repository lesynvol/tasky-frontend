<script setup lang="ts">
defineProps<{
	modelValue: string;
	placeholder?: string;
	type?: string;
}>();

defineEmits<{
	"update:modelValue": [value: string];
}>();
</script>

<template>
  <input
    :value="modelValue"
    :type="type ?? 'text'"
    :placeholder="placeholder"
    class="w-full rounded-full px-5 py-3 text-sm outline-none"
    style="background-color: #ffffff; color: #4a5a52"
    @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
  />
</template>