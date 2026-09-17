<template>
  <section class="progress container container--narrow">
    <div class="panel rise">
      <div class="ring-wrap" role="progressbar" :aria-valuenow="percent" aria-valuemin="0" aria-valuemax="100">
        <svg class="ring" viewBox="0 0 120 120" aria-hidden="true">
          <circle class="ring-track" cx="60" cy="60" :r="R" />
          <circle
            class="ring-fill"
            cx="60"
            cy="60"
            :r="R"
            :stroke-dasharray="CIRC"
            :stroke-dashoffset="CIRC * (1 - Math.max(percent, 1.5) / 100)"
          />
        </svg>
        <div class="ring-center">
          <span class="ring-value tabular">{{ percent }}</span>
          <span class="ring-unit">%</span>
        </div>
      </div>

      <div class="head">
        <h1 class="title-2">{{ current.label }}</h1>
        <Transition name="msg" mode="out-in">
          <p :key="job?.message || ''" class="footnote">{{ job?.message || 'Preparando…' }}</p>
        </Transition>
      </div>

      <div class="meta">
        <div class="meta-item">
          <PhTimer :size="16" />
          <span class="tabular">{{ elapsedLabel }}</span>
        </div>
        <div v-if="job?.municipios_total" class="meta-item">
          <PhMapPin :size="16" />
          <span class="tabular">
            {{ Math.min((job.municipios_done || 0) + 1, job.municipios_total) }} de {{ job.municipios_total }}
            <template v-if="job.municipio"> · {{ job.municipio }}</template>
          </span>
        </div>
        <div v-if="job?.participantes_total" class="meta-item">
          <PhUsers :size="16" />
          <span class="tabular">{{ job.participantes_done || 0 }} / {{ job.participantes_total }}</span>
        </div>
      </div>
    </div>

    <ol class="group steps rise" style="--i: 1">
      <li
        v-for="(s, i) in phases"
        :key="s.key"
        class="row row--icon step"
        :class="{ 'is-done': i < currentIndex, 'is-active': i === currentIndex }"
      >
        <span class="step-mark">
          <Transition name="mark" mode="out-in">
            <PhCheckCircle v-if="i < currentIndex" key="done" :size="24" weight="fill" />
            <span v-else-if="i === currentIndex" key="active" class="spinner" />
            <span v-else key="todo" class="step-dot" />
          </Transition>
        </span>
        <span class="row-text row-title">{{ s.label }}</span>
      </li>
    </ol>

    <p class="footnote note rise" style="--i: 2">
      <PhInfo :size="15" weight="fill" />
      Puede cambiar de pestaña; el proceso sigue en el servidor. Le avisaré con un sonido al terminar.
    </p>
  </section>
</template>

<script setup>
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { PhTimer, PhMapPin, PhUsers, PhCheckCircle, PhInfo } from '@phosphor-icons/vue'

const props = defineProps({
  job: { type: Object, default: null },
  startedAt: { type: Number, default: () => Date.now() },
})

const R = 52
const CIRC = 2 * Math.PI * R

const DEFAULT_PHASES = [
  { key: 'upload', label: 'Subiendo archivos al servidor' },
  { key: 'extract', label: 'Descomprimiendo el archivo' },
  { key: 'read_excel', label: 'Leyendo la Base Principal' },
  { key: 'group', label: 'Agrupando carpetas por municipio' },
  { key: 'process', label: 'Procesando participantes' },
  { key: 'zip', label: 'Generando el ZIP de resultados' },
]

const phases = computed(() => (props.job?.phases?.length ? props.job.phases : DEFAULT_PHASES))
const percent = computed(() => Math.max(0, Math.min(100, Math.round(props.job?.percent ?? 0))))
const currentIndex = computed(() => {
  const key = props.job?.phase
  if (key === 'done') return phases.value.length
  const i = phases.value.findIndex((p) => p.key === key)
  return i === -1 ? 0 : i
})
const current = computed(() => phases.value[Math.min(currentIndex.value, phases.value.length - 1)])

const now = ref(Date.now())
let timer = null
onMounted(() => { timer = setInterval(() => (now.value = Date.now()), 1000) })
onBeforeUnmount(() => clearInterval(timer))

const elapsedLabel = computed(() => {
  const s = Math.max(0, Math.floor((now.value - props.startedAt) / 1000))
  const m = Math.floor(s / 60)
  return `${m}:${String(s % 60).padStart(2, '0')}`
})
</script>

<style scoped>
.progress { display: flex; flex-direction: column; gap: 20px; padding-top: 56px; padding-bottom: 72px; }

.panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 22px;
  padding: 40px 24px 28px;
  border-radius: var(--r-xl);
  background: var(--bg-grouped);
  box-shadow: var(--shadow-sm), var(--edge-highlight);
  text-align: center;
}

.ring-wrap { position: relative; width: 168px; height: 168px; }
.ring { width: 100%; height: 100%; transform: rotate(-90deg); }
.ring-track { fill: none; stroke: var(--fill); stroke-width: 9; }
.ring-fill {
  fill: none;
  stroke: var(--accent);
  stroke-width: 9;
  stroke-linecap: round;
  transition: stroke-dashoffset 700ms var(--ease-out);
}
.ring-center {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
.ring-value { font-family: var(--font-display); font-size: 44px; font-weight: 650; letter-spacing: -0.04em; line-height: 1; }
.ring-unit { font-size: 18px; font-weight: 600; color: var(--text-2); margin: 12px 0 0 2px; }

.head { display: flex; flex-direction: column; gap: 6px; max-width: 44ch; }
.head .footnote { min-height: 1.4em; }

.meta { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.meta-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 12px;
  border-radius: var(--r-full);
  background: var(--fill);
  font-size: 13px;
  color: var(--text-2);
}

.steps { list-style: none; }
.step { min-height: 52px; }
.step .row-title { color: var(--text-3); font-weight: 500; transition: color 240ms ease; }
.step.is-active .row-title { color: var(--text); font-weight: 600; }
.step.is-done .row-title { color: var(--text-2); }
.step-mark { display: grid; place-items: center; width: 36px; height: 24px; color: var(--accent); }
.step.is-done .step-mark { color: var(--green); }
.step-mark .spinner { width: 20px; height: 20px; border-width: 2.5px; }
.step-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--fill-strong); }

.note { display: flex; gap: 8px; justify-content: center; text-align: center; }
.note svg { color: var(--text-3); margin-top: 2px; }

.msg-enter-active { transition: opacity 220ms ease, transform 260ms var(--ease-out); }
.msg-leave-active { transition: opacity 120ms ease; }
.msg-enter-from { opacity: 0; transform: translateY(4px); }
.msg-leave-to { opacity: 0; }

.mark-enter-active { transition: transform 360ms var(--ease-out), opacity 200ms ease; }
.mark-leave-active { transition: opacity 100ms ease; }
.mark-enter-from { transform: scale(0.5); opacity: 0; }
.mark-leave-to { opacity: 0; }
</style>
