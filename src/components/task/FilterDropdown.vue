<script setup lang="ts">
import { useActiveFilter } from "../../composables/useActiveFilter";

const props = defineProps<{
	label: string;
	filterId: string;
	options: { value: string; label: string }[];
	modelValue: string[];
}>();

const emit = defineEmits<{
	"update:modelValue": [value: string[]];
}>();

const { open, close, isOpen } = useActiveFilter();

function toggle(value: string) {
	const current = [...props.modelValue];
	const index = current.indexOf(value);
	if (index === -1) {
		current.push(value);
	} else {
		current.splice(index, 1);
	}
	emit("update:modelValue", current);
}

function toggleDropdown() {
	if (isOpen(props.filterId)) {
		close();
	} else {
		open(props.filterId);
	}
}

function clear() {
	emit("update:modelValue", []);
	close();
}

function isSelected(value: string) {
	return props.modelValue.includes(value);
}
</script>

<template>
  <div class="relative" v-click-outside="close" @click.stop>
    <button
      class="px-4 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer flex items-center gap-2"
      :style="{
        backgroundColor: modelValue.length ? '#4a5a52' : '#e8c445',
        color: modelValue.length ? '#ffffff' : '#3d5a47',
        outline: isOpen(filterId) ? '2px solid #3d5a47' : 'none',
      }"
      @click.stop="toggleDropdown"
    >
      <!-- Завжди показуємо назву -->
      <span>{{ label }}</span>

      <!-- Лічильник вибраних -->
      <span
        v-if="modelValue.length"
        class="px-1.5 py-0.5 rounded-full text-xs font-bold"
        style="background-color: rgba(255,255,255,0.25)"
      >
        {{ modelValue.length }}
      </span>

      <!-- Хрестик -->
      <span
        v-if="modelValue.length"
        class="shrink-0 w-4 h-4 rounded-full flex items-center justify-center cursor-pointer transition-all hover:bg-white/40"
        style="background-color: rgba(255,255,255,0.2); font-size: 12px; line-height: 1"
        @click.stop="clear"
      >
        ×
      </span>
    </button>

    <div
      v-if="isOpen(filterId)"
      class="absolute top-10 left-0 z-50 rounded-2xl shadow-lg p-2 flex flex-col gap-1 min-w-40"
      style="background-color: #ffffff; border: 1px solid #e8c445"
    >
      <p
        v-if="!options.length"
        class="px-4 py-2 text-sm"
        style="color: #9ca3af"
      >
        No options yet
      </p>
      <button
        v-for="option in options"
        :key="option.value"
        class="px-4 py-2 rounded-xl text-sm text-left cursor-pointer transition-all flex items-center gap-2 hover:brightness-95"
        :style="{
          backgroundColor: isSelected(option.value) ? '#4a5a52' : '#f5f7f5',
          color: isSelected(option.value) ? '#ffffff' : '#3d5a47',
        }"
        @click.stop="toggle(option.value)"
      >
        <!-- Чекбокс -->
        <span
          class="w-3.5 h-3.5 rounded shrink-0 flex items-center justify-center"
          :style="{
            backgroundColor: isSelected(option.value) ? '#6a9a7e' : 'transparent',
            border: isSelected(option.value) ? 'none' : '1.5px solid #9ca3af',
          }"
        >
          <span v-if="isSelected(option.value)" style="font-size: 9px; color: white">✓</span>
        </span>
        {{ option.label }}
      </button>
    </div>
  </div>
</template>