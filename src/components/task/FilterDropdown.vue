<script setup lang="ts">
import { useActiveFilter } from "../../composables/useActiveFilter";

const props = defineProps<{
	label: string;
	filterId: string;
	options: { value: string; label: string }[];
	modelValue: string;
}>();

const emit = defineEmits<{
	"update:modelValue": [value: string];
}>();

const { open, close, isOpen } = useActiveFilter();

function select(value: string) {
	emit("update:modelValue", value === props.modelValue ? "" : value);
	close();
}

function toggle() {
	if (isOpen(props.filterId)) {
		close();
	} else {
		open(props.filterId);
	}
}

function clear() {
	emit("update:modelValue", "");
	close();
}
</script>

<template>
  <div class="relative" v-click-outside="close" @click.stop>
    <button
      class="px-4 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer hover:brightness-95 active:scale-95 flex items-center gap-2"
      :style="{
        backgroundColor: modelValue ? '#4a5a52' : '#e8c445',
        color: modelValue ? '#ffffff' : '#3d5a47',
        outline: isOpen(filterId) ? '2px solid #3d5a47' : 'none',
      }"
      @click.stop="toggle"
    >
      {{
        modelValue ? options.find((o) => o.value === modelValue)?.label : label
      }}

      <!-- Хрестик для очистки -->
      <button
        v-if="modelValue"
        class="w-4 h-4 rounded-full flex items-center justify-center text-xs font-bold cursor-pointer hover:opacity-70 transition-opacity leading-none"
        style="
          background-color: rgba(255, 255, 255, 0.3);
          padding: 0;
          line-height: 1;
        "
        @click.stop="clear"
      >
        ×
      </button>
    </button>

    <div
      v-if="isOpen(filterId)"
      class="absolute top-10 left-0 z-50 rounded-2xl shadow-lg p-2 flex flex-col gap-1 min-w-36"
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
        class="px-4 py-2 rounded-xl text-sm text-left cursor-pointer transition-all hover:brightness-95 active:scale-95"
        :style="{
          backgroundColor: modelValue === option.value ? '#4a5a52' : '#f5f7f5',
          color: modelValue === option.value ? '#ffffff' : '#3d5a47',
        }"
        @click.stop="select(option.value)"
      >
        {{ option.label }}
      </button>
    </div>
  </div>
</template>
