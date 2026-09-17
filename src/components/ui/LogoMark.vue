<template>
  <svg :width="size" :height="size" viewBox="0 0 64 64" aria-hidden="true" class="logo-mark">
    <rect width="64" height="64" rx="15" class="logo-bg" />
    <rect x="22" y="15" width="24" height="30" rx="5" class="logo-fg" opacity=".38" />
    <rect x="17" y="20" width="24" height="30" rx="5" class="logo-fg" />
    <rect x="22.5" y="28" width="13" height="2.6" rx="1.3" class="logo-bg" />
    <rect x="22.5" y="34" width="9" height="2.6" rx="1.3" class="logo-bg" opacity=".45" />
  </svg>
</template>

<script setup>
defineProps({ size: { type: Number, default: 28 } })
</script>

<style scoped>
.logo-bg { fill: var(--text); }
.logo-fg { fill: var(--bg); }
</style>
