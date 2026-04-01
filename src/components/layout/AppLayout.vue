<script setup lang="ts">
import AuthShapes from "../ui/AuthShapes.vue";
import AppFooter from "./AppFooter.vue";
import AppHeader from "./AppHeader.vue";
</script>

<template>
  <div class="min-h-screen flex flex-col" style="background-color: #f5f7f5">
    <AppHeader />
    <main class="flex-1 relative" @click="$emit('click')">
      <AuthShapes />
      <div class="relative z-10">
        <slot />
      </div>
    </main>
    <AppFooter />
  </div>
</template>
