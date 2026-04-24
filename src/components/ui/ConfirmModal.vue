<script setup lang="ts">
defineProps<{
	open: boolean;
	message?: string;
}>();

const emit = defineEmits<{
	confirm: [];
	cancel: [];
}>();
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-center justify-center"
        style="background-color: rgba(0, 0, 0, 0.3)"
        @click.self="emit('cancel')"
      >
        <Transition name="pop">
          <div
            v-if="open"
            class="rounded-2xl px-10 py-8 flex flex-col items-center gap-6 w-80"
            style="background-color: #e8c445"
          >
            <p class="text-xl font-bold text-center" style="color: #3d5a47">
              {{ message ?? "Are you sure?" }}
            </p>

            <div class="flex gap-4">
              <button
                class="px-8 py-2.5 rounded-full text-sm font-semibold cursor-pointer transition-all hover:brightness-95"
                style="background-color: #8aaa95; color: #3d5a47"
                @click="emit('cancel')"
              >
                No
              </button>
              <button
                class="px-8 py-2.5 rounded-full text-sm font-semibold cursor-pointer transition-all hover:brightness-95"
                style="background-color: #3d5a47; color: white"
                @click="emit('confirm')"
              >
                Yes
              </button>
            </div>
          </div>
        </Transition>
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

.pop-enter-active,
.pop-leave-active {
  transition:
    transform 0.2s ease,
    opacity 0.2s ease;
}
.pop-enter-from,
.pop-leave-to {
  transform: scale(0.9);
  opacity: 0;
}
</style>
