<template>
  <div class="app-root" :style="{ '--glow-rgb': activeTheme.glowRgb }">
    <InteractiveBacklight />
    <ShootingStars />
    <NavBar />
    <NuxtPage />
    <Footer />
    <TextBacklight />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useBacklight } from '~/composables/useBacklight';
import { useCardGlow } from '~/composables/useCardGlow';
import { useLanguage } from '~/composables/useLanguage';

const { activeTheme } = useBacklight();
const { initLanguage } = useLanguage();
useCardGlow();

// Pages are prerendered in English: switch to the saved or browser language once hydrated
onMounted(initLanguage);
</script>

<style scoped>
.app-root {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
</style>
