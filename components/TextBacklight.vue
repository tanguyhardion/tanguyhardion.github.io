<template>
  <template v-if="activeTheme.textGlow">
    <div class="text-glow tint" :style="glowStyle(activeTheme.textGlow.tint)" aria-hidden="true"></div>
    <div class="text-glow boost" :style="glowStyle(activeTheme.textGlow.boost)" aria-hidden="true"></div>
  </template>
</template>

<script setup lang="ts">
import { useBacklight } from '~/composables/useBacklight';

// Two circles above the page follow the cursor. Their blend modes leave black alone and only
// recolor bright pixels, so the text takes the page color as the backlight passes behind it.
const { activeTheme, mousePosition } = useBacklight();

const glowStyle = (rgb: string) => ({
  transform: `translate3d(${mousePosition.value.x - 260}px, ${mousePosition.value.y - 260}px, 0)`,
  background: `radial-gradient(circle, rgb(${rgb}) 0%, rgba(${rgb}, 0.8) 35%, rgba(${rgb}, 0) 70%)`
});
</script>

<style lang="scss" scoped>
.text-glow {
  position: fixed;
  top: 0;
  left: 0;
  width: 520px;
  height: 520px;
  border-radius: 50%;
  pointer-events: none;
  // Above the content and footer (10), below .above-text-backlight (12), the menu (80) and header (100)
  z-index: 11;
  // Same easing as the mouse glow in InteractiveBacklight.vue, so both move together
  transition: transform 0.08s ease-out;
  will-change: transform;

  &.tint {
    mix-blend-mode: multiply;
  }

  &.boost {
    mix-blend-mode: color-dodge;
  }
}

// Desktop only, and off for visitors who ask for more contrast
@media (hover: none), (pointer: coarse), (prefers-contrast: more), (forced-colors: active) {
  .text-glow {
    display: none;
  }
}
</style>
