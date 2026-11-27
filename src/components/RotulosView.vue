<template>
  <div>
  <!-- 1. Elegir carpeta -->
  <section v-if="stage === 'pick'" class="rot container container--narrow">
    <header class="hero rise">
      <p class="eyebrow">Entrega de títulos</p>
      <h1 class="large-title">Rótulos para cajas y carpetas</h1>
      <p class="subhead">
        Lee el nombre del beneficiario en el RESUELVE de cada resolución y arma el Excel listo para imprimir.
      </p>
    </header>

    <div
      class="drop rise"
      style="--i: 1"
      :class="{ 'is-drag': dragging }"
      role="button"
      tabindex="0"
      aria-label="Elegir la carpeta de la entrega de títulos"
      @click="pickFolder"
      @keydown.enter.prevent="pickFolder"
      @keydown.space.prevent="pickFolder"
      @dragenter.prevent="dragging = true"
      @dragover.prevent
      @dragleave.prevent="dragging = false"
      @drop.prevent="onDrop"
    >
      <span class="tile tile--lg tile--orange">
        <span v-if="reading" class="spinner" />
        <PhFolderOpen v-else :size="26" weight="fill" />
      </span>
      <p class="title-3">{{ reading ? 'Leyendo la carpeta…' : dragging ? 'Suelte la carpeta aquí' : 'Elegir carpeta' }}</p>
      <p class="footnote">
        Arrástrela aquí o pulse para buscarla, p. ej. <b>ENTREGA DE TITULOS</b>.
        Solo se suben las resoluciones: los planos y las copias exentas se quedan en su equipo.
      </p>
      <input ref="fallbackInput" type="file" class="sr-only" webkitdirectory multiple tabindex="-1" @change="onFallback" />
    </div>

    <div class="block rise" style="--i: 2">
      <p class="group-label">Cómo se arma cada rótulo</p>
      <div class="group">
        <div v-for="c in CASES" :key="c.title" class="row row--icon">
          <span class="tile" :class="`tile--${c.tone}`"><component :is="c.icon" :size="19" weight="fill" /></span>
          <span class="row-text">
            <span class="row-title">{{ c.title }}</span>
            <span class="row-sub mono">{{ c.example }}</span>
          </span>
        </div>
      </div>
    </div>
  </section>

  <!-- 2. Progreso -->
  <Progress v-else-if="stage === 'progress'" :job="job" :started-at="startedAt" />

  <!-- 3. Revisión -->
  <section v-else class="rot container">
    <header class="review-head rise">
      <div>
        <p class="eyebrow">{{ nombre }}</p>
        <h1 class="large-title">
          {{ pending ? `${pending} ${pending === 1 ? 'observación pendiente' : 'observaciones pendientes'}` : 'Todo revisado' }}
        </h1>
        <p class="subhead">
          {{ printable }} rótulos en {{ categorias.length }} {{ categorias.length === 1 ? 'categoría' : 'categorías' }}
          <template v-if="omitted"> · {{ omitted }} {{ omitted === 1 ? 'omitida' : 'omitidas' }}</template>
        </p>
      </div>
      <div class="head-actions">
        <button
          v-for="f in FORMATS"
          :key="f.key"
          class="btn btn--lg"
          :class="f.primary ? 'btn--primary' : 'btn--tinted'"
          type="button"
          :disabled="!canGenerate || !!generating"
          @click="generate(f)"
        >
          <span v-if="generating === f.key" class="spinner" />
          <component :is="f.icon" v-else :size="19" weight="fill" />
          {{ f.label }}
        </button>
        <button class="btn btn--secondary btn--lg" type="button" @click="reset">
          <PhArrowCounterClockwise :size="18" weight="bold" /> Otra carpeta
        </button>
      </div>
    </header>
    <p v-if="pending" class="footnote gate rise">
      <PhInfo :size="15" weight="fill" /> Revise cada observación para poder descargar los rótulos.
    </p>

    <!-- Observaciones -->
    <div v-for="(g, gi) in groups" :key="g.key" class="block rise" :style="{ '--i': gi + 1 }">
      <div class="group-head">
        <p class="group-label">
          {{ g.title }} <span class="tabular">({{ g.items.length }})</span>
          <span v-if="g.sub" class="group-sub"> · {{ g.sub }}</span>
        </p>
        <button
          v-if="g.bulk && g.items.some((i) => i.estado === 'pendiente')"
          type="button"
          class="btn btn--plain btn--sm"
          @click="acceptAll(g)"
        >
          <PhChecks :size="15" weight="bold" /> Marcar todas como correctas
        </button>
      </div>
      <div class="group">
        <article v-for="it in g.items" :key="it.id" class="obs" :class="`is-${it.estado}`">
          <span class="tile" :class="`tile--${it.estado === 'pendiente' ? g.tone : it.estado === 'ok' ? 'green' : 'gray'}`">
            <PhCheck v-if="it.estado === 'ok'" :size="18" weight="bold" />
            <PhProhibit v-else-if="it.estado === 'omitida'" :size="18" weight="bold" />
            <component :is="g.icon" v-else :size="19" weight="fill" />
          </span>
          <div class="obs-body">
            <p class="obs-folder">
              <span class="badge badge--gray">{{ it.categoria }}</span>
              {{ it.carpeta }}
            </p>
            <p v-for="(o, oi) in it.observaciones" :key="oi" class="row-sub">{{ o.detalle }}</p>
            <p class="obs-label" :class="{ 'is-empty': !it.rotulo }">{{ it.rotulo || 'Sin rótulo' }}</p>
            <div v-if="it.original" class="change">
              <PhFilePdf v-if="it.archivo" :size="15" weight="fill" class="change-icon" />
              <PhPencilSimple v-else :size="15" weight="fill" class="change-icon" />
              <span class="change-text">{{ it.archivo || 'Nombres escritos a mano' }}</span>
              <button
                type="button"
                class="btn btn--plain btn--sm change-undo"
                :aria-label="`Quitar ${it.archivo || 'los nombres escritos'} y volver a lo que leyó el sistema`"
                @click="restore(it)"
              >
                <PhX :size="13" weight="bold" /> Quitar
              </button>
            </div>

            <div class="obs-actions">
              <template v-if="it.estado === 'pendiente'">
                <button v-if="it.rotulo" type="button" class="btn btn--tinted btn--sm" @click="setEstado(it, 'ok')">
                  <PhCheck :size="14" weight="bold" /> Está bien
                </button>
                <button type="button" class="btn btn--secondary btn--sm" :disabled="busyId === it.id" @click="askResolution(it)">
                  <span v-if="busyId === it.id" class="spinner" />
                  <PhUploadSimple v-else :size="14" weight="bold" />
                  {{ it.rotulo ? 'Subir otra resolución' : 'Subir resolución' }}
                </button>
                <button type="button" class="btn btn--secondary btn--sm" @click="openEditor(it)">
                  <PhPencilSimple :size="14" weight="bold" /> {{ it.rotulo ? 'Editar' : 'Escribir nombres' }}
                </button>
                <button v-if="!it.rotulo" type="button" class="btn btn--plain btn--sm" @click="setEstado(it, 'omitida')">
                  Omitir
                </button>
              </template>
              <template v-else>
                <span class="badge" :class="it.estado === 'ok' ? 'badge--green' : 'badge--gray'">
                  {{ it.estado === 'ok' ? 'Revisada' : 'Omitida' }}
                </span>
                <button type="button" class="btn btn--plain btn--sm" @click="setEstado(it, 'pendiente')">Deshacer</button>
                <template v-if="it.estado === 'ok'">
                  <button type="button" class="btn btn--plain btn--sm" :disabled="busyId === it.id" @click="askResolution(it)">
                    <span v-if="busyId === it.id" class="spinner" /> Subir otra resolución
                  </button>
                  <button type="button" class="btn btn--plain btn--sm" @click="openEditor(it)">Editar</button>
                </template>
              </template>
            </div>
          </div>
        </article>
      </div>
    </div>

    <div v-if="!groups.length" class="block rise" style="--i: 1">
      <div class="group">
        <div class="row row--icon">
          <span class="tile tile--green"><PhSealCheck :size="19" weight="fill" /></span>
          <span class="row-text">
            <span class="row-title">Sin observaciones</span>
            <span class="row-sub">Todas las resoluciones coinciden con sus carpetas.</span>
          </span>
        </div>
      </div>
    </div>

    <!-- Todos los rótulos -->
    <details class="block all rise" :style="{ '--i': groups.length + 1 }">
      <summary class="group-label all-summary">
        <PhCaretRight :size="13" weight="bold" class="caret" /> Todos los rótulos ({{ items.length }})
      </summary>
      <div v-for="cat in categorias" :key="cat.name" class="cat">
        <p class="group-label">{{ cat.name }} <span class="tabular">({{ cat.items.length }})</span></p>
        <div class="group">
          <div v-for="it in cat.items" :key="it.id" class="row all-row" :class="{ 'is-omitida': it.estado === 'omitida' }">
            <span class="row-text">
              <span class="row-title">{{ it.rotulo || '—' }}</span>
              <span class="row-sub">{{ it.carpeta }}</span>
            </span>
            <span v-if="it.estado === 'pendiente'" class="badge badge--orange">Pendiente</span>
            <span v-else-if="it.estado === 'omitida'" class="badge badge--gray">Omitida</span>
            <button
              v-if="it.original"
              type="button"
              class="icon-btn"
              :aria-label="`Quitar el cambio de ${it.carpeta}`"
              title="Quitar el cambio"
              @click="restore(it)"
            >
              <PhArrowCounterClockwise :size="16" />
            </button>
            <button type="button" class="icon-btn" :aria-label="`Editar rótulo de ${it.carpeta}`" @click="openEditor(it)">
              <PhPencilSimple :size="16" />
            </button>
          </div>
        </div>
      </div>
    </details>

    <input ref="resInput" type="file" class="sr-only" accept=".pdf" tabindex="-1" @change="onResolution" />
  </section>

  <!-- Editor de nombres -->
  <BaseModal
    v-model:open="editorOpen"
    :icon="draft.tipo === 'municipio' ? PhBuildings : PhUser"
    tone="blue"
    title="Nombres del rótulo"
    :subtitle="editTarget?.carpeta || ''"
    size="md"
    sound=""
  >
    <SegmentedControl v-model="draft.tipo" :options="TIPO_OPTIONS" />
    <div class="editor">
      <template v-if="draft.tipo === 'persona'">
        <label v-for="(n, i) in draft.titulares" :key="i" class="ed-field">
          <span class="footnote">{{ i === 0 ? 'Titular' : i === 1 ? 'Cónyuge (opcional)' : `Persona ${i + 1}` }}</span>
          <span class="ed-line">
            <input v-model="draft.titulares[i]" class="field upper" type="text" autocomplete="off" />
            <button v-if="i >= 2" type="button" class="icon-btn" aria-label="Quitar persona" @click="draft.titulares.splice(i, 1)">
              <PhX :size="15" />
            </button>
          </span>
        </label>
        <button type="button" class="btn btn--plain btn--sm add" @click="draft.titulares.push('')">
          <PhPlus :size="14" weight="bold" /> Agregar persona
        </button>
      </template>
      <template v-else>
        <label class="ed-field">
          <span class="footnote">Municipio</span>
          <input v-model="draft.municipio" class="field upper" type="text" placeholder="MUNICIPIO DEL TAMBO" autocomplete="off" />
        </label>
        <label class="ed-field">
          <span class="footnote">Predio</span>
          <input v-model="draft.predio" class="field upper" type="text" autocomplete="off" />
        </label>
      </template>
      <p class="footnote">Así quedará:</p>
      <p class="obs-label preview">{{ draftRotulo || '—' }}</p>
    </div>
    <template #footer>
      <button class="btn btn--secondary" type="button" @click="editorOpen = false">Cancelar</button>
      <button class="btn btn--primary" type="button" :disabled="!draftRotulo" @click="saveEditor">Guardar</button>
    </template>
  </BaseModal>
  </div>
</template>

<script setup>
import { ref, computed, onBeforeUnmount, toRaw } from 'vue'
import {
  PhFolderOpen, PhUser, PhUsers, PhBuildings, PhCheck, PhChecks, PhProhibit, PhUploadSimple, PhPencilSimple,
  PhDownloadSimple, PhArrowCounterClockwise, PhFileX, PhArrowsLeftRight, PhIdentificationCard, PhFiles,
  PhArrowClockwise, PhScissors, PhSealCheck, PhCaretRight, PhInfo, PhPlus, PhX, PhFilePdf, PhMicrosoftExcelLogo,
} from '@phosphor-icons/vue'
import Progress from './Progress.vue'
import BaseModal from './ui/BaseModal.vue'
import SegmentedControl from './ui/SegmentedControl.vue'
import { scanRotulos, parseRotulo, exportRotulos, fetchProgress, newJobId } from '../services/api.js'
import { fromDirectoryHandle, fromEntry, fromFileList, collectCarpetas } from '../services/folderTree.js'
import { toast } from '../composables/useToast.js'

const CASES = [
  { title: 'Una persona', example: 'ANA LIGIA GUTIERREZ GUTIERREZ', icon: PhUser, tone: 'blue' },
  { title: 'Con cónyuge', example: 'ARNULIO RUIZ GALINDEZ/DEYA SOLANO LASSO', icon: PhUsers, tone: 'indigo' },
  { title: 'Bien de uso público', example: 'MUNICIPIO DEL TAMBO/NOMBRE DEL PREDIO', icon: PhBuildings, tone: 'teal' },
]
const FORMATS = [
  { key: 'xlsx', label: 'Descargar Excel', name: 'Excel', icon: PhMicrosoftExcelLogo, primary: true },
  { key: 'pdf', label: 'Descargar PDF', name: 'PDF', icon: PhFilePdf },
]
const TIPO_OPTIONS = [
  { value: 'persona', label: 'Persona' },
  { value: 'municipio', label: 'Municipio' },
]
const PHASES = [
  { key: 'upload', label: 'Subiendo resoluciones' },
  { key: 'read', label: 'Leyendo resoluciones' },
]
// Most serious first: an item is listed under the first group one of its observations matches.
const GROUPS = [
  { key: 'sin', title: 'Sin nombre', sub: 'carpetas vacías, sin resolución o ilegibles', tone: 'red', icon: PhFileX,
    match: (o) => ['VACIA', 'SIN_RESOLUCION', 'ILEGIBLE'].includes(o.tipo) },
  { key: 'archivo', title: 'Posible archivo equivocado', tone: 'red', icon: PhArrowsLeftRight,
    match: (o) => o.tipo === 'NO_COINCIDE' && o.nivel === 'archivo' },
  { key: 'distinto', title: 'Nombre distinto al de la carpeta', sub: 'el rótulo usa el de la resolución', tone: 'orange', icon: PhIdentificationCard, bulk: true,
    match: (o) => o.tipo === 'NO_COINCIDE' },
  { key: 'varias', title: 'Varias resoluciones', tone: 'orange', icon: PhFiles, match: (o) => o.tipo === 'VARIAS' },
  { key: 'correccion', title: 'Con resolución de corrección', tone: 'indigo', icon: PhArrowClockwise, bulk: true,
    match: (o) => o.tipo === 'CORRECCION' },
  { key: 'abreviado', title: 'Predio resumido', tone: 'blue', icon: PhScissors, bulk: true, match: (o) => o.tipo === 'ABREVIADO' },
]

const stage = ref('pick') // pick | progress | review
const nombre = ref('')
const items = ref([])
const job = ref(null)
const startedAt = ref(Date.now())
const dragging = ref(false)
const reading = ref(false)
const generating = ref('') // format being generated, '' when idle
const busyId = ref(null)
const fallbackInput = ref(null)
const resInput = ref(null)
let resTarget = null

/* ── Elegir carpeta ─────────────────────────────────────────────────── */
async function pickFolder() {
  if (reading.value) return
  if (!window.showDirectoryPicker) return fallbackInput.value?.click()
  let handle
  try {
    handle = await window.showDirectoryPicker({ mode: 'read' })
  } catch (e) {
    if (e.name !== 'AbortError') toast('error', 'No se pudo abrir la carpeta', e.message)
    return
  }
  await readTree(() => fromDirectoryHandle(handle))
}

async function onDrop(e) {
  dragging.value = false
  // must be taken synchronously, before any await
  const entry = e.dataTransfer?.items?.[0]?.webkitGetAsEntry?.()
  if (!entry?.isDirectory) {
    toast('warning', 'Arrastre una carpeta', 'Suelte la carpeta de la entrega, no archivos sueltos.')
    return
  }
  await readTree(() => fromEntry(entry))
}

function onFallback(e) {
  const files = [...(e.target.files || [])] // FileList is live: clearing value empties it
  e.target.value = ''
  if (files.length) readTree(async () => fromFileList(files))
}

async function readTree(load) {
  reading.value = true
  try {
    const root = await load()
    await scan(root)
  } catch (e) {
    toast('error', 'No se pudo leer la carpeta', e.message)
  } finally {
    reading.value = false
  }
}

/* ── Escaneo ────────────────────────────────────────────────────────── */
let pollTimer = null
const stopPolling = () => {
  clearInterval(pollTimer)
  pollTimer = null
}

async function scan(root) {
  const carpetas = collectCarpetas(root)
  if (!carpetas.length) {
    toast('warning', 'No encontré carpetas de participantes', 'Elija la carpeta de la entrega o de una categoría.')
    return
  }
  const files = []
  const manifest = carpetas.map((c) => ({
    id: c.id,
    carpeta: c.carpeta,
    vacia: c.vacia,
    files: c.pdfs.map((f) => files.push(f) - 1),
  }))
  const meta = Object.fromEntries(carpetas.map((c) => [c.id, c]))

  nombre.value = root.name
  const jobId = newJobId()
  startedAt.value = Date.now()
  job.value = { phases: PHASES, phase: 'upload', percent: 0, message: `${files.length} PDF de ${carpetas.length} carpetas` }
  stage.value = 'progress'
  window.scrollTo({ top: 0 })
  pollTimer = setInterval(async () => {
    try {
      const data = await fetchProgress(jobId)
      if (data.status !== 'unknown' && data.phase !== 'upload') {
        job.value = { ...data, percent: Math.max(data.percent || 0, job.value?.percent || 0) }
      }
    } catch {
      /* a failed poll is not fatal */
    }
  }, 1200)

  try {
    const data = await scanRotulos({
      carpetas: manifest,
      files,
      jobId,
      onUploadProgress: (ev) => {
        if (job.value?.phase === 'upload' && ev.total) {
          job.value = { ...job.value, percent: Math.round((ev.loaded / ev.total) * 30) }
        }
      },
    })
    items.value = data.items.map((it) => {
      const m = meta[it.id]
      const item = { ...it, categoria: m.categoria, responsable: m.responsable, estado: it.observaciones.length ? 'pendiente' : 'ok', archivo: '', original: null }
      item.grupo = groupOf(item)
      return item
    })
    stage.value = 'review'
    const n = items.value.filter((i) => i.estado === 'pendiente').length
    toast(n ? 'warning' : 'success', 'Resoluciones leídas', n ? `${n} observaciones para revisar` : `${items.value.length} rótulos listos`)
  } catch (e) {
    stage.value = 'pick'
    toast('error', 'No se pudieron leer las resoluciones', e.response?.data?.detail || e.message)
  } finally {
    stopPolling()
  }
}

function groupOf(item) {
  for (const g of GROUPS) if (item.observaciones.some(g.match)) return g.key
  return ''
}

/* ── Revisión ───────────────────────────────────────────────────────── */
const groups = computed(() =>
  GROUPS.map((g) => ({ ...g, items: items.value.filter((i) => i.grupo === g.key) })).filter((g) => g.items.length)
)
const pending = computed(() => items.value.filter((i) => i.estado === 'pendiente').length)
const omitted = computed(() => items.value.filter((i) => i.estado === 'omitida').length)
const printable = computed(() => items.value.filter((i) => i.estado !== 'omitida' && i.rotulo).length)
const canGenerate = computed(() => !pending.value && printable.value > 0)
const categorias = computed(() => {
  const map = new Map()
  for (const it of items.value) {
    if (!map.has(it.categoria)) map.set(it.categoria, [])
    map.get(it.categoria).push(it)
  }
  return [...map].sort(([a], [b]) => a.localeCompare(b, 'es')).map(([name, list]) => ({ name, items: list }))
})

function setEstado(it, estado) {
  it.estado = estado
}

/* What the scan read, kept on the first change so it can always be put back. */
const READ_FIELDS = ['tipo', 'titulares', 'municipio', 'predio', 'rotulo', 'observaciones']
function keepOriginal(it) {
  if (!it.original) it.original = Object.fromEntries(READ_FIELDS.map((k) => [k, structuredClone(toRaw(it[k]))]))
}

function restore(it) {
  if (!it.original) return
  Object.assign(it, it.original, { estado: it.original.observaciones.length ? 'pendiente' : 'ok', archivo: '', original: null })
  toast('info', 'Cambio quitado', it.rotulo || it.carpeta, { duration: 2400 })
}

function acceptAll(g) {
  g.items.filter((i) => i.estado === 'pendiente' && i.rotulo).forEach((i) => (i.estado = 'ok'))
}

function askResolution(it) {
  resTarget = it
  resInput.value?.click()
}

async function onResolution(e) {
  const file = e.target.files?.[0]
  e.target.value = ''
  const it = resTarget
  if (!file || !it) return
  busyId.value = it.id
  try {
    const r = await parseRotulo(file, it.carpeta)
    keepOriginal(it)
    Object.assign(it, {
      tipo: r.tipo,
      titulares: r.titulares,
      municipio: r.municipio,
      predio: r.predio,
      rotulo: r.rotulo,
      observaciones: r.observaciones,
      estado: r.observaciones.length ? 'pendiente' : 'ok',
      archivo: file.name,
    })
    if (r.observaciones.length) toast('warning', 'La nueva resolución también tiene observaciones', r.observaciones[0].detalle)
    else toast('success', 'Resolución leída', r.rotulo, { duration: 2400 })
  } catch (err) {
    toast('error', 'No se pudo leer la resolución', err.response?.data?.detail || err.message)
  } finally {
    busyId.value = null
  }
}

/* ── Editor ─────────────────────────────────────────────────────────── */
const editorOpen = ref(false)
const editTarget = ref(null)
const draft = ref({ tipo: 'persona', titulares: ['', ''], municipio: '', predio: '' })
const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim().toUpperCase()

const draftRotulo = computed(() => {
  const d = draft.value
  if (d.tipo === 'municipio') {
    const m = clean(d.municipio)
    const p = clean(d.predio)
    return m ? (p ? `${m}/${p}` : m) : ''
  }
  return d.titulares.map(clean).filter(Boolean).join('/')
})

function openEditor(it) {
  editTarget.value = it
  const titulares = [...(it.titulares || [])]
  while (titulares.length < 2) titulares.push('')
  draft.value = { tipo: it.tipo || 'persona', titulares, municipio: it.municipio || '', predio: it.predio || '' }
  editorOpen.value = true
}

function saveEditor() {
  const it = editTarget.value
  const d = draft.value
  if (!it || !draftRotulo.value) return
  keepOriginal(it)
  Object.assign(it, {
    tipo: d.tipo,
    titulares: d.tipo === 'persona' ? d.titulares.map(clean).filter(Boolean) : [],
    municipio: d.tipo === 'municipio' ? clean(d.municipio) : '',
    predio: d.tipo === 'municipio' ? clean(d.predio) : '',
    rotulo: draftRotulo.value,
    estado: 'ok',
    archivo: '',
  })
  editorOpen.value = false
}

/* ── Descarga ───────────────────────────────────────────────────────── */
async function generate(f) {
  generating.value = f.key
  try {
    const rows = items.value
      .filter((i) => i.estado !== 'omitida' && i.rotulo)
      .map(({ categoria, responsable, carpeta, rotulo }) => ({ categoria, responsable, carpeta, rotulo }))
    const blob = await exportRotulos(f.key, nombre.value, rows)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ROTULOS_${nombre.value.toUpperCase()}.${f.key}`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 10000)
    toast('success', `${f.name} generado`, `${rows.length} rótulos`)
  } catch (e) {
    let detail = e.message
    // the error body is a Blob because of responseType: 'blob'
    try { detail = JSON.parse(await e.response.data.text()).detail || detail } catch { /* keep message */ }
    toast('error', `No se pudo generar el ${f.name}`, detail)
  } finally {
    generating.value = ''
  }
}

function reset() {
  stopPolling()
  items.value = []
  job.value = null
  nombre.value = ''
  stage.value = 'pick'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onBeforeUnmount(stopPolling)
</script>

<style scoped>
.rot { padding-top: 40px; padding-bottom: 72px; }
.hero { margin-bottom: 24px; }
.hero .subhead { margin-top: 8px; }
.block { margin-top: 28px; }

.drop {
  display: grid;
  justify-items: center;
  gap: 8px;
  padding: 36px 24px;
  text-align: center;
  border-radius: var(--r-lg);
  border: 1.5px dashed var(--separator);
  background: var(--bg-grouped);
  cursor: pointer;
  transition: border-color var(--dur-fast) ease, background-color var(--dur-fast) ease;
}
.drop .footnote { max-width: 440px; }
.drop.is-drag,
.drop:focus-visible { border-color: var(--accent); background: var(--accent-soft); outline: none; }
@media (hover: hover) and (pointer: fine) {
  .drop:hover { border-color: var(--accent); }
}

.review-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
}
.review-head .subhead { margin-top: 6px; }
.head-actions { display: flex; flex-wrap: wrap; gap: 10px; }
.gate { display: flex; align-items: center; gap: 6px; margin-top: 12px; }

.group-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.group-head .group-label { padding-bottom: 8px; }
.group-sub { font-weight: 400; }

.obs { display: flex; gap: 14px; padding: 14px 16px; --sep-inset: 66px; transition: opacity var(--dur-fast) ease; }
.obs.is-ok .obs-body > .row-sub,
.obs.is-omitida .obs-body > .row-sub { opacity: 0.6; }
.obs.is-omitida .obs-label { text-decoration: line-through; opacity: 0.5; }
.obs-body { flex: 1; min-width: 0; display: grid; gap: 4px; }
.obs-folder { font-size: 15px; font-weight: 560; letter-spacing: -0.012em; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; overflow-wrap: anywhere; }
.obs-label {
  margin-top: 4px;
  padding: 8px 12px;
  border-radius: var(--r-sm);
  background: var(--bg-inset);
  font-weight: 700;
  font-size: 15px;
  letter-spacing: 0.01em;
  overflow-wrap: anywhere;
}
.obs-label.is-empty { color: var(--text-3); font-weight: 500; }
.change {
  display: flex;
  align-items: center;
  gap: 6px;
  justify-self: start;
  max-width: 100%;
  padding: 2px 2px 2px 10px;
  border-radius: var(--r-full);
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 13px;
}
.change-icon { flex: none; }
.change-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.change-undo { flex: none; height: 26px; }
.obs-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 6px; }

.all-summary { display: flex; align-items: center; gap: 6px; cursor: pointer; list-style: none; }
.all-summary::-webkit-details-marker { display: none; }
.all .caret { transition: transform var(--dur-fast) ease; }
.all[open] .caret { transform: rotate(90deg); }
.cat { margin-top: 16px; }
.all-row.is-omitida .row-title { text-decoration: line-through; color: var(--text-3); }
.all-row .row-title { overflow-wrap: anywhere; }

.editor { display: grid; gap: 12px; margin-top: 16px; }
.ed-field { display: grid; gap: 6px; }
.ed-line { display: flex; gap: 6px; align-items: center; }
.upper { text-transform: uppercase; }
.add { justify-self: start; }
.preview { margin-top: 0; }

@media (max-width: 560px) {
  .rot { padding-top: 24px; }
  .head-actions, .head-actions .btn { width: 100%; }
}
</style>
