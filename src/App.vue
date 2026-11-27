<template>
  <a href="#main" class="skip-link">Saltar al contenido</a>

  <AppNav
    :section="section"
    :backend="backend"
    :job-running="view === 'progress'"
    :job-percent="job?.percent || 0"
    @navigate="navigate"
    @retry="checkBackend(true)"
  />

  <main id="main" class="main">
    <Transition name="view" mode="out-in">
      <!-- RotulosView needs its own key: KeepAlive caches by key, and UploadForm's :key="formKey" starts at 0 like a v-if branch key -->
      <KeepAlive include="UploadForm,RotulosView">
        <RotulosView v-if="section === 'rotulos'" key="rotulos" />
        <GuideView v-else-if="section === 'guide'" :target="guideTarget" @start="navigate('process')" @structure="navigate('structure')" />
        <StructureView v-else-if="section === 'structure'" @start="navigate('process')" @guide="navigate('guide')" />
        <UploadForm
          v-else-if="view === 'form'"
          :key="formKey"
          @submit="onSubmit"
          @guide="navigate('guide')"
          @structure="navigate('structure')"
        />
        <Progress v-else-if="view === 'progress'" :job="job" :started-at="startedAt" />
        <Results v-else-if="view === 'results'" :data="results" @reset="reset" />
      </KeepAlive>
    </Transition>
  </main>

  <AppFooter :backend="backend" @navigate="navigate" @retry="checkBackend(true)" />

  <!-- Error -->
  <BaseModal
    v-model:open="errorOpen"
    :icon="PhXCircle"
    tone="red"
    :title="errorView.title"
    :subtitle="errorView.subtitle"
    size="md"
    sound="error"
  >
    <template v-if="errorView.kind === 'longpath'">
      <p class="footnote">Ejecute esto en PowerShell como administrador y reinicie el servidor:</p>
      <pre class="code">New-ItemProperty -Path 'HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem' -Name 'LongPathsEnabled' -Value 1 -PropertyType DWORD -Force</pre>
    </template>
    <pre v-else class="code code--wrap">{{ errorMsg }}</pre>
    <template #footer>
      <button class="btn btn--secondary" type="button" @click="copyError">
        <PhCopy :size="16" /> Copiar detalle
      </button>
      <button class="btn btn--primary" type="button" @click="errorOpen = false">Volver al formulario</button>
    </template>
  </BaseModal>

  <ToastHost />
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { PhXCircle, PhCopy } from '@phosphor-icons/vue'
import { processDocuments, processBatch, checkHealth, fetchProgress, newJobId } from './services/api.js'
import UploadForm from './components/UploadForm.vue'
import Progress from './components/Progress.vue'
import Results from './components/Results.vue'
import GuideView from './components/GuideView.vue'
import StructureView from './components/StructureView.vue'
import RotulosView from './components/RotulosView.vue'
import AppNav from './components/AppNav.vue'
import AppFooter from './components/AppFooter.vue'
import BaseModal from './components/ui/BaseModal.vue'
import ToastHost from './components/ui/ToastHost.vue'
import { useTheme } from './composables/useTheme.js'
import { toast } from './composables/useToast.js'

useTheme()

const view = ref('form') // form | progress | results
const results = ref(null)
const job = ref(null)
const startedAt = ref(Date.now())
const formKey = ref(0)

const errorMsg = ref('')
const errorOpen = ref(false)

const backend = ref('checking') // checking | online | offline

/* ── Sections: process | guide, mirrored in the URL hash ────────────── */
const HASHES = { process: '#/', guide: '#/guia', structure: '#/estructura', rotulos: '#/rotulos' }
const sectionFromHash = () =>
  location.hash.startsWith('#/guia') ? 'guide'
  : location.hash.startsWith('#/estructura') ? 'structure'
  : location.hash.startsWith('#/rotulos') ? 'rotulos'
  : 'process'
const section = ref(sectionFromHash())
const guideTarget = ref('')

function navigate(to, anchor = '') {
  const changed = section.value !== to
  section.value = to
  guideTarget.value = anchor
  const hash = HASHES[to] || '#/'
  if (location.hash !== hash) history.pushState(null, '', hash)
  if (changed && !anchor) window.scrollTo({ top: 0, behavior: 'instant' })
  if (!changed && anchor) {
    // same view: force the watcher by resetting the anchor
    guideTarget.value = ''
    requestAnimationFrame(() => (guideTarget.value = anchor))
  }
}

function onHash() {
  section.value = sectionFromHash()
}

/* ── Backend status ─────────────────────────────────────────────────── */
async function checkBackend(manual = false) {
  const before = backend.value
  if (manual) backend.value = 'checking'
  try {
    await checkHealth()
    backend.value = 'online'
    if (manual && before !== 'online') toast('success', 'Servidor conectado', '', { duration: 2400 })
  } catch {
    backend.value = 'offline'
    if (manual || before === 'online') {
      toast('error', 'Sin conexión con el servidor', 'Verifique que el backend esté encendido en el puerto 8000.')
    }
  }
}

/* ── Progress polling ───────────────────────────────────────────────── */
let pollTimer = null
function stopPolling() {
  clearInterval(pollTimer)
  pollTimer = null
}
function startPolling(jobId) {
  stopPolling()
  pollTimer = setInterval(async () => {
    try {
      const data = await fetchProgress(jobId)
      if (data.status !== 'unknown') job.value = data
    } catch {
      /* a failed poll is not fatal: the upload keeps running */
    }
  }, 1200)
}

/* Tab title mirrors progress, so the job can be followed from another tab */
const BASE_TITLE = 'NexDoc'
watch([view, () => job.value?.percent], () => {
  document.title =
    view.value === 'progress' ? `${Math.round(job.value?.percent || 0)}% · ${BASE_TITLE}` : BASE_TITLE
})

/* ── Submit ─────────────────────────────────────────────────────────── */
async function onSubmit(payload) {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission().catch(() => {}) // to be told when a long job ends
  }
  section.value = 'process'
  const jobId = newJobId()
  startedAt.value = Date.now()
  job.value = { phase: 'upload', phase_label: 'Subiendo archivos al servidor', percent: 0, message: 'Subiendo archivos al servidor…' }
  view.value = 'progress'
  window.scrollTo({ top: 0 })
  startPolling(jobId)

  try {
    const data =
      payload.mode === 'batch'
        ? await processBatch({ ...payload, jobId })
        : await processDocuments({ ...payload, jobId })

    if (data.status === 'error') {
      showError((data.errors || []).join('\n') || 'Error desconocido')
      return
    }
    results.value = data
    view.value = 'results'
    if (section.value === 'process') window.scrollTo({ top: 0 })
    announceDone(data)
  } catch (err) {
    showError(
      err.response?.data?.detail ||
        (err.response?.data?.errors || []).join('\n') ||
        err.message ||
        'Error de conexión'
    )
  } finally {
    stopPolling()
  }
}

function announceDone(data) {
  const secs = Math.round((Date.now() - startedAt.value) / 1000)
  const took = secs >= 60 ? `${Math.floor(secs / 60)} min ${secs % 60} s` : `${secs} s`
  if (data.errors?.length) {
    toast('error', 'Terminó con errores', `${data.errors.length} errores · ${took}`)
  } else if (data.unmatched) {
    toast('warning', 'Terminó con pendientes', `${data.unmatched} participantes sin carpeta · ${took}`)
  } else {
    toast('success', 'Procesamiento terminado', `${data.matched} participantes en ${took}`)
  }
  if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
    new Notification('NexDoc', { body: `Procesamiento terminado: ${data.matched} de ${data.total_participants}` })
  }
}

function showError(message) {
  errorMsg.value = String(message)
  section.value = 'process'
  view.value = 'form' // the form is kept alive, so the chosen files are still there
  errorOpen.value = true
}

const errorView = computed(() => {
  const m = errorMsg.value
  if (/RAR/i.test(m) && /ZIP/i.test(m)) {
    return { kind: 'rar', title: 'No se pudo abrir el RAR', subtitle: 'Comprima la carpeta en formato ZIP e inténtelo de nuevo.' }
  }
  if (/No such file|ruta especificada|WinError 3/i.test(m)) {
    return { kind: 'longpath', title: 'Rutas demasiado largas', subtitle: 'Windows limita las rutas a 260 caracteres.' }
  }
  if (/timeout|Network Error/i.test(m)) {
    return { kind: 'network', title: 'Se perdió la conexión', subtitle: 'El servidor puede seguir trabajando. Revise la consola del backend.' }
  }
  return { kind: 'generic', title: 'No se pudo completar', subtitle: 'El servidor respondió con este detalle:' }
})

async function copyError() {
  try {
    await navigator.clipboard.writeText(errorMsg.value)
    toast('success', 'Detalle copiado', '', { duration: 2000 })
  } catch {
    /* clipboard blocked */
  }
}

function reset() {
  stopPolling()
  results.value = null
  job.value = null
  if (view.value === 'results') formKey.value++ // fresh form after a finished run
  view.value = 'form'
  navigate('process')
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  checkBackend()
  window.addEventListener('popstate', onHash)
})
onUnmounted(() => {
  stopPolling()
  window.removeEventListener('popstate', onHash)
})
</script>

<style scoped>
.skip-link {
  position: absolute;
  left: 12px;
  top: -40px;
  z-index: 200;
  padding: 8px 14px;
  border-radius: var(--r-sm);
  background: var(--accent);
  color: #fff;
  transition: top 160ms var(--ease-out);
}
.skip-link:focus { top: 12px; }

.main { min-height: calc(100dvh - 68px); }

.code {
  margin-top: 10px;
  padding: 12px 14px;
  border-radius: var(--r-md);
  background: var(--bg-inset);
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 1.55;
  color: var(--text);
  overflow-x: auto;
  user-select: all;
}
.code--wrap { white-space: pre-wrap; word-break: break-word; user-select: text; max-height: 320px; overflow: auto; }
</style>
