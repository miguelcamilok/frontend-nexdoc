<template>
  <footer class="footer">
    <div class="container">
      <div class="footer-card">
        <div class="footer-top">
          <div class="footer-brand">
            <div class="brand-row">
              <LogoMark :size="34" />
              <div>
                <p class="brand-name">NexDoc</p>
                <p class="caption">Motor de procesamiento documental</p>
              </div>
            </div>
            <p class="footnote brand-desc">
              Cruza la Base Principal con las carpetas de cada entrega, las renombra en orden
              y deja al día el Inventario y la Lista de Chequeo.
            </p>
            <button class="server" type="button" :class="`server--${backend}`" @click="$emit('retry')">
              <span class="server-dot" />
              <span>{{ serverLabel }}</span>
              <PhArrowClockwise :size="13" weight="bold" class="server-retry" />
            </button>
          </div>

          <div class="footer-cols">
            <div class="col">
              <p class="col-title">Usar</p>
              <button type="button" @click="$emit('navigate', 'process')">Encarpetar una entrega</button>
              <button type="button" @click="$emit('navigate', 'guide')">Guía paso a paso</button>
              <button type="button" @click="$emit('navigate', 'structure')">Estructura de carpetas</button>
              <button type="button" @click="$emit('navigate', 'guide', 'problemas')">Problemas frecuentes</button>
            </div>
            <div class="col">
              <p class="col-title">Reglas</p>
              <button type="button" @click="$emit('navigate', 'guide', 'paso-8')">Formato del renombrado</button>
              <button type="button" @click="$emit('navigate', 'guide', 'paso-2')">Numeración por municipio</button>
              <button type="button" @click="$emit('navigate', 'guide', 'paso-1')">Filas marcadas en verde</button>
              <button type="button" @click="$emit('navigate', 'guide', 'paso-5')">Elegir la entrega</button>
            </div>
            <div class="col">
              <p class="col-title">Preferencias</p>
              <div class="theme-switch" role="radiogroup" aria-label="Apariencia">
                <button
                  v-for="o in THEMES"
                  :key="o.value"
                  type="button"
                  role="radio"
                  :aria-checked="preference === o.value"
                  :aria-label="o.label"
                  :title="o.label"
                  :class="{ 'is-active': preference === o.value }"
                  @click="pick(o.value)"
                >
                  <component :is="o.icon" :size="16" :weight="preference === o.value ? 'fill' : 'regular'" />
                </button>
              </div>
              <button type="button" class="sound-toggle" @click="setEnabled(!soundOn)">
                <component :is="soundOn ? PhSpeakerHigh : PhSpeakerSlash" :size="16" />
                {{ soundOn ? 'Sonidos activados' : 'Sonidos apagados' }}
              </button>
            </div>
          </div>
        </div>

        <div class="footer-bottom">
          <p class="caption">© {{ year }} VΞX · NexDoc</p>
          <span class="version">V3</span>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { computed } from 'vue'
import { PhArrowClockwise, PhDesktop, PhSun, PhMoon, PhSpeakerHigh, PhSpeakerSlash } from '@phosphor-icons/vue'
import LogoMark from './ui/LogoMark.vue'
import { useTheme } from '../composables/useTheme.js'
import { useSound } from '../composables/useSound.js'

const props = defineProps({ backend: { type: String, default: 'checking' } })
defineEmits(['navigate', 'retry'])

const { preference, setPreference } = useTheme()
const { enabled: soundOn, setEnabled, play } = useSound()

const THEMES = [
  { value: 'system', label: 'Automático', icon: PhDesktop },
  { value: 'light', label: 'Claro', icon: PhSun },
  { value: 'dark', label: 'Oscuro', icon: PhMoon },
]

const year = new Date().getFullYear()
const serverLabel = computed(
  () => ({ checking: 'Comprobando servidor…', online: 'Servidor en línea', offline: 'Servidor sin conexión' })[props.backend]
)

function pick(v) {
  setPreference(v)
  play('tick')
}
</script>

<style scoped>
.footer { padding: 24px 0 28px; }

.footer-card {
  border-radius: var(--r-xl);
  background: var(--bg-grouped);
  box-shadow: var(--shadow-sm), var(--edge-highlight);
  overflow: hidden;
}

.footer-top {
  display: grid;
  grid-template-columns: minmax(260px, 1.1fr) 2fr;
  gap: 40px;
  padding: 32px 32px 28px;
}

.brand-row { display: flex; align-items: center; gap: 12px; }
.brand-name { font-family: var(--font-display); font-size: 18px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.1; }
.brand-desc { margin-top: 14px; max-width: 38ch; }

.server {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 30px;
  margin-top: 16px;
  padding: 0 12px 0 10px;
  border-radius: var(--r-full);
  background: var(--fill);
  font-size: 12.5px;
  font-weight: 560;
  color: var(--text-2);
  transition: background-color var(--dur-fast) ease;
}
.server:hover { background: var(--fill-hover); }
.server-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--text-3); }
.server--online .server-dot { background: var(--green); box-shadow: 0 0 0 3px var(--green-soft); }
.server--offline .server-dot { background: var(--red); box-shadow: 0 0 0 3px var(--red-soft); }
.server-retry { color: var(--text-3); opacity: 0; transition: opacity var(--dur-fast) ease, transform 400ms var(--ease-out); }
.server:hover .server-retry { opacity: 1; transform: rotate(180deg); }

.footer-cols { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
.col { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; }
.col-title { font-size: 12px; font-weight: 600; color: var(--text); margin-bottom: 8px; }
.col > button:not(.sound-toggle) {
  padding: 4px 0;
  font-size: 13px;
  color: var(--text-2);
  text-align: left;
  transition: color var(--dur-fast) ease;
}
.col > button:not(.sound-toggle):hover { color: var(--accent); }

.theme-switch {
  display: inline-flex;
  padding: 3px;
  gap: 2px;
  border-radius: var(--r-full);
  background: var(--fill);
}
.theme-switch button {
  display: grid;
  place-items: center;
  width: 32px;
  height: 28px;
  border-radius: var(--r-full);
  color: var(--text-2);
  transition: background-color var(--dur-fast) ease, color var(--dur-fast) ease;
}
.theme-switch button:hover { color: var(--text); }
.theme-switch button.is-active { background: var(--bg-elevated); color: var(--text); box-shadow: 0 1px 4px rgba(0, 0, 0, 0.12); }
:root[data-theme='dark'] .theme-switch button.is-active { background: #3a3a3c; }

.sound-toggle {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-top: 10px;
  font-size: 13px;
  color: var(--text-2);
}
.sound-toggle:hover { color: var(--text); }

.footer-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 14px 32px;
  background: var(--bg-inset);
  box-shadow: inset 0 0.5px 0 var(--separator);
}
.version {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 9px;
  border-radius: var(--r-full);
  background: var(--fill);
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-2);
}

@media (max-width: 860px) {
  .footer-top { grid-template-columns: 1fr; gap: 28px; }
}
@media (max-width: 560px) {
  .footer-top { padding: 24px 20px; }
  .footer-cols { grid-template-columns: 1fr 1fr; }
  .footer-bottom { padding: 14px 20px; }
}
</style>
