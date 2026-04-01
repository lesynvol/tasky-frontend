<script setup lang="ts"></script>

<template>
  <div class="absolute inset-0 overflow-hidden pointer-events-none">
    <!-- Кола -->
    <div
      class="absolute rounded-full opacity-30"
      style="background-color: #a8c5b0; width: 200px; height: 200px; bottom: 60px; left: -60px"
    ></div>
    <div
      class="absolute rounded-full opacity-30"
      style="background-color: #a8c5b0; width: 120px; height: 120px; bottom: 20px; right: -30px"
    ></div>
    <div
      class="absolute rounded-full opacity-20"
      style="background-color: #a8c5b0; width: 80px; height: 80px; top: 60px; left: 30px"
    ></div>

    <!-- Трикутники -->
    <div
      class="absolute opacity-20"
      style="
        width: 0; height: 0;
        border-left: 60px solid transparent;
        border-right: 60px solid transparent;
        border-top: 100px solid #a8c5b0;
        top: 40px; right: 60px;
      "
    ></div>
    <div
      class="absolute opacity-20"
      style="
        width: 0; height: 0;
        border-left: 40px solid transparent;
        border-right: 40px solid transparent;
        border-top: 70px solid #a8c5b0;
        top: 120px; left: 40px;
      "
    ></div>
  </div>
</template>