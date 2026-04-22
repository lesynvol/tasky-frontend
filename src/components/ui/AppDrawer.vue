<script setup lang="ts">
import { watch } from "vue";

const props = defineProps<{
	open: boolean;
	title: string;
}>();

const emit = defineEmits<{
	close: [];
}>();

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
        class="fixed inset-0 z-40"
        style="background-color: rgba(0, 0, 0, 0.4)"
        @click="emit('close')"
      ></div>
    </Transition>

    <!-- Drawer -->
    <Transition name="slide">
      <div
        v-if="open"
        class="fixed z-50 bg-white flex flex-col"
        :class="[
          'inset-0',
          'md:inset-auto md:right-0 md:top-0 md:bottom-0 md:w-2/5 lg:w-1/3',
        ]"
        style="box-shadow: -4px 0 24px rgba(0, 0, 0, 0.1)"
      >
        <!-- Header -->
        <div
          class="flex items-center justify-between px-6 py-4 shrink-0"
          style="border-bottom: 2px solid #e8f0eb"
        >
          <h2 class="text-xl font-bold" style="color: #3d5a47">{{ title }}</h2>
          <button
            class="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-all hover:brightness-95 text-lg"
            style="background-color: #f5f7f5; color: #3d5a47"
            @click="emit('close')"
          >
            ×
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

/* Десктоп — з правого боку */
.slide-enter-from,
.slide-leave-to {
  transform: translateX(100%);
}

/* Мобільний — знизу вгору */
@media (max-width: 768px) {
  .slide-enter-from,
  .slide-leave-to {
    transform: translateY(100%);
  }
}
</style>
