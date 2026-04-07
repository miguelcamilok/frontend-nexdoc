<template>
  <div class="progress-section">
    <div class="card progress-card anim-fade">
      <!-- Rings -->
      <div class="rings-box">
        <div class="ring r1"></div>
        <div class="ring r2"></div>
        <div class="ring r3"></div>
        <div class="ring-center">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
          </svg>
        </div>
      </div>

      <h2 class="prog-title">Procesando documentos…</h2>
      <p class="prog-msg">{{ message }}</p>

      <!-- Steps -->
      <div class="steps">
        <div v-for="(s, i) in steps" :key="i" class="step-row" :class="{ active: i <= tick, done: i < tick }">
          <span class="step-dot">
            <template v-if="i < tick">✓</template>
            <template v-else-if="i === tick"><span class="spinner" style="width:12px;height:12px;border-width:2px;"></span></template>
            <template v-else>{{ i + 1 }}</template>
          </span>
          <span class="step-text">{{ s }}</span>
        </div>
      </div>

      <div class="dots-row">
        <span class="d"></span><span class="d"></span><span class="d"></span>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted } from 'vue'

export default {
  name: 'Progress',
  props: { message: String },
  setup() {
    const steps = [
      'Subir archivos al servidor',
      'Extraer carpeta ZIP',
      'Analizar participantes del municipio',
      'Emparejar carpetas y documentos',
      'Extraer datos de PDFs (DTJ)',
      'Generar inventario y checklist',
      'Crear ZIP de resultados',
    ]
    const tick = ref(0)
    let iv

    onMounted(() => { iv = setInterval(() => { if (tick.value < steps.length - 1) tick.value++ }, 2800) })
    onUnmounted(() => clearInterval(iv))

    return { steps, tick }
  },
}
</script>

<style scoped>
.progress-section { max-width: 520px; margin: 0 auto; }
.progress-card { text-align: center; padding: 2.75rem 2rem; }

/* Rings */
.rings-box { position: relative; width: 110px; height: 110px; margin: 0 auto 1.75rem; }
.ring {
  position: absolute; border-radius: 50%;
  border: 2px solid transparent;
}
.r1 {
  inset: 0;
  border-top-color: var(--primary-500);
  border-right-color: rgba(99,102,241,.2);
  animation: spin 2s linear infinite;
}
.r2 {
  inset: 12px;
  border-bottom-color: var(--accent-500);
  border-left-color: rgba(139,92,246,.2);
  animation: spin 2.8s linear infinite reverse;
}
.r3 {
  inset: 24px;
  border-top-color: var(--primary-400);
  border-right-color: rgba(99,102,241,.15);
  animation: spin 1.6s linear infinite;
}
.ring-center {
  position: absolute; inset: 0;
  display: flex; align-items: center; justify-content: center;
  color: var(--primary-400);
}

.prog-title { font-size: 1.2rem; margin-bottom: .4rem; }
.prog-msg { font-size: .85rem; color: var(--text-muted); margin-bottom: 1.75rem; }

/* Steps */
.steps {
  display: flex; flex-direction: column; gap: .6rem;
  max-width: 300px; margin: 0 auto 1.5rem; text-align: left;
}
.step-row {
  display: flex; align-items: center; gap: .6rem;
  opacity: .3; transition: opacity .3s;
}
.step-row.active { opacity: 1; }
.step-row.done { opacity: .6; }
.step-dot {
  width: 24px; height: 24px; min-width: 24px;
  display: flex; align-items: center; justify-content: center;
  border-radius: 50%;
  background: var(--bg-glass);
  border: 1px solid var(--border-color);
  font-size: .65rem; font-weight: 700; color: var(--text-muted);
}
.step-row.active .step-dot { border-color: var(--primary-500); background: rgba(99,102,241,.08); }
.step-row.done .step-dot { border-color: var(--success-500); background: rgba(34,197,94,.08); color: var(--success-400); }
.step-text { font-size: .8rem; color: var(--text-secondary); font-weight: 500; }
.step-row.active .step-text { color: var(--text-primary); }

/* Dots */
.dots-row { display: flex; justify-content: center; gap: .3rem; }
.d {
  width: 5px; height: 5px; border-radius: 50%; background: var(--primary-500);
  animation: dotP 1.4s ease-in-out infinite;
}
.d:nth-child(2) { animation-delay: .2s; }
.d:nth-child(3) { animation-delay: .4s; }
@keyframes dotP {
  0%,60%,100% { transform: scale(.5); opacity: .25; }
  30% { transform: scale(1); opacity: 1; }
}
</style>
