<template>
  <div class="app">
    <!-- ─── Header ─────────────────────────────── -->
    <header class="header">
      <div class="container header-inner">
        <div class="logo">
          <svg width="36" height="36" viewBox="0 0 100 100" fill="none">
            <defs>
              <linearGradient id="lg" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#818cf8"/>
                <stop offset="100%" stop-color="#a78bfa"/>
              </linearGradient>
            </defs>
            <rect x="15" y="10" width="50" height="65" rx="6" fill="url(#lg)" opacity=".9"/>
            <rect x="35" y="25" width="50" height="65" rx="6" fill="url(#lg)" opacity=".45"/>
            <rect x="25" y="30" width="24" height="3" rx="1.5" fill="#fff"/>
            <rect x="25" y="37" width="30" height="3" rx="1.5" fill="#fff" opacity=".65"/>
            <rect x="25" y="44" width="26" height="3" rx="1.5" fill="#fff" opacity=".4"/>
          </svg>
          <div>
            <h1 class="logo-title">NexDoc</h1>
            <p class="logo-sub">Procesamiento en la Nube</p>
          </div>
        </div>
        <div class="header-pill">
          <span class="dot" :class="backend"></span>
          <span class="dot-text">{{ backendLabel }}</span>
        </div>
      </div>
    </header>

    <!-- ─── Main ───────────────────────────────── -->
    <main class="main">
      <div class="container">
        <UploadForm
          v-if="view === 'form'"
          @submit="onSubmit"
        />

        <Progress
          v-if="view === 'progress'"
          :message="progressMsg"
        />

        <Results
          v-if="view === 'results'"
          :data="results"
          @reset="reset"
        />

        <!-- Error -->
        <div v-if="view === 'error'" class="card anim-fade" style="border-color:rgba(239,68,68,.2);background:rgba(239,68,68,.04);">
          <div style="display:flex;align-items:center;gap:.75rem;margin-bottom:.75rem;">
            <span style="font-size:1.5rem;">⚠️</span>
            <h2>Error</h2>
          </div>
          <template v-if="errorMsg.includes('intente comprimir en ZIP')">
            <p style="color:var(--error-400);white-space:pre-wrap;font-size:.9rem;font-weight:600;">No se pudo leer el archivo RAR. Por favor comprima la carpeta en formato ZIP e intente de nuevo.</p>
          </template>
          <template v-else-if="errorMsg.includes('No such file') || errorMsg.includes('ruta especificada') || errorMsg.includes('WinError 3')">
            <div style="color:var(--error-400);font-size:.9rem;line-height:1.4;">
              <strong>Los nombres de archivos son demasiado largos para Windows.</strong><br><br>
              Solución: Ejecute como administrador en PowerShell:<br>
              <div style="margin:.5rem 0;padding:.5rem;background:rgba(0,0,0,0.15);border:1px solid rgba(255,255,255,0.1);border-radius:4px;user-select:all;font-family:monospace;font-size:0.8rem;">
                New-ItemProperty -Path 'HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem' -Name 'LongPathsEnabled' -Value 1 -PropertyType DWORD -Force
              </div>
              Luego reinicie el servidor.
            </div>
          </template>
          <template v-else>
            <p style="color:var(--error-400);white-space:pre-wrap;font-size:.9rem;">{{ errorMsg }}</p>
          </template>
          <button class="btn btn-secondary mt-4" @click="reset">Intentar de Nuevo</button>
        </div>
      </div>
    </main>

    <footer class="footer">
      <div class="container text-center">
        <p style="font-size:.7rem;color:var(--text-muted);">NexDoc v2.0 — Cloud-ready</p>
      </div>
    </footer>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { processDocuments, checkHealth } from './services/api.js'
import UploadForm from './components/UploadForm.vue'
import Progress from './components/Progress.vue'
import Results from './components/Results.vue'

export default {
  name: 'App',
  components: { UploadForm, Progress, Results },
  setup() {
    const view = ref('form')        // form | progress | results | error
    const results = ref(null)
    const errorMsg = ref('')
    const progressMsg = ref('')
    const backend = ref('offline')
    const backendLabel = ref('Verificando…')

    onMounted(async () => {
      try {
        await checkHealth()
        backend.value = 'online'
        backendLabel.value = 'Conectado'
      } catch {
        backend.value = 'offline'
        backendLabel.value = 'Desconectado'
      }
    })

    async function onSubmit(payload) {
      console.log('carpetas file:', payload?.carpetasZip?.name, payload?.carpetasZip?.size)
      view.value = 'progress'
      progressMsg.value = 'Subiendo archivos al servidor…'
      errorMsg.value = ''

      try {
        progressMsg.value = 'Procesando documentos. Esto puede tomar varios minutos…'
        const data = await processDocuments(payload)

        if (data.status === 'error') {
          errorMsg.value = (data.errors || []).join('\n') || 'Error desconocido'
          view.value = 'error'
        } else {
          results.value = data
          view.value = 'results'
        }
      } catch (err) {
        errorMsg.value =
          err.response?.data?.detail ||
          (err.response?.data?.errors || []).join('\n') ||
          err.message ||
          'Error de conexión'
        view.value = 'error'
      }
    }

    function reset() {
      view.value = 'form'
      results.value = null
      errorMsg.value = ''
    }

    return { view, results, errorMsg, progressMsg, backend, backendLabel, onSubmit, reset }
  },
}
</script>

<style scoped>
.app { min-height: 100vh; display: flex; flex-direction: column; }

.header {
  padding: 1.25rem 0;
  border-bottom: 1px solid var(--border-color);
  background: rgba(6, 10, 20, 0.85);
  backdrop-filter: blur(18px);
  position: sticky; top: 0; z-index: 100;
}
.header-inner { display: flex; align-items: center; justify-content: space-between; }
.logo { display: flex; align-items: center; gap: .875rem; }
.logo-title { font-size: 1.35rem; }
.logo-sub { font-size: .75rem; color: var(--text-muted); margin-top: .1rem; }

.header-pill {
  display: flex; align-items: center; gap: .45rem;
  padding: .4rem .85rem;
  background: var(--bg-glass);
  border: 1px solid var(--border-color);
  border-radius: 100px;
}
.dot { width: 7px; height: 7px; border-radius: 50%; }
.dot.online { background: var(--success-400); box-shadow: 0 0 8px rgba(74,222,128,.35); }
.dot.offline { background: var(--error-400); animation: pulse 2s infinite; }
.dot-text { font-size: .7rem; font-weight: 600; color: var(--text-muted); }

.main { flex: 1; padding: 2.5rem 0; }

.footer { padding: 1.25rem 0; border-top: 1px solid var(--border-color); }
</style>
