<template>
  <header class="nav-wrap">
    <nav class="nav" :class="{ 'is-scrolled': scrolled }" aria-label="Principal">
      <button class="brand" type="button" aria-label="NexDoc, ir a Encarpetado" @click="$emit('navigate', 'process')">
        <LogoMark :size="28" />
        <span class="brand-text">
          <span class="brand-name">NexDoc</span>
          <span class="brand-sub">Gestión documental</span>
        </span>
      </button>

      <div class="tabs" role="tablist" :style="{ '--index': tabIndex, '--count': TABS.length }">
        <span class="tabs-thumb" aria-hidden="true" />
        <button
          v-for="t in TABS"
          :key="t.value"
          type="button"
          role="tab"
          class="tab"
          :class="{ 'is-active': section === t.value }"
          :aria-selected="section === t.value"
          @click="$emit('navigate', t.value)"
        >
          <component :is="t.icon" :size="17" :weight="section === t.value ? 'fill' : 'regular'" />
          <span class="tab-label">{{ t.label }}</span>
        </button>
      </div>

      <div class="actions">
        <Transition name="job">
          <button
            v-if="jobRunning && section !== 'process'"
            class="job"
            type="button"
            title="Ver el procesamiento en curso"
            @click="$emit('navigate', 'process')"
          >
            <svg class="job-ring" viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="10" cy="10" r="8" class="job-track" />
              <circle cx="10" cy="10" r="8" class="job-fill" :stroke-dasharray="C" :stroke-dashoffset="C * (1 - Math.max(percent, 2) / 100)" />
            </svg>
            <span class="tabular">{{ percent }}%</span>
          </button>
        </Transition>

        <button
          class="status"
          type="button"
          :class="`status--${backend}`"
          :title="backend === 'online' ? 'Servidor conectado' : 'Reintentar conexión'"
          @click="$emit('retry')"
        >
          <span class="status-dot" />
          <span class="status-text">{{ backendLabel }}</span>
        </button>

        <span class="divider" aria-hidden="true" />
        <AppearanceMenu />
      </div>
    </nav>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { PhUploadSimple, PhBookOpenText, PhTreeStructure, PhTag } from '@phosphor-icons/vue'
import LogoMark from './ui/LogoMark.vue'
import AppearanceMenu from './AppearanceMenu.vue'

const props = defineProps({
  section: { type: String, required: true },
  backend: { type: String, default: 'checking' },
  jobRunning: { type: Boolean, default: false },
  jobPercent: { type: Number, default: 0 },
})
defineEmits(['navigate', 'retry'])

const TABS = [
  { value: 'process', label: 'Encarpetado', icon: PhUploadSimple },
  { value: 'rotulos', label: 'Rótulos', icon: PhTag },
  { value: 'structure', label: 'Estructura', icon: PhTreeStructure },
  { value: 'guide', label: 'Guía', icon: PhBookOpenText },
]
const tabIndex = computed(() => Math.max(0, TABS.findIndex((t) => t.value === props.section)))

const C = 2 * Math.PI * 8
const percent = computed(() => Math.max(0, Math.min(100, Math.round(props.jobPercent || 0))))
const backendLabel = computed(() => ({ checking: 'Conectando', online: 'En línea', offline: 'Sin conexión' })[props.backend])

const scrolled = ref(false)
const onScroll = () => (scrolled.value = window.scrollY > 8)
onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
</script>

<style scoped>
.nav-wrap {
  position: sticky;
  top: 0;
  z-index: var(--z-header);
  padding: 10px 16px 0;
  pointer-events: none;
}

.nav {
  pointer-events: auto;
  position: relative;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 12px;
  max-width: 1120px;
  height: 58px;
  margin: 0 auto;
  padding: 0 8px 0 10px;
  border-radius: 20px;
  background: color-mix(in srgb, var(--bg-grouped) 62%, transparent);
  backdrop-filter: blur(28px) saturate(190%);
  -webkit-backdrop-filter: blur(28px) saturate(190%);
  box-shadow: var(--edge-highlight);
  transition: box-shadow 260ms ease, background-color 260ms ease;
}
.nav.is-scrolled {
  background: color-mix(in srgb, var(--bg-grouped) 78%, transparent);
  box-shadow: var(--shadow-md), var(--edge-highlight);
}
/* Light catching the top edge of the material */
.nav::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 0.5px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.5), transparent 60%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
  opacity: 0.6;
}
:root[data-theme='dark'] .nav::before {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.14), transparent 70%);
  opacity: 1;
}

/* Brand */
.brand {
  justify-self: start;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 5px 10px 5px 5px;
  border-radius: 14px;
  text-align: left;
  transition: background-color var(--dur-fast) ease, transform var(--dur-press) var(--ease-out);
}
.brand:hover { background: var(--fill); }
.brand:active { transform: scale(0.97); }
.brand-text { display: flex; flex-direction: column; line-height: 1.1; }
.brand-name { font-family: var(--font-display); font-size: 16px; font-weight: 700; letter-spacing: -0.02em; }
.brand-sub { font-size: 11px; color: var(--text-3); font-weight: 500; margin-top: 1px; }

/* Tabs */
.tabs {
  position: relative;
  display: grid;
  grid-template-columns: repeat(var(--count), 1fr);
  padding: 3px;
  border-radius: 13px;
  background: var(--fill);
  isolation: isolate;
}
.tabs-thumb {
  position: absolute;
  top: 3px;
  bottom: 3px;
  left: 3px;
  width: calc((100% - 6px) / var(--count));
  border-radius: 10px;
  background: var(--bg-elevated);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1), 0 0 0 0.5px rgba(0, 0, 0, 0.04);
  transform: translateX(calc(100% * var(--index)));
  transition: transform 320ms var(--ease-out);
  z-index: -1;
}
:root[data-theme='dark'] .tabs-thumb { background: #3a3a3c; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5); }
.tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  height: 36px;
  min-width: 112px;
  padding: 0 14px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-2);
  transition: color var(--dur-fast) ease;
}
.tab.is-active { color: var(--text); font-weight: 600; }
.tab:not(.is-active):hover { color: var(--text); }
.tab:active { opacity: 0.7; }

/* Actions */
.actions { justify-self: end; display: flex; align-items: center; gap: 6px; }
.divider { width: 0.5px; height: 20px; background: var(--separator-strong); margin: 0 2px; }

.job {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 32px;
  padding: 0 12px 0 8px;
  border-radius: var(--r-full);
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 13px;
  font-weight: 600;
  transition: transform var(--dur-press) var(--ease-out);
}
.job:active { transform: scale(0.95); }
.job-ring { width: 18px; height: 18px; transform: rotate(-90deg); }
.job-track { fill: none; stroke: color-mix(in srgb, var(--accent) 22%, transparent); stroke-width: 2.6; }
.job-fill { fill: none; stroke: var(--accent); stroke-width: 2.6; stroke-linecap: round; transition: stroke-dashoffset 600ms var(--ease-out); }
.job-enter-active { transition: transform 360ms var(--ease-out), opacity 200ms ease, filter 200ms ease; }
.job-leave-active { transition: transform 180ms ease, opacity 140ms ease; }
.job-enter-from, .job-leave-to { opacity: 0; transform: scale(0.85); filter: blur(2px); }

.status {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 32px;
  padding: 0 12px 0 10px;
  border-radius: var(--r-full);
  font-size: 12.5px;
  font-weight: 560;
  color: var(--text-2);
  transition: background-color var(--dur-fast) ease;
}
.status:hover { background: var(--fill); }
.status-dot { position: relative; width: 7px; height: 7px; border-radius: 50%; background: var(--text-3); }
.status--online .status-dot { background: var(--green); }
.status--offline .status-dot { background: var(--red); }
.status--offline { color: var(--red); }
.status--online .status-dot::after,
.status--checking .status-dot::after {
  content: '';
  position: absolute;
  inset: -3px;
  border-radius: 50%;
  border: 1.5px solid var(--green);
  opacity: 0;
  animation: ping 2.6s var(--ease-out) infinite;
}
.status--checking .status-dot::after { border-color: var(--text-3); animation-duration: 1s; }
@keyframes ping {
  0% { transform: scale(0.6); opacity: 0.7; }
  80%, 100% { transform: scale(1.9); opacity: 0; }
}

@media (max-width: 860px) {
  .brand-sub { display: none; }
  .tab { min-width: 0; padding: 0 14px; }
}
@media (max-width: 640px) {
  .nav-wrap { padding: 8px 8px 0; }
  .nav { grid-template-columns: auto 1fr auto; gap: 6px; height: 54px; border-radius: 18px; }
  .brand-text { display: none; }
  .tabs { justify-self: center; }
  .tab-label { display: none; }
  .tab { width: 48px; padding: 0; }
  .status-text { display: none; }
  .status { padding: 0 11px; }
  .divider { display: none; }
}
</style>
