<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useActiveFilter } from "../../composables/useActiveFilter";

const props = defineProps<{
	modelValue: number;
	filterId: string;
}>();

const emit = defineEmits<{
	"update:modelValue": [value: number];
	change: [];
}>();

const { open, close, isOpen } = useActiveFilter();
const localValue = ref(props.modelValue);

watch(
	() => props.modelValue,
	(val) => {
		localValue.value = val;
	},
);

function apply(e: Event) {
	const val = Number((e.target as HTMLInputElement).value);
	localValue.value = val;
	emit("update:modelValue", val);
	emit("change");
}

function toggle() {
	if (isOpen(props.filterId)) {
		close();
	} else {
		open(props.filterId);
	}
}

function clear() {
	localValue.value = 0;
	emit("update:modelValue", 0);
	emit("change");
	close();
}

const isActive = computed(() => props.modelValue > 0);
</script>

<template>
  <div class="relative" v-click-outside="close" @click.stop>
    <button
      class="px-4 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer hover:brightness-95 active:scale-95 flex items-center gap-2"
      :style="{
        backgroundColor: isActive ? '#4a5a52' : '#e8c445',
        color: isActive ? '#ffffff' : '#3d5a47',
        outline: isOpen(filterId) ? '2px solid #3d5a47' : 'none',
      }"
      @click.stop="toggle"
    >
      Progress{{ isActive ? ` ≥ ${localValue}%` : "" }}

      <button
        v-if="isActive"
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
      class="absolute top-10 left-0 z-50 rounded-2xl shadow-lg p-4 min-w-52"
      style="background-color: #ffffff; border: 1px solid #e8c445"
    >
      <p class="text-sm font-semibold mb-3" style="color: #3d5a47">
        Min progress: {{ localValue }}%
      </p>
      <input
        type="range"
        min="0"
        max="100"
        step="5"
        :value="localValue"
        class="w-full accent-[#6a9a7e]"
        style="cursor: grab"
        @input="apply"
      />
      <div class="flex justify-between text-xs mt-1" style="color: #9ca3af">
        <span>0%</span>
        <span>100%</span>
      </div>
    </div>
  </div>
</template>
