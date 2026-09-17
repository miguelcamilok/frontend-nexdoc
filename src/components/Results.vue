<template>
  <section class="results container">
    <!-- Hero -->
    <header class="hero rise">
      <div class="tile tile--lg hero-tile" :class="`tile--${outcome.tone}`">
        <component :is="outcome.icon" :size="28" weight="fill" />
      </div>
      <div class="hero-text">
        <p class="eyebrow">{{ entregaLabel }}</p>
        <h1 class="large-title">{{ outcome.title }}</h1>
        <p class="subhead">
          {{ data.matched }} de {{ data.total_participants }} participantes procesados
          <template v-if="isBatch && municipiosList.length"> en {{ municipiosList.length }} municipios</template>
        </p>
      </div>
      <div class="hero-actions">
        <a v-if="data.download_url" :href="data.download_url" class="btn btn--primary btn--lg" download @click="onDownload">
          <PhDownloadSimple :size="19" weight="bold" /> Descargar resultado
        </a>
        <button class="btn btn--secondary btn--lg" type="button" @click="$emit('reset')">
          <PhArrowCounterClockwise :size="18" weight="bold" /> Nuevo
        </button>
      </div>
    </header>

    <!-- Stats -->
    <div class="stats">
      <div v-for="(s, i) in stats" :key="s.label" class="stat rise" :style="{ '--i': i + 1 }">
        <div class="stat-top">
          <span class="stat-label">{{ s.label }}</span>
          <component :is="s.icon" :size="18" weight="fill" :class="`c-${s.tone}`" />
        </div>
        <span class="stat-value tabular">{{ s.value }}</span>
      </div>
    </div>

    <div class="columns">
      <!-- Review -->
      <div class="block rise" style="--i: 3">
        <p class="group-label">Para revisar</p>
        <div class="group">
          <button
            v-for="r in reviewRows"
            :key="r.key"
            type="button"
            class="row row--icon"
            @click="openList(r.key)"
          >
            <span class="tile" :class="`tile--${r.tone}`"><component :is="r.icon" :size="19" weight="fill" /></span>
            <span class="row-text">
              <span class="row-title">{{ r.title }}</span>
              <span class="row-sub">{{ r.sub }}</span>
            </span>
            <span class="count tabular">{{ r.count }}</span>
            <PhCaretRight :size="14" weight="bold" class="caret" />
          </button>
          <div v-if="!reviewRows.length" class="row row--icon">
            <span class="tile tile--green"><PhSealCheck :size="19" weight="fill" /></span>
            <span class="row-text">
              <span class="row-title">Sin observaciones</span>
              <span class="row-sub">No hubo advertencias, errores ni carpetas sobrantes.</span>
            </span>
          </div>
        </div>
      </div>

      <!-- Municipios -->
      <div v-if="isBatch && municipiosList.length" class="block rise" style="--i: 4">
        <p class="group-label">Municipios</p>
        <div class="group">
          <button
            v-for="m in municipiosList"
            :key="m.municipio"
            type="button"
            class="row row--icon"
            @click="municipioOpen = m"
          >
            <span class="tile" :class="`tile--${munTone(m.status)}`"><PhMapPin :size="19" weight="fill" /></span>
            <span class="row-text">
              <span class="row-title">{{ m.municipio }}</span>
              <span class="row-sub">{{ munSub(m) }}</span>
            </span>
            <span class="badge" :class="`badge--${munTone(m.status)}`">{{ munLabel(m.status) }}</span>
            <PhCaretRight :size="14" weight="bold" class="caret" />
          </button>
        </div>
      </div>
    </div>

    <!-- Participants -->
    <div class="block rise" style="--i: 5">
      <div class="table-head">
        <p class="title-3">Participantes</p>
        <div class="toolbar">
          <label class="search">
            <PhMagnifyingGlass :size="16" />
            <input v-model="query" class="field" type="search" placeholder="Buscar nombre, cédula o predio" />
          </label>
          <SegmentedControl v-model="filter" :options="filterOptions" small />
        </div>
      </div>

      <div class="group table-group">
        <div class="table-scroll">
          <table class="table">
            <thead>
              <tr>
                <th>N°</th>
                <th v-if="isBatch">Municipio</th>
                <th>Nombre</th>
                <th>Cédula</th>
                <th>Predio</th>
                <th>Estado</th>
                <th>Ruta jurídica</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(d, i) in pageRows"
                :key="`${d.municipio}-${d.index}-${i}`"
                class="is-clickable"
                tabindex="0"
                @click="detail = d"
                @keydown.enter="detail = d"
              >
                <td class="muted tabular">{{ d.n_carpeta || '—' }}</td>
                <td v-if="isBatch" class="muted">{{ d.municipio }}</td>
                <td class="strong">{{ d.nombre }}</td>
                <td class="tabular">{{ d.cedula }}</td>
                <td class="muted">{{ d.predio }}</td>
                <td><span class="badge" :class="`badge--${statusMeta(d.status).tone}`">{{ statusMeta(d.status).label }}</span></td>
                <td class="muted">{{ d.ruta_juridica_final || '—' }}</td>
              </tr>
            </tbody>
          </table>

          <div v-if="!filteredRows.length" class="empty">
            <PhMagnifyingGlass :size="28" />
            <p class="title-3">Sin resultados</p>
            <p class="footnote">Pruebe con otro filtro o término de búsqueda.</p>
          </div>
        </div>
        <div v-if="filteredRows.length > limit" class="more">
          <button class="btn btn--plain btn--sm" type="button" @click="limit += 100">
            Mostrar más ({{ filteredRows.length - limit }} restantes)
          </button>
        </div>
      </div>
    </div>

    <!-- Participant detail -->
    <BaseModal
      :open="!!detail"
      :icon="detail ? statusMeta(detail.status).icon : null"
      :tone="detail ? statusMeta(detail.status).tone : 'blue'"
      :title="detail?.nombre || ''"
      :subtitle="detail ? statusMeta(detail.status).description : ''"
      @update:open="(v) => !v && (detail = null)"
    >
      <div v-if="detail" class="group inset">
        <div v-for="f in detailFields" :key="f.label" class="row kv">
          <span class="kv-key">{{ f.label }}</span>
          <span class="kv-val" :class="{ mono: f.mono }">{{ f.value }}</span>
        </div>
      </div>
      <template #footer>
        <button class="btn btn--primary" type="button" @click="detail = null">Listo</button>
      </template>
    </BaseModal>

    <!-- Municipio detail -->
    <BaseModal
      :open="!!municipioOpen"
      :icon="PhMapPin"
      :tone="municipioOpen ? munTone(municipioOpen.status) : 'blue'"
      :title="municipioOpen?.municipio || ''"
      :subtitle="municipioOpen ? munLabel(municipioOpen.status) : ''"
      @update:open="(v) => !v && (municipioOpen = null)"
    >
      <template v-if="municipioOpen">
        <div class="mini-stats">
          <div><span class="tabular">{{ municipioOpen.total_participants }}</span><small>Total</small></div>
          <div><span class="tabular c-green">{{ municipioOpen.matched }}</span><small>Procesados</small></div>
          <div><span class="tabular c-orange">{{ municipioOpen.unmatched }}</span><small>Sin carpeta</small></div>
          <div><span class="tabular c-indigo">{{ municipioOpen.skipped || 0 }}</span><small>En verde</small></div>
        </div>
        <p class="group-label sub-label">Carpetas de origen</p>
        <div class="chips">
          <span v-for="c in municipioOpen.carpetas_origen || []" :key="c" class="chip mono">{{ c }}</span>
        </div>
        <template v-if="municipioOpen.inventario">
          <p class="group-label sub-label">Excel actualizados</p>
          <div class="group inset">
            <div class="row row--icon">
              <span class="tile tile--teal"><PhTable :size="18" weight="fill" /></span>
              <span class="row-text row-sub mono">{{ municipioOpen.inventario }}</span>
            </div>
            <div class="row row--icon">
              <span class="tile tile--indigo"><PhListChecks :size="18" weight="fill" /></span>
              <span class="row-text row-sub mono">{{ municipioOpen.checklist }}</span>
            </div>
          </div>
        </template>
        <p v-for="(e, i) in municipioOpen.errors || []" :key="i" class="footnote c-red err-line">{{ e }}</p>
      </template>
      <template #footer>
        <button class="btn btn--secondary" type="button" @click="showMunicipioRows">Ver participantes</button>
        <button class="btn btn--primary" type="button" @click="municipioOpen = null">Listo</button>
      </template>
    </BaseModal>

    <!-- Lists: warnings / errors / orphans / unresolved -->
    <BaseModal
      :open="!!listKey"
      :icon="activeList?.icon"
      :tone="activeList?.tone || 'blue'"
      :title="activeList?.title || ''"
      :subtitle="activeList?.sub || ''"
      :sound="listKey === 'errors' ? 'error' : 'pop'"
      size="lg"
      @update:open="(v) => !v && (listKey = '')"
    >
      <label v-if="(activeList?.items.length || 0) > 6" class="search list-search">
        <PhMagnifyingGlass :size="16" />
        <input v-model="listQuery" class="field" type="search" placeholder="Filtrar" />
      </label>
      <ul class="group inset list">
        <li v-for="(it, i) in listItems" :key="i" class="row list-row">
          <span class="row-text">
            <span class="row-title list-title">{{ it.title }}</span>
            <span v-if="it.sub" class="row-sub">{{ it.sub }}</span>
          </span>
          <span v-if="it.badge" class="badge" :class="`badge--${it.badgeTone || 'gray'}`">{{ it.badge }}</span>
        </li>
        <li v-if="!listItems.length" class="row"><span class="row-sub">Nada coincide con el filtro.</span></li>
      </ul>
      <template #footer>
        <button class="btn btn--secondary" type="button" @click="copyList">
          <PhCopy :size="16" /> Copiar
        </button>
        <button class="btn btn--primary" type="button" @click="listKey = ''">Listo</button>
      </template>
    </BaseModal>
  </section>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import {
  PhDownloadSimple, PhArrowCounterClockwise, PhCheckCircle, PhWarningCircle, PhXCircle,
  PhUsers, PhFolderOpen, PhFolderSimpleDashed, PhPaintBucket, PhSignpost, PhWarning,
  PhCaretRight, PhSealCheck, PhMapPin, PhMagnifyingGlass, PhTable, PhListChecks, PhCopy,
  PhQuestion, PhFolders, PhTextAa,
} from '@phosphor-icons/vue'
import BaseModal from './ui/BaseModal.vue'
import SegmentedControl from './ui/SegmentedControl.vue'
import { toast } from '../composables/useToast.js'

const props = defineProps({ data: { type: Object, required: true } })
defineEmits(['reset'])

const isBatch = computed(() => props.data.mode === 'batch')
const details = computed(() => props.data.details || [])
const municipiosList = computed(() => props.data.municipios || [])

const entregaLabel = computed(() => {
  const m = /(\d+)/.exec(props.data.entrega_procesada || '')
  if (m) return `Entrega ${m[1]}`
  return props.data.municipio ? `Municipio ${props.data.municipio}` : 'Resultado'
})

const skippedCount = computed(
  () => props.data.skipped ?? details.value.filter((d) => d.status === 'OMITIDO_VERDE').length
)

const outcome = computed(() => {
  if (props.data.errors?.length) return { tone: 'red', icon: PhXCircle, title: 'Terminado con errores' }
  if (props.data.unmatched) return { tone: 'orange', icon: PhWarningCircle, title: 'Terminado, con pendientes' }
  return { tone: 'green', icon: PhCheckCircle, title: isBatch.value ? 'Entrega procesada' : 'Municipio procesado' }
})

const stats = computed(() => [
  { label: 'Participantes', value: props.data.total_participants ?? 0, icon: PhUsers, tone: 'blue' },
  { label: 'Procesados', value: props.data.matched ?? 0, icon: PhCheckCircle, tone: 'green' },
  { label: 'Renombradas', value: props.data.renamed ?? 0, icon: PhTextAa, tone: 'teal' },
  { label: 'Sin carpeta', value: props.data.unmatched ?? 0, icon: PhFolderSimpleDashed, tone: 'orange' },
  { label: 'En verde', value: skippedCount.value, icon: PhPaintBucket, tone: 'indigo' },
  { label: 'Rutas corregidas', value: props.data.corrected_routes ?? 0, icon: PhSignpost, tone: 'blue' },
])

/* ── Status ─────────────────────────────────────────────────────────── */
const STATUS = {
  MATCHED: { label: 'Procesado', tone: 'green', icon: PhCheckCircle, description: 'Carpeta encontrada, renombrada y agregada a los Excel.' },
  CARPETA_NO_ENCONTRADA: { label: 'Sin carpeta', tone: 'orange', icon: PhFolderSimpleDashed, description: 'No se encontró su carpeta en el comprimido.' },
  OMITIDO_VERDE: { label: 'En verde', tone: 'indigo', icon: PhPaintBucket, description: 'Marcado en verde en la Base Principal: no se tocó.' },
  DUPLICATE_FOLDER: { label: 'Duplicado', tone: 'red', icon: PhFolders, description: 'Se encontraron carpetas duplicadas.' },
  ERROR: { label: 'Error', tone: 'red', icon: PhXCircle, description: 'Ocurrió un error al procesarlo.' },
}
function statusMeta(s) {
  return STATUS[s] || { label: s || 'Pendiente', tone: 'gray', icon: PhQuestion, description: '' }
}

/* ── Filter + search ────────────────────────────────────────────────── */
const filter = ref('all')
const query = ref('')
const limit = ref(150)

const countOf = (s) => details.value.filter((d) => d.status === s).length
const filterOptions = computed(() => {
  const opts = [{ value: 'all', label: 'Todos', count: details.value.length }]
  for (const [value, label] of [
    ['MATCHED', 'Procesados'],
    ['CARPETA_NO_ENCONTRADA', 'Sin carpeta'],
    ['OMITIDO_VERDE', 'En verde'],
    ['ERROR', 'Error'],
  ]) {
    const n = countOf(value)
    if (n) opts.push({ value, label, count: n })
  }
  return opts
})

const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

const filteredRows = computed(() => {
  const q = norm(query.value.trim())
  return details.value.filter((d) => {
    if (filter.value !== 'all' && d.status !== filter.value) return false
    if (!q) return true
    return norm(`${d.nombre} ${d.cedula} ${d.predio} ${d.municipio}`).includes(q)
  })
})
const pageRows = computed(() => filteredRows.value.slice(0, limit.value))
watch([filter, query], () => (limit.value = 150))

/* ── Detail ─────────────────────────────────────────────────────────── */
const detail = ref(null)
const RUTA_ORIGIN = {
  OK: 'PDF y Excel coinciden',
  CORREGIDO: 'Corregida desde el PDF DTJ',
  SIN_PDF: 'Sin PDF DTJ; se usó el Excel',
  PDF_SIN_TEXTO: 'PDF sin texto; se usó el Excel',
}
const detailFields = computed(() => {
  const d = detail.value
  if (!d) return []
  return [
    { label: 'N° de carpeta', value: d.n_carpeta || '—' },
    { label: 'Municipio', value: d.municipio || '—' },
    { label: 'Cédula', value: d.cedula || '—', mono: true },
    { label: 'Predio', value: d.predio || '—' },
    {
      label: 'Coincidencia',
      value: d.match_type
        ? `${d.match_type === 'DTJ' ? 'Por PDF DTJ' : 'Por carpeta'}${d.match_score ? ` · ${d.match_score}%` : ''}`
        : '—',
    },
    d.carpeta && { label: 'Carpeta', value: d.carpeta, mono: true },
    { label: 'Ruta jurídica', value: d.ruta_juridica_final || '—' },
    d.ruta_status && { label: 'Origen de la ruta', value: RUTA_ORIGIN[d.ruta_status] || d.ruta_status },
    d.observaciones && { label: 'Observaciones', value: d.observaciones },
  ].filter(Boolean)
})

/* ── Municipios ─────────────────────────────────────────────────────── */
const municipioOpen = ref(null)
const MUN = {
  completed: { label: 'Procesado', tone: 'green' },
  sin_excel: { label: 'Sin Excel', tone: 'orange' },
  sin_participantes: { label: 'Sin participantes', tone: 'gray' },
  error: { label: 'Error', tone: 'red' },
}
const munLabel = (s) => MUN[s]?.label || s
const munTone = (s) => MUN[s]?.tone || 'gray'
function munSub(m) {
  const parts = [`${m.matched || 0} de ${m.total_participants || 0} procesados`]
  if (m.unmatched) parts.push(`${m.unmatched} sin carpeta`)
  if (m.skipped) parts.push(`${m.skipped} en verde`)
  return parts.join(' · ')
}
function showMunicipioRows() {
  query.value = municipioOpen.value?.municipio || ''
  filter.value = 'all'
  municipioOpen.value = null
  requestAnimationFrame(() =>
    document.querySelector('.table-head')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  )
}

/* ── Review lists ───────────────────────────────────────────────────── */
const listKey = ref('')
const listQuery = ref('')

function splitTagged(text) {
  const m = /^\[([^\]]+)\]\s*(.*)$/s.exec(text || '')
  return m ? { title: m[2], badge: m[1], badgeTone: 'gray' } : { title: text }
}
const unknownMun = (s) => !s || /NO SE PUDO|DESCONOCIDO/i.test(s)

const lists = computed(() => ({
  errors: {
    title: 'Errores',
    sub: 'Participantes o municipios que no se pudieron procesar.',
    icon: PhXCircle,
    tone: 'red',
    items: (props.data.errors || []).map(splitTagged),
  },
  warnings: {
    title: 'Advertencias',
    sub: 'Situaciones que conviene revisar en el resultado.',
    icon: PhWarning,
    tone: 'orange',
    items: (props.data.warnings || []).map(splitTagged),
  },
  orphans: {
    title: 'Carpetas sin participante',
    sub: 'Están en el comprimido pero no corresponden a nadie de la entrega. Se copiaron sin cambios.',
    icon: PhFolderOpen,
    tone: 'indigo',
    items: (props.data.orphan_folders || []).map((f) => ({
      title: f.path,
      sub: f.municipio_carpeta ? `En ${f.municipio_carpeta}` : '',
      badge: unknownMun(f.probable_municipio) ? 'Municipio no detectado' : `DTJ: ${f.probable_municipio}`,
      badgeTone: unknownMun(f.probable_municipio) ? 'gray' : 'blue',
    })),
  },
  unresolved: {
    title: 'Carpetas sin municipio',
    sub: 'Su nombre no coincide con ningún municipio de la Base Principal.',
    icon: PhFolderSimpleDashed,
    tone: 'gray',
    items: (props.data.unresolved_folders || []).map((u) => ({
      title: u.folder,
      badge: `Parecido ${u.best_score}%`,
      badgeTone: 'gray',
    })),
  },
}))

const REVIEW = [
  ['errors', 'No se pudieron procesar'],
  ['warnings', 'Revise antes de entregar'],
  ['orphans', 'Copiadas sin cambios'],
  ['unresolved', 'Nombre no reconocido'],
]
const reviewRows = computed(() =>
  REVIEW.map(([key, sub]) => {
    const l = lists.value[key]
    return { key, sub, title: l.title, count: l.items.length, icon: l.icon, tone: l.tone }
  }).filter((r) => r.count > 0)
)

const activeList = computed(() => (listKey.value ? lists.value[listKey.value] : null))
const listItems = computed(() => {
  const items = activeList.value?.items || []
  const q = norm(listQuery.value.trim())
  return q ? items.filter((it) => norm(`${it.title} ${it.sub || ''} ${it.badge || ''}`).includes(q)) : items
})

function openList(key) {
  listQuery.value = ''
  listKey.value = key
}

async function copyList() {
  const text = listItems.value
    .map((it) => [it.badge && `[${it.badge}]`, it.title, it.sub].filter(Boolean).join(' '))
    .join('\n')
  try {
    await navigator.clipboard.writeText(text)
    toast('success', 'Copiado', `${listItems.value.length} líneas en el portapapeles`, { duration: 2400 })
  } catch {
    toast('error', 'No se pudo copiar', 'El navegador bloqueó el portapapeles.')
  }
}

function onDownload() {
  toast('info', 'Descarga iniciada', 'El ZIP puede pesar varios GB; revise su carpeta de descargas.', { duration: 3600 })
}
</script>

<style scoped>
.results { display: flex; flex-direction: column; gap: 28px; padding-top: 44px; padding-bottom: 80px; }

.hero { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 20px; }
.hero-tile { width: 60px; height: 60px; border-radius: 16px; }
.hero-text { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.hero-actions { display: flex; gap: 10px; }
@media (max-width: 860px) {
  .hero { grid-template-columns: auto 1fr; }
  .hero-actions { grid-column: 1 / -1; }
}
@media (max-width: 520px) {
  .hero { grid-template-columns: 1fr; }
  .hero-actions { flex-direction: column; }
  .hero-actions .btn { width: 100%; }
}

.stats { display: grid; grid-template-columns: repeat(6, 1fr); gap: 12px; }
@media (max-width: 1000px) { .stats { grid-template-columns: repeat(3, 1fr); } }
@media (max-width: 520px) { .stats { grid-template-columns: repeat(2, 1fr); } }
.stat {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px 16px 14px;
  border-radius: var(--r-lg);
  background: var(--bg-grouped);
  box-shadow: var(--shadow-sm), var(--edge-highlight);
}
.stat-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.stat-label { font-size: 13px; font-weight: 500; color: var(--text-2); }
.stat-value { font-family: var(--font-display); font-size: 34px; font-weight: 650; letter-spacing: -0.035em; line-height: 1; }

.c-green { color: var(--green); }
.c-orange { color: var(--orange); }
.c-red { color: var(--red); }
.c-blue { color: var(--accent); }
.c-indigo { color: var(--indigo); }
.c-teal { color: var(--teal); }

.columns { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; align-items: start; }
@media (max-width: 860px) { .columns { grid-template-columns: 1fr; } }
.block { display: flex; flex-direction: column; min-width: 0; }
.row-text > .row-title, .row-text > .row-sub { display: block; }

.count { font-size: 15px; color: var(--text-2); }
.caret { color: var(--text-3); }

.table-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  padding: 0 4px 12px;
  scroll-margin-top: 72px;
}
.toolbar { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }

.search { position: relative; display: flex; align-items: center; }
.search svg { position: absolute; left: 11px; color: var(--text-3); pointer-events: none; }
.search .field { padding-left: 34px; height: 34px; width: 260px; font-size: 14px; }
@media (max-width: 560px) {
  .search, .search .field { width: 100%; }
  .toolbar { width: 100%; }
}

.table-group .table-scroll { max-height: 620px; }
.table .strong { font-weight: 560; }
.table td.muted { color: var(--text-2); }

.empty { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 48px 16px; color: var(--text-3); text-align: center; }
.empty .title-3 { color: var(--text); margin-top: 6px; }
.more { display: flex; justify-content: center; padding: 10px; }

/* Modals */
.inset { background: var(--bg-inset); box-shadow: none; }
.kv { min-height: 46px; align-items: flex-start; padding-top: 12px; padding-bottom: 12px; gap: 16px; }
.kv-key { flex: 0 0 132px; font-size: 14px; color: var(--text-2); }
.kv-val { flex: 1; font-size: 14px; text-align: right; word-break: break-word; }
@media (max-width: 480px) {
  .kv { flex-direction: column; gap: 2px; }
  .kv-key { flex: none; }
  .kv-val { text-align: left; }
}

.mini-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 18px; }
.mini-stats > div { display: flex; flex-direction: column; gap: 2px; padding: 12px; border-radius: var(--r-md); background: var(--bg-inset); }
.mini-stats span { font-family: var(--font-display); font-size: 24px; font-weight: 650; letter-spacing: -0.03em; }
.mini-stats small { font-size: 12px; color: var(--text-2); }
@media (max-width: 480px) { .mini-stats { grid-template-columns: repeat(2, 1fr); } }

.sub-label { padding-left: 4px; margin-top: 4px; }
.chips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 18px; }
.chip { padding: 5px 10px; border-radius: var(--r-sm); background: var(--fill); font-size: 12px; color: var(--text); }
.err-line { margin-top: 10px; }

.list { list-style: none; }
.list-row { align-items: flex-start; }
.list-title { font-weight: 450; font-size: 14px; line-height: 1.4; }
.list-search { margin-bottom: 12px; }
.list-search .field { width: 100%; }
</style>
