import { ref } from 'vue'
import { playSound } from './useSound.js'

const toasts = ref([])
let nextId = 1
const timers = new Map()

const SOUND_FOR = { success: 'success', error: 'error', warning: 'warning', info: 'info' }

export function dismissToast(id) {
  clearTimeout(timers.get(id))
  timers.delete(id)
  toasts.value = toasts.value.filter((t) => t.id !== id)
}

function schedule(id, ms) {
  clearTimeout(timers.get(id))
  timers.set(id, setTimeout(() => dismissToast(id), ms))
}

/**
 * toast('success', 'Entrega procesada', '206 carpetas renombradas')
 */
export function toast(type, title, message = '', { duration = 4800, sound = true } = {}) {
  const id = nextId++
  toasts.value = [...toasts.value.slice(-3), { id, type, title, message, duration }]
  if (sound) playSound(SOUND_FOR[type] || 'info')
  if (duration > 0) schedule(id, duration)
  return id
}

// Hovering a toast holds it; leaving gives it a short grace period.
export function holdToast(id) {
  clearTimeout(timers.get(id))
}
export function releaseToast(id) {
  if (toasts.value.some((t) => t.id === id)) schedule(id, 2200)
}

export function useToasts() {
  return { toasts, toast, dismissToast, holdToast, releaseToast }
}
