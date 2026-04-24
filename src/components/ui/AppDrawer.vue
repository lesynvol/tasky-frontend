<script setup lang="ts">
import { ref, watch } from "vue";

const props = defineProps<{
	open: boolean;
	title: string;
}>();

const emit = defineEmits<{
	close: [];
}>();

const drawerWidth = ref(400);
const isResizing = ref(false);
const minWidth = 320;
const maxWidth = 800;

function startResize(e: MouseEvent) {
	isResizing.value = true;
	const startX = e.clientX;
	const startWidth = drawerWidth.value;

	function onMouseMove(e: MouseEvent) {
		const delta = startX - e.clientX;
		const newWidth = Math.min(Math.max(startWidth + delta, minWidth), maxWidth);
		drawerWidth.value = newWidth;
	}

	function onMouseUp() {
		isResizing.value = false;
		document.removeEventListener("mousemove", onMouseMove);
		document.removeEventListener("mouseup", onMouseUp);
	}

	document.addEventListener("mousemove", onMouseMove);
	document.addEventListener("mouseup", onMouseUp);
}

watch(
	() => props.open,
	(val) => {
		document.body.style.overflow = val ? "hidden" : "";
	},
);
</script>

<template>
  <Teleport to="body">
    <!-- Overlay -->
    <Transition name="fade">
      <div
        v-if="open"
        class="fixed inset-0 z-40 md:block"
        style="background-color: rgba(0, 0, 0, 0.1)"
        @click="emit('close')"
      ></div>
    </Transition>

    <!-- Drawer -->
    <Transition name="slide">
      <div
        v-if="open"
        class="fixed z-50 bg-white flex flex-col"
        :class="['inset-0 md:inset-auto md:right-0 md:top-0 md:bottom-0']"
        :style="{
          width: `${drawerWidth}px`,
          boxShadow: '-4px 0 24px rgba(0,0,0,0.1)',
        }"
        @click.stop
      >
        <!-- Resize handle -->
        <div
          class="absolute left-0 top-0 bottom-0 w-1 hidden md:block"
          style="cursor: col-resize; background-color: transparent"
          @mousedown="startResize"
          @mouseenter="
            ($el as HTMLElement)?.style &&
            (($el as HTMLElement).style.backgroundColor = '#c8ddd0')
          "
          @mouseleave="
            ($el as HTMLElement)?.style &&
            (($el as HTMLElement).style.backgroundColor = 'transparent')
          "
        ></div>

        <!-- Header -->
        <div
          class="flex items-center justify-between px-6 py-4 shrink-0"
          style="border-bottom: 2px solid #e8f0eb"
        >
          <h2 class="text-xl font-bold" style="color: #3d5a47">{{ title }}</h2>
          <button
            class="w-8 h-8 rounded-full grid place-items-center cursor-pointer transition-all hover:brightness-95"
            style="background-color: #f5f7f5; color: #3d5a47"
            @click="emit('close')"
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path
                d="M1 1L9 9M9 1L1 9"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
              />
            </svg>
          </button>
        </div>

        <!-- Content -->
        <div class="flex-1 overflow-y-auto px-6 py-4">
          <slot />
        </div>

        <!-- Footer -->
        <div class="px-6 py-4 shrink-0" style="border-top: 2px solid #e8f0eb">
          <slot name="footer" />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-enter-active,
.slide-leave-active {
  transition: transform 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  transform: translateX(100%);
}

@media (max-width: 768px) {
  .slide-enter-from,
  .slide-leave-to {
    transform: translateY(100%);
  }
}
</style>
