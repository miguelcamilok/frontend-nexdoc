<template>
  <Teleport to="body">
    <div class="toast-host" aria-live="polite" aria-atomic="false">
      <TransitionGroup name="toast" tag="div" class="toast-stack">
        <div
          v-for="t in toasts"
          :key="t.id"
          class="toast"
          :class="`toast--${t.type}`"
          role="status"
          @mouseenter="holdToast(t.id)"
          @mouseleave="releaseToast(t.id)"
        >
          <span class="toast-icon">
            <component :is="ICONS[t.type] || ICONS.info" :size="22" weight="fill" />
          </span>
          <div class="toast-text">
            <p class="toast-title">{{ t.title }}</p>
            <p v-if="t.message" class="toast-msg">{{ t.message }}</p>
          </div>
          <button class="toast-close" type="button" aria-label="Cerrar aviso" @click="dismissToast(t.id)">
            <PhX :size="12" weight="bold" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup>
import { PhCheckCircle, PhWarningCircle, PhXCircle, PhInfo, PhX } from '@phosphor-icons/vue'
import { useToasts } from '../../composables/useToast.js'

const { toasts, dismissToast, holdToast, releaseToast } = useToasts()
const ICONS = { success: PhCheckCircle, warning: PhWarningCircle, error: PhXCircle, info: PhInfo }
</script>

<style scoped>
.toast-host {
  position: fixed;
  top: 68px;
  left: 50%;
  transform: translateX(-50%);
  z-index: var(--z-toast);
  width: min(420px, calc(100vw - 24px));
  pointer-events: none;
}
.toast-stack { display: flex; flex-direction: column; gap: 8px; }

.toast {
  pointer-events: auto;
  display: flex;
  align-items: flex-start;
  gap: 11px;
  padding: 12px 12px 12px 14px;
  border-radius: 18px;
  background: var(--material-strong);
  backdrop-filter: blur(28px) saturate(180%);
  -webkit-backdrop-filter: blur(28px) saturate(180%);
  box-shadow: var(--shadow-md), var(--edge-highlight);
}
.toast-icon { display: grid; place-items: center; margin-top: 1px; }
.toast--success .toast-icon { color: var(--green); }
.toast--warning .toast-icon { color: var(--orange); }
.toast--error .toast-icon { color: var(--red); }
.toast--info .toast-icon { color: var(--accent); }

.toast-text { flex: 1; min-width: 0; }
.toast-title { font-size: 14px; font-weight: 600; letter-spacing: -0.01em; }
.toast-msg { font-size: 13px; color: var(--text-2); margin-top: 1px; line-height: 1.38; }

.toast-close {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  color: var(--text-3);
  opacity: 0;
  transition: opacity var(--dur-fast) ease, background-color var(--dur-fast) ease;
}
.toast:hover .toast-close,
.toast-close:focus-visible { opacity: 1; }
.toast-close:hover { background: var(--fill); color: var(--text); }
@media (hover: none) { .toast-close { opacity: 1; } }

/* Drops in from the top, leaves back up the same way */
.toast-enter-active { transition: transform 460ms var(--ease-out), opacity 300ms ease, filter 300ms ease; }
.toast-leave-active { transition: transform 220ms ease, opacity 180ms ease; position: absolute; width: 100%; }
.toast-move { transition: transform 360ms var(--ease-out); }
.toast-enter-from { opacity: 0; transform: translateY(-14px) scale(0.96); filter: blur(4px); }
.toast-leave-to { opacity: 0; transform: translateY(-10px) scale(0.97); }
</style>
