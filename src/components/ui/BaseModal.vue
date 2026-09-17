<template>
  <Teleport to="body">
    <Transition name="modal" @after-leave="$emit('closed')">
      <div v-if="open" class="modal-root">
        <div class="modal-scrim" @click="dismissible && close()" />
        <div
          ref="panel"
          class="modal-panel"
          :class="`modal-panel--${size}`"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="titleId"
          tabindex="-1"
        >
          <header v-if="title || icon" class="modal-head">
            <div v-if="icon" class="tile tile--lg" :class="`tile--${tone}`">
              <component :is="icon" :size="26" weight="fill" />
            </div>
            <div class="modal-titles">
              <h2 :id="titleId" class="title-3">{{ title }}</h2>
              <p v-if="subtitle" class="footnote">{{ subtitle }}</p>
            </div>
            <button v-if="dismissible" class="icon-btn modal-close" type="button" aria-label="Cerrar" @click="close">
              <PhX :size="16" weight="bold" />
            </button>
          </header>

          <div class="modal-body" :class="{ 'modal-body--flush': flush }">
            <slot />
          </div>

          <footer v-if="$slots.footer" class="modal-foot">
            <slot name="footer" />
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, watch, nextTick, onBeforeUnmount } from 'vue'
import { PhX } from '@phosphor-icons/vue'
import { playSound } from '../../composables/useSound.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  icon: { type: [Object, Function], default: null },
  tone: { type: String, default: 'blue' },
  size: { type: String, default: 'md' }, // sm | md | lg
  dismissible: { type: Boolean, default: true },
  flush: { type: Boolean, default: false },
  sound: { type: String, default: 'pop' }, // sound played on open, '' for none
})
const emit = defineEmits(['update:open', 'closed'])

const panel = ref(null)
const titleId = `modal-title-${Math.random().toString(36).slice(2, 8)}`
let lastFocus = null
let locked = false

function lockScroll(on) {
  if (on === locked) return
  locked = on
  const count = Number(document.body.dataset.modals || 0) + (on ? 1 : -1)
  document.body.dataset.modals = String(Math.max(0, count))
  document.body.style.overflow = count > 0 ? 'hidden' : ''
}

function close() {
  emit('update:open', false)
}

function trapTab(e) {
  if (e.key !== 'Tab' || !panel.value) return
  const nodes = panel.value.querySelectorAll(
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea, [tabindex]:not([tabindex="-1"])'
  )
  if (!nodes.length) return
  const first = nodes[0]
  const last = nodes[nodes.length - 1]
  if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault() }
  else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault() }
}

function onKey(e) {
  if (e.key === 'Escape' && props.dismissible) close()
  else trapTab(e)
}

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      lastFocus = document.activeElement
      lockScroll(true)
      if (props.sound) playSound(props.sound)
      document.addEventListener('keydown', onKey)
      await nextTick()
      panel.value?.focus({ preventScroll: true })
    } else {
      lockScroll(false)
      document.removeEventListener('keydown', onKey)
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus({ preventScroll: true })
    }
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  lockScroll(false)
  document.removeEventListener('keydown', onKey)
})
</script>

<style scoped>
.modal-root {
  position: fixed;
  inset: 0;
  z-index: var(--z-modal);
  display: grid;
  place-items: center;
  padding: 24px;
}

.modal-scrim {
  position: absolute;
  inset: 0;
  background: var(--scrim);
  backdrop-filter: blur(10px) saturate(120%);
  -webkit-backdrop-filter: blur(10px) saturate(120%);
}

.modal-panel {
  position: relative;
  width: 100%;
  max-height: min(86dvh, 820px);
  display: flex;
  flex-direction: column;
  background: var(--bg-elevated);
  border-radius: var(--r-xl);
  box-shadow: var(--shadow-lg);
  outline: none;
  overflow: hidden;
}
.modal-panel--sm { max-width: 420px; }
.modal-panel--md { max-width: 560px; }
.modal-panel--lg { max-width: 820px; }

.modal-head {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 22px 22px 6px;
}
.modal-titles { flex: 1; min-width: 0; padding-top: 2px; }
.modal-titles .footnote { margin-top: 3px; }
.modal-close { margin: -6px -8px 0 0; background: var(--fill); width: 30px; height: 30px; }

.modal-body { padding: 14px 22px 22px; overflow: auto; overscroll-behavior: contain; }
.modal-body--flush { padding: 10px 0 0; }

.modal-foot {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 14px 22px 22px;
  box-shadow: inset 0 0.5px 0 var(--separator);
}

/* Enter: materialize (scale + blur). Exit: quicker, same path. */
.modal-enter-active .modal-scrim { transition: opacity 260ms ease; }
.modal-leave-active .modal-scrim { transition: opacity 180ms ease; }
.modal-enter-active .modal-panel { transition: transform 340ms var(--ease-out), opacity 240ms ease, filter 240ms ease; }
.modal-leave-active .modal-panel { transition: transform 180ms ease, opacity 160ms ease, filter 160ms ease; }
.modal-enter-active, .modal-leave-active { transition: opacity 340ms; }

.modal-enter-from .modal-scrim,
.modal-leave-to .modal-scrim { opacity: 0; }
.modal-enter-from .modal-panel { opacity: 0; transform: scale(0.94) translateY(8px); filter: blur(6px); }
.modal-leave-to .modal-panel { opacity: 0; transform: scale(0.97); filter: blur(3px); }

/* Phones: bottom sheet that slides up and back down the same path */
@media (max-width: 640px) {
  .modal-root { place-items: end center; padding: 0; }
  .modal-panel { max-width: none; border-radius: var(--r-xl) var(--r-xl) 0 0; max-height: 92dvh; padding-bottom: env(safe-area-inset-bottom); }
  .modal-enter-active .modal-panel { transition: transform 420ms var(--ease-drawer), opacity 200ms ease; }
  .modal-leave-active .modal-panel { transition: transform 260ms var(--ease-drawer), opacity 200ms ease; }
  .modal-enter-from .modal-panel,
  .modal-leave-to .modal-panel { transform: translateY(100%); filter: none; opacity: 1; }
  .modal-foot { flex-direction: column-reverse; }
  .modal-foot :deep(.btn) { width: 100%; height: 48px; }
}

@media (prefers-reduced-motion: reduce) {
  .modal-enter-from .modal-panel,
  .modal-leave-to .modal-panel { transform: none; filter: none; opacity: 0; }
}
</style>
