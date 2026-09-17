<template>
  <div
    class="frow"
    :class="{ 'is-drag': dragging, 'is-filled': !!file, 'is-busy': busy }"
    role="button"
    tabindex="0"
    :aria-label="file ? `${title}: ${file.name}. Pulse para cambiar` : `Elegir ${title}`"
    @click="choose"
    @keydown.enter.prevent="choose"
    @keydown.space.prevent="choose"
    @dragenter.prevent="onDragEnter"
    @dragover.prevent
    @dragleave.prevent="onDragLeave"
    @drop.prevent="onDrop"
  >
    <input ref="input" type="file" class="sr-only" :accept="accept" tabindex="-1" @change="onInput" />

    <div class="tile" :class="file ? 'tile--green' : `tile--${tone}`">
      <Transition name="swap" mode="out-in">
        <PhCheck v-if="file && !busy" key="ok" :size="19" weight="bold" />
        <span v-else-if="busy" key="busy" class="spinner" />
        <component :is="icon" v-else key="icon" :size="20" weight="fill" />
      </Transition>
    </div>

    <div class="frow-text">
      <p class="frow-title">{{ title }}</p>
      <Transition name="swap" mode="out-in">
        <p v-if="file" :key="file.name + file.size" class="frow-sub frow-file">
          <span class="frow-name">{{ file.name }}</span>
          <span class="frow-size tabular">{{ formatSize(file.size) }}</span>
        </p>
        <p v-else key="hint" class="frow-sub">{{ dragging ? 'Suelte el archivo aquí' : hint }}</p>
      </Transition>
    </div>

    <div class="frow-side">
      <span v-if="!file" class="frow-exts">{{ extLabel }}</span>
      <button
        v-if="file"
        type="button"
        class="icon-btn frow-clear"
        :aria-label="`Quitar ${title}`"
        @click.stop="$emit('clear')"
      >
        <PhXCircle :size="20" weight="fill" />
      </button>
      <PhCaretRight v-else class="frow-caret" :size="14" weight="bold" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { PhCheck, PhXCircle, PhCaretRight } from '@phosphor-icons/vue'
import { toast } from '../composables/useToast.js'

const props = defineProps({
  title: { type: String, required: true },
  hint: { type: String, default: '' },
  accept: { type: String, default: '*' },
  icon: { type: [Object, Function], required: true },
  tone: { type: String, default: 'blue' },
  file: { type: Object, default: null },
  busy: { type: Boolean, default: false },
})
const emit = defineEmits(['pick', 'clear'])

const input = ref(null)
const dragging = ref(false)
let depth = 0

const extensions = computed(() =>
  props.accept.split(',').map((s) => s.trim().toLowerCase()).filter((s) => s.startsWith('.'))
)
const extLabel = computed(() => extensions.value.map((e) => e.slice(1).toUpperCase()).join(' · '))

function formatSize(b) {
  if (b < 1024) return `${b} B`
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`
  if (b < 1073741824) return `${(b / 1048576).toFixed(1)} MB`
  return `${(b / 1073741824).toFixed(2)} GB`
}

function accepts(f) {
  if (!extensions.value.length) return true
  const name = (f.name || '').toLowerCase()
  return extensions.value.some((e) => name.endsWith(e))
}

function take(f) {
  if (!f) return
  if (!accepts(f)) {
    toast('warning', 'Formato no válido', `${props.title} debe ser ${extLabel.value}. Recibí "${f.name}".`)
    return
  }
  emit('pick', f)
}

function choose() {
  input.value?.click()
}
function onInput(e) {
  take(e.target.files?.[0])
  e.target.value = ''
}
function onDragEnter() {
  depth++
  dragging.value = true
}
function onDragLeave() {
  depth = Math.max(0, depth - 1)
  if (!depth) dragging.value = false
}
function onDrop(e) {
  depth = 0
  dragging.value = false
  take(e.dataTransfer?.files?.[0])
}
</script>

<style scoped>
.frow {
  --sep-inset: 66px;
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 68px;
  padding: 12px 14px 12px 16px;
  cursor: pointer;
  outline: none;
  transition: background-color var(--dur-fast) ease;
}
.frow:active { background: var(--fill); }
@media (hover: hover) and (pointer: fine) {
  .frow:hover { background: color-mix(in srgb, var(--fill) 55%, transparent); }
}
.frow:focus-visible { box-shadow: inset 0 0 0 3px color-mix(in srgb, var(--accent) 45%, transparent); }

.frow.is-drag {
  background: var(--accent-soft);
  box-shadow: inset 0 0 0 2px var(--accent);
}

.tile { transition: background-color 260ms ease, color 260ms ease; }

.frow-text { flex: 1; min-width: 0; }
.frow-title { font-size: 15px; font-weight: 560; letter-spacing: -0.012em; }
.frow-sub { font-size: 13px; color: var(--text-2); margin-top: 1px; line-height: 1.35; }
.frow-file { display: flex; gap: 8px; align-items: baseline; }
.frow-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--text); }
.frow-size { flex-shrink: 0; color: var(--text-3); font-size: 12px; }

.frow-side { display: flex; align-items: center; gap: 8px; color: var(--text-3); }
.frow-exts { font-size: 12px; font-weight: 500; }
.frow-caret { opacity: 0.7; }
.frow-clear { width: 30px; height: 30px; color: var(--text-3); }
.frow-clear:hover { color: var(--red) !important; background: var(--red-soft) !important; }

.swap-enter-active { transition: opacity 200ms ease, transform 260ms var(--ease-out), filter 200ms ease; }
.swap-leave-active { transition: opacity 120ms ease, filter 120ms ease; }
.swap-enter-from { opacity: 0; transform: scale(0.8); filter: blur(2px); }
.swap-leave-to { opacity: 0; filter: blur(2px); }
.frow-text .swap-enter-from { transform: translateY(3px); }

@media (max-width: 520px) {
  .frow-exts { display: none; }
}
</style>
