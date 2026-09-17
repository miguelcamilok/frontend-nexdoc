import { ref, computed } from 'vue'

const KEY = 'nexdoc-theme'
const OPTIONS = ['system', 'light', 'dark']

function readPref() {
  try {
    const v = localStorage.getItem(KEY)
    return OPTIONS.includes(v) ? v : 'system'
  } catch {
    return 'system'
  }
}

const media = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null
const preference = ref(readPref())
const systemDark = ref(media ? media.matches : false)

const resolved = computed(() =>
  preference.value === 'system' ? (systemDark.value ? 'dark' : 'light') : preference.value
)

let themingTimer = null

function apply(animate) {
  const root = document.documentElement
  const theme = resolved.value
  if (root.dataset.theme === theme) return

  if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.classList.add('theming')
    clearTimeout(themingTimer)
    themingTimer = setTimeout(() => root.classList.remove('theming'), 360)
  }
  root.dataset.theme = theme
  root.style.colorScheme = theme
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.content = theme === 'dark' ? '#000000' : '#f5f5f7'
}

if (media) {
  media.addEventListener('change', (e) => {
    systemDark.value = e.matches
    apply(true)
  })
}

function setPreference(value) {
  if (!OPTIONS.includes(value)) return
  preference.value = value
  try { localStorage.setItem(KEY, value) } catch { /* private mode */ }
  apply(true)
}

export function useTheme() {
  apply(false)
  return { preference, resolved, setPreference }
}
