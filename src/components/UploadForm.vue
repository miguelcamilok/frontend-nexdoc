<template>
  <section class="form container container--narrow">
    <!-- Hero -->
    <header class="hero rise">
      <p class="eyebrow">Procesamiento documental</p>
      <h1 class="large-title">{{ mode === 'batch' ? 'Procesar una entrega' : 'Procesar un municipio' }}</h1>
      <p class="subhead">
        Cruza la Base Principal con las carpetas, las renombra en orden y actualiza
        el Inventario y la Lista de Chequeo.
      </p>
      <button type="button" class="guide-link" @click="$emit('guide')">
        <PhBookOpenText :size="16" weight="fill" /> ¿Primera vez? Vea la guía paso a paso
        <PhArrowRight :size="13" weight="bold" />
      </button>
    </header>

    <div class="rise" style="--i: 1">
      <SegmentedControl v-model="mode" :options="modeOptions" />
    </div>

    <!-- Files -->
    <div class="block rise" style="--i: 2">
      <p class="group-label">Archivos</p>
      <div class="group">
        <FileRow
          title="Base Principal"
          :hint="principalHint"
          accept=".xlsx,.xls"
          :icon="PhMicrosoftExcelLogo"
          tone="green"
          :file="files.principal"
          :busy="entregasLoading"
          @pick="onPickPrincipal"
          @clear="clearPrincipal"
        />
        <template v-if="mode === 'single'">
          <FileRow
            title="Inventario"
            hint="Formato Único de Inventario Documental"
            accept=".xlsx,.xls"
            :icon="PhTable"
            tone="teal"
            :file="files.inventario"
            @pick="(f) => (files.inventario = f)"
            @clear="files.inventario = null"
          />
          <FileRow
            title="Lista de Chequeo"
            hint="Se agregan filas al final"
            accept=".xlsx,.xls"
            :icon="PhListChecks"
            tone="indigo"
            :file="files.checklist"
            @pick="(f) => (files.checklist = f)"
            @clear="files.checklist = null"
          />
        </template>
        <FileRow
          :title="mode === 'batch' ? 'Comprimido de la entrega' : 'Carpetas del municipio'"
          :hint="mode === 'batch' ? 'ZIP con toda la entrega, p. ej. «ENTREGA 13.zip»' : 'ZIP o RAR con las carpetas de participantes'"
          :accept="mode === 'batch' ? '.zip,.rar' : '.zip,.rar'"
          :icon="PhFileZip"
          tone="orange"
          :file="files.carpetasZip"
          @pick="onPickZip"
          @clear="clearZip"
        />
      </div>
      <p v-if="entregasError" class="group-footer is-warning">
        <PhWarningCircle :size="14" weight="fill" /> {{ entregasError }}
      </p>
      <button v-else-if="mode === 'batch'" type="button" class="group-footer link" @click="showStructure = true">
        <PhTreeStructure :size="14" /> ¿Cómo debe estar organizado el comprimido?
      </button>
    </div>

    <!-- Details -->
    <div class="block rise" style="--i: 3">
      <p class="group-label">Detalles</p>
      <div class="group">
        <label v-if="mode === 'single'" class="row row--icon">
          <span class="tile tile--blue"><PhMapPin :size="19" weight="fill" /></span>
          <span class="row-text">
            <span class="row-title">Municipio</span>
          </span>
          <input
            v-model="municipio"
            class="field inline-field"
            list="municipios-list"
            placeholder="Ej. Balboa"
            autocomplete="off"
          />
          <datalist id="municipios-list">
            <option v-for="m in municipios" :key="m" :value="m" />
          </datalist>
        </label>

        <div class="row row--icon entrega-row">
          <span class="tile tile--indigo"><PhStack :size="19" weight="fill" /></span>
          <span class="row-text">
            <span class="row-title">Entrega</span>
            <span class="row-sub">{{ entregaHint }}</span>
          </span>
          <div class="entrega-inputs">
            <select v-model="entrega" class="field" aria-label="Entrega detectada en la Base Principal">
              <option value="">Automática</option>
              <option v-for="e in entregas" :key="e" :value="String(e)">Entrega {{ e }}</option>
            </select>
            <input
              v-model="entregaManual"
              class="field num-field"
              type="number"
              min="1"
              inputmode="numeric"
              placeholder="N°"
              aria-label="Otro número de entrega"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Action -->
    <div class="action rise" style="--i: 4">
      <button class="btn btn--primary btn--lg btn--block" type="button" :disabled="!ready" @click="review">
        Revisar y procesar
        <PhArrowRight :size="18" weight="bold" />
      </button>
      <p class="footnote action-note">
        <template v-if="missing.length">Falta: {{ missing.join(', ') }}</template>
        <template v-else>Todo listo. Podrá revisar el resumen antes de empezar.</template>
      </p>
    </div>

    <!-- Confirm -->
    <BaseModal
      v-model:open="showConfirm"
      :icon="PhPlay"
      tone="blue"
      title="¿Empezar el procesamiento?"
      :subtitle="mode === 'batch' ? 'Se procesarán todos los municipios del comprimido.' : `Se procesará el municipio ${municipio.trim()}.`"
    >
      <div class="group summary">
        <div class="row">
          <span class="row-text row-title">Modo</span>
          <span class="muted">{{ mode === 'batch' ? 'Entrega completa' : 'Un municipio' }}</span>
        </div>
        <div class="row">
          <span class="row-text row-title">Entrega</span>
          <span class="muted">{{ entregaSummary }}</span>
        </div>
        <div v-for="f in summaryFiles" :key="f.label" class="row">
          <span class="row-text">
            <span class="row-title">{{ f.label }}</span>
            <span class="row-sub ellipsis">{{ f.file.name }}</span>
          </span>
          <span class="muted tabular">{{ formatSize(f.file.size) }}</span>
        </div>
      </div>
      <p class="footnote confirm-note">
        <PhInfo :size="15" weight="fill" />
        <span>
          Las carpetas marcadas en verde en la Base Principal no se tocan.
          <template v-if="bigUpload"> Un comprimido de {{ formatSize(totalSize) }} puede tardar varios minutos; no cierre la ventana.</template>
        </span>
      </p>
      <template #footer>
        <button class="btn btn--secondary" type="button" @click="showConfirm = false">Cancelar</button>
        <button class="btn btn--primary" type="button" @click="confirm">
          <PhPlay :size="16" weight="fill" /> Procesar
        </button>
      </template>
    </BaseModal>

    <!-- Structure help -->
    <BaseModal
      v-model:open="showStructure"
      :icon="PhTreeStructure"
      tone="orange"
      size="lg"
      title="Estructura del comprimido"
      subtitle="Se aceptan las dos formas; las carpetas de un mismo municipio se unen solas."
    >
      <div class="structures">
        <div class="structure">
          <p class="title-3">Por municipio</p>
          <pre class="tree">ENTREGA 9/
├─ BALBOA_cargados por Dora/
│  ├─ Alexander Perez_los pinos/
│  ├─ Balboa_Formato_Unico_de_Inventario.xlsx
│  └─ LISTA DE CHEQUEO BALBOA.xlsx
└─ BOLBOA_2/
   └─ Albeiro Samboni_la esperanza/</pre>
        </div>
        <div class="structure">
          <p class="title-3">Por responsable</p>
          <pre class="tree">ENTREGA 13/
├─ AMANDA/
│  └─ BALBOA/
│     └─ ANDERSON GAVIRIA_EL AGUACATE/
├─ DIANA/
│  └─ BALBOA/ …
└─ BASES DE DATOS/
   └─ BALBOA/
      ├─ Balboa_Formato_Unico_de_Inventario.xlsx
      └─ LISTA DE CHEQUEO BALBOA.xlsx</pre>
        </div>
      </div>
      <div class="group rules">
        <div class="row row--icon">
          <span class="tile tile--blue"><PhTextAa :size="18" weight="bold" /></span>
          <span class="row-text">
            <span class="row-title">Renombrado en mayúscula</span>
            <span class="row-sub mono">N_CÉDULA_PRIMER NOMBRE PRIMER APELLIDO_PREDIO</span>
          </span>
        </div>
        <div class="row row--icon">
          <span class="tile tile--green"><PhListNumbers :size="18" weight="bold" /></span>
          <span class="row-text">
            <span class="row-title">Numeración continua por municipio</span>
            <span class="row-sub">Sigue el último número del Inventario, aunque las carpetas estén en varios responsables.</span>
          </span>
        </div>
        <div class="row row--icon">
          <span class="tile tile--green"><PhPaintBucket :size="18" weight="fill" /></span>
          <span class="row-text">
            <span class="row-title">Verde significa no tocar</span>
            <span class="row-sub">Verde en ID, cédula, municipio, vereda o nombre deja al participante sin procesar.</span>
          </span>
        </div>
      </div>
      <template #footer>
        <button class="btn btn--secondary" type="button" @click="openStructureView">
          <PhTreeStructure :size="16" /> Ver explicación completa
        </button>
        <button class="btn btn--primary" type="button" @click="showStructure = false">Entendido</button>
      </template>
    </BaseModal>
  </section>
</template>

<script setup>
import { ref, reactive, computed, watch, onDeactivated } from 'vue'
import {
  PhMicrosoftExcelLogo, PhTable, PhListChecks, PhFileZip, PhMapPin, PhStack, PhArrowRight,
  PhPlay, PhInfo, PhTreeStructure, PhWarningCircle, PhFolders, PhBuildings, PhTextAa,
  PhListNumbers, PhPaintBucket, PhBookOpenText,
} from '@phosphor-icons/vue'
import FileRow from './FileRow.vue'
import BaseModal from './ui/BaseModal.vue'
import SegmentedControl from './ui/SegmentedControl.vue'
import { fetchEntregas } from '../services/api.js'
import { toast } from '../composables/useToast.js'

defineOptions({ name: 'UploadForm' })
const emit = defineEmits(['submit', 'guide', 'structure'])

const ENTREGA_IN_NAME = /(?:entrega|encarpetado)[^\d]{0,6}(\d+)|(\d+)[^\w]{0,3}(?:entrega|encarpetado)/i

const modeOptions = [
  { value: 'batch', label: 'Entrega completa', icon: PhFolders },
  { value: 'single', label: 'Un municipio', icon: PhBuildings },
]

const mode = ref('batch')
const municipio = ref('')
const entrega = ref('')
const entregaManual = ref('')
const entregas = ref([])
const municipios = ref([])
const entregasLoading = ref(false)
const entregasError = ref('')
const detectedEntrega = ref(null)
const showConfirm = ref(false)
const showStructure = ref(false)

const files = reactive({ principal: null, inventario: null, checklist: null, carpetasZip: null })

const effectiveEntrega = computed(() => String(entregaManual.value || entrega.value || '').trim())

const missing = computed(() => {
  const m = []
  if (!files.principal) m.push('Base Principal')
  if (mode.value === 'single') {
    if (!municipio.value.trim()) m.push('municipio')
    if (!files.inventario) m.push('Inventario')
    if (!files.checklist) m.push('Lista de Chequeo')
  }
  if (!files.carpetasZip) m.push(mode.value === 'batch' ? 'comprimido' : 'carpetas')
  return m
})
const ready = computed(() => missing.value.length === 0 && !entregasLoading.value)

const principalHint = computed(() => {
  if (entregasLoading.value) return 'Leyendo entregas y municipios…'
  return 'Excel maestro con la hoja DRI III'
})

const entregaHint = computed(() => {
  if (effectiveEntrega.value) return `Se procesará la entrega ${effectiveEntrega.value}`
  if (mode.value === 'batch' && detectedEntrega.value) return `Detectada en el comprimido: ${detectedEntrega.value}`
  return mode.value === 'batch' ? 'Según el nombre del comprimido' : 'La última del Excel'
})

const entregaSummary = computed(() => {
  if (effectiveEntrega.value) return `Entrega ${effectiveEntrega.value}`
  if (mode.value === 'batch' && detectedEntrega.value) return `Entrega ${detectedEntrega.value} (del nombre)`
  return mode.value === 'batch' ? 'Según la carpeta del comprimido' : 'La última'
})

const summaryFiles = computed(() =>
  [
    { label: 'Base Principal', file: files.principal },
    mode.value === 'single' && { label: 'Inventario', file: files.inventario },
    mode.value === 'single' && { label: 'Lista de Chequeo', file: files.checklist },
    { label: 'Comprimido', file: files.carpetasZip },
  ].filter((x) => x && x.file)
)
const totalSize = computed(() => summaryFiles.value.reduce((s, f) => s + f.file.size, 0))
const bigUpload = computed(() => totalSize.value > 300 * 1048576)

function formatSize(b) {
  if (b < 1048576) return `${(b / 1024).toFixed(0)} KB`
  if (b < 1073741824) return `${(b / 1048576).toFixed(1)} MB`
  return `${(b / 1073741824).toFixed(2)} GB`
}

async function loadEntregas() {
  const f = files.principal
  if (!f) return
  entregas.value = []
  municipios.value = []
  entregasError.value = ''
  entregasLoading.value = true
  try {
    const data = await fetchEntregas(f, mode.value === 'single' ? municipio.value.trim() : '')
    if (files.principal !== f) return // replaced while loading
    entregas.value = data.entregas || []
    municipios.value = data.municipios || []
    if (!entregas.value.length) {
      entregasError.value = 'No encontré entregas marcadas (ENCARPETADO N ENTREGA) en la Base Principal.'
      toast('warning', 'Sin entregas marcadas', 'Revise la columna de observaciones del Excel.')
    } else {
      toast(
        'info',
        'Base Principal leída',
        `${entregas.value.length} entregas · ${municipios.value.length} municipios`,
        { duration: 3200 }
      )
    }
  } catch (err) {
    entregasError.value = err.response?.data?.detail || 'No se pudieron leer las entregas del Excel.'
    toast('error', 'No pude leer la Base Principal', entregasError.value)
  } finally {
    entregasLoading.value = false
  }
}

function onPickPrincipal(f) {
  files.principal = f
  loadEntregas()
}

function clearPrincipal() {
  files.principal = null
  entregas.value = []
  municipios.value = []
  entregasError.value = ''
}

function onPickZip(f) {
  files.carpetasZip = f
  const m = ENTREGA_IN_NAME.exec(f.name || '')
  detectedEntrega.value = m ? Number(m[1] || m[2]) : null
}

function clearZip() {
  files.carpetasZip = null
  detectedEntrega.value = null
}

// Kept alive between views: its teleported sheets must not linger over them
onDeactivated(() => {
  showConfirm.value = false
  showStructure.value = false
})

watch(mode, () => {
  entregasError.value = ''
})

function openStructureView() {
  showStructure.value = false
  emit('structure')
}

function review() {
  if (!ready.value) return
  showConfirm.value = true
}

function confirm() {
  showConfirm.value = false
  emit('submit', {
    mode: mode.value,
    municipio: municipio.value.trim(),
    hoja: 'DRI III',
    entrega: effectiveEntrega.value,
    principal: files.principal,
    inventario: files.inventario,
    checklist: files.checklist,
    carpetasZip: files.carpetasZip,
  })
}
</script>

<style scoped>
.form { display: flex; flex-direction: column; gap: 28px; padding-top: 44px; padding-bottom: 72px; }

.hero { display: flex; flex-direction: column; gap: 10px; }
.hero .subhead { max-width: 56ch; }
.guide-link {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-top: 4px;
  padding: 6px 12px 6px 10px;
  border-radius: var(--r-full);
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 13px;
  font-weight: 600;
  transition: transform var(--dur-press) var(--ease-out), background-color var(--dur-fast) ease;
}
.guide-link:hover { background: color-mix(in srgb, var(--accent) 20%, transparent); }
.guide-link:active { transform: scale(0.97); }
.guide-link svg:last-child { transition: transform 200ms var(--ease-out); }
.guide-link:hover svg:last-child { transform: translateX(2px); }

.block { display: flex; flex-direction: column; }

.group-footer {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  text-align: left;
}
.group-footer.link { color: var(--accent); align-self: flex-start; border-radius: var(--r-xs); }
.group-footer.link:hover { text-decoration: underline; text-underline-offset: 3px; }
.group-footer.is-warning { color: var(--orange); }

.inline-field { max-width: 220px; text-align: right; background: transparent; }
.inline-field:focus { text-align: left; }

.entrega-inputs { display: flex; gap: 8px; }
.entrega-inputs select { width: 150px; }
.num-field { width: 76px; text-align: center; }

@media (max-width: 560px) {
  .entrega-row { flex-wrap: wrap; }
  .entrega-inputs { width: 100%; padding-left: 50px; }
  .entrega-inputs select { flex: 1; width: auto; }
}

.action { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.action-note { text-align: center; }

.summary { background: var(--bg-inset); box-shadow: none; }
.summary .row { min-height: 48px; }
.muted { color: var(--text-2); font-size: 14px; }
.ellipsis { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.row-text > .row-title, .row-text > .row-sub { display: block; }

.confirm-note { display: flex; gap: 8px; margin-top: 14px; }
.confirm-note svg { color: var(--accent); margin-top: 2px; }

.structures { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
@media (max-width: 720px) { .structures { grid-template-columns: 1fr; } }
.structure { padding: 16px; border-radius: var(--r-md); background: var(--bg-inset); }
.tree {
  margin-top: 10px;
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 1.65;
  color: var(--text-2);
  white-space: pre;
  overflow-x: auto;
}
.rules { margin-top: 12px; background: var(--bg-inset); box-shadow: none; }
</style>
