<script setup lang="ts"></script>

<template>
  <div class="flex flex-col items-center justify-center py-20 gap-4">
    <div
      class="w-14 h-14 animate-spin"
      style="
        background-color: #6a9a7e;
        clip-path: polygon(
          50% 0%, 61% 15%, 79% 9%, 79% 27%,
          96% 35%, 85% 50%, 96% 65%, 79% 73%,
          79% 91%, 61% 85%, 50% 100%, 39% 85%,
          21% 91%, 21% 73%, 4% 65%, 15% 50%,
          4% 35%, 21% 27%, 21% 9%, 39% 15%
        );
      "
    ></div>
    <p class="text-lg font-bold" style="color: #4a5a52">Loading...</p>
  </div>
</template>