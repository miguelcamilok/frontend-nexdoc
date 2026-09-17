<template>
  <div ref="root" class="appearance">
    <button
      class="icon-btn"
      type="button"
      :aria-expanded="open"
      aria-haspopup="true"
      aria-label="Apariencia y sonido"
      @click="toggle"
    >
      <component :is="triggerIcon" :size="19" />
    </button>

    <Transition name="pop">
      <div v-if="open" class="menu" role="menu">
        <p class="menu-label">Apariencia</p>
        <button
          v-for="o in themeOptions"
          :key="o.value"
          type="button"
          role="menuitemradio"
          class="menu-item"
          :aria-checked="preference === o.value"
          @click="pickTheme(o.value)"
        >
          <component :is="o.icon" :size="18" />
          <span>{{ o.label }}</span>
          <PhCheck v-if="preference === o.value" class="menu-check" :size="15" weight="bold" />
        </button>

        <div class="menu-sep" />

        <button type="button" role="menuitemcheckbox" class="menu-item" :aria-checked="soundOn" @click="setEnabled(!soundOn)">
          <component :is="soundOn ? PhSpeakerHigh : PhSpeakerSlash" :size="18" />
          <span>Sonidos de alerta</span>
          <span class="switch" :class="{ on: soundOn }" aria-hidden="true"><span class="knob" /></span>
        </button>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { PhCircleHalf, PhSun, PhMoon, PhCheck, PhSpeakerHigh, PhSpeakerSlash, PhDesktop } from '@phosphor-icons/vue'
import { useTheme } from '../composables/useTheme.js'
import { useSound } from '../composables/useSound.js'

const { preference, resolved, setPreference } = useTheme()
const { enabled: soundOn, setEnabled, play } = useSound()

const open = ref(false)
const root = ref(null)

const themeOptions = [
  { value: 'system', label: 'Automático', icon: PhDesktop },
  { value: 'light', label: 'Claro', icon: PhSun },
  { value: 'dark', label: 'Oscuro', icon: PhMoon },
]

const triggerIcon = computed(() =>
  preference.value === 'system' ? PhCircleHalf : resolved.value === 'dark' ? PhMoon : PhSun
)

function toggle() {
  open.value = !open.value
  if (open.value) play('pop')
}
function pickTheme(v) {
  setPreference(v)
  play('tick')
}
function onDoc(e) {
  if (open.value && root.value && !root.value.contains(e.target)) open.value = false
}
function onKey(e) {
  if (e.key === 'Escape') open.value = false
}

onMounted(() => {
  document.addEventListener('pointerdown', onDoc)
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDoc)
  document.removeEventListener('keydown', onKey)
})
</script>

<style scoped>
.appearance { position: relative; }

.menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: var(--z-popover);
  width: 244px;
  padding: 6px;
  border-radius: 16px;
  background: var(--material-strong);
  backdrop-filter: blur(30px) saturate(180%);
  -webkit-backdrop-filter: blur(30px) saturate(180%);
  box-shadow: var(--shadow-lg), var(--edge-highlight);
  transform-origin: top right; /* grows out of its trigger */
}

.menu-label { padding: 6px 10px 4px; font-size: 12px; font-weight: 600; color: var(--text-3); }

.menu-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  height: 36px;
  padding: 0 10px;
  border-radius: 10px;
  font-size: 14px;
  text-align: left;
  color: var(--text);
}
.menu-item span { flex: 1; }
.menu-item:hover,
.menu-item:focus-visible { background: var(--fill); outline: none; }
.menu-check { color: var(--accent); }
.menu-sep { height: 0.5px; margin: 6px 10px; background: var(--separator); }

.switch {
  flex: 0 0 auto !important;
  position: relative;
  width: 36px;
  height: 22px;
  border-radius: 11px;
  background: var(--fill-strong);
  transition: background-color 200ms ease;
}
.switch.on { background: var(--green); }
.knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  transition: transform 260ms var(--ease-out);
}
.switch.on .knob { transform: translateX(14px); }

.pop-enter-active { transition: transform 220ms var(--ease-out), opacity 160ms ease; }
.pop-leave-active { transition: transform 140ms ease, opacity 120ms ease; }
.pop-enter-from,
.pop-leave-to { opacity: 0; transform: scale(0.95) translateY(-4px); }
</style>
