<template>
  <section class="guide container">
    <!-- Hero -->
    <header class="hero rise">
      <p class="eyebrow">Guía de uso</p>
      <h1 class="large-title">De la carpeta al resultado,<br />paso a paso</h1>
      <p class="subhead">
        Todo lo que necesita preparar antes de subir una entrega, qué hace el sistema con cada
        archivo y cómo revisar lo que devuelve.
      </p>
      <div class="hero-meta">
        <span class="meta-pill"><PhListNumbers :size="15" /> 8 pasos</span>
        <span class="meta-pill"><PhClock :size="15" /> 5 min de lectura</span>
        <button class="btn btn--primary btn--sm" type="button" @click="$emit('start')">
          Ir a Encarpetado <PhArrowRight :size="15" weight="bold" />
        </button>
      </div>
    </header>

    <div class="layout">
      <!-- Index -->
      <aside class="toc rise" style="--i: 1" aria-label="Pasos de la guía">
        <p class="toc-title">En esta guía</p>
        <ol class="toc-list" :style="{ '--progress': progress }">
          <li v-for="(s, i) in STEPS" :key="s.id">
            <button
              type="button"
              class="toc-item"
              :class="{ 'is-active': active === s.id, 'is-past': i < activeIndex }"
              @click="goTo(s.id)"
            >
              <span class="toc-num tabular">{{ i + 1 }}</span>
              <span class="toc-label">{{ s.short }}</span>
            </button>
          </li>
          <li>
            <button type="button" class="toc-item" :class="{ 'is-active': active === 'problemas' }" @click="goTo('problemas')">
              <span class="toc-num"><PhLifebuoy :size="13" weight="bold" /></span>
              <span class="toc-label">Problemas frecuentes</span>
            </button>
          </li>
        </ol>
      </aside>

      <div class="steps">
        <!-- 1 -->
        <article :id="STEPS[0].id" class="step reveal">
          <StepHead :n="1" :icon="PhMicrosoftExcelLogo" tone="green" :title="STEPS[0].title" />
          <div class="step-body">
            <div class="step-text">
              <p>
                El sistema lee la hoja <strong>DRI III</strong> y toma solo los participantes de la entrega que usted
                elija, según la columna <strong>OBSERVACIONES ARCHIVO</strong> (<span class="mono">ENCARPETADO 13 ENTREGA</span>).
              </p>
              <ul class="checks">
                <li><PhCheckCircle weight="fill" /> <span>Cada participante con cédula, municipio, nombre y predio.</span></li>
                <li><PhCheckCircle weight="fill" /> <span>La fila marcada en amarillo o azul, como siempre.</span></li>
                <li class="is-green">
                  <PhPaintBucket weight="fill" />
                  <span><strong>Verde = no tocar.</strong> Si ID, cédula, municipio, vereda o nombre está en verde, ese participante no se renombra ni entra a los Excel.</span>
                </li>
              </ul>
            </div>
            <figure class="art">
              <div class="sheet">
                <div class="sheet-row sheet-head">
                  <span>CÉDULA</span><span>MUNICIPIO</span><span>NOMBRE</span><span>ENTREGA</span><span></span>
                </div>
                <div class="sheet-row">
                  <span class="cell-yellow">4739695</span><span>BALBOA</span><span>Jesus Guaca</span><span class="mono">13</span>
                  <span class="sheet-tag"><em class="badge badge--green">Se procesa</em></span>
                </div>
                <div class="sheet-row">
                  <span class="cell-yellow">4933793</span><span class="cell-green">BOLÍVAR</span><span>Gilberto Chilito</span><span class="mono">13</span>
                  <span class="sheet-tag"><em class="badge badge--indigo">No se toca</em></span>
                </div>
                <div class="sheet-row is-faded">
                  <span class="cell-yellow">1021574</span><span>SUCRE</span><span>Yanier Gomez</span><span class="mono">12</span>
                  <span class="sheet-tag"><em class="badge badge--gray">Otra entrega</em></span>
                </div>
              </div>
              <figcaption class="caption">La hoja DRI III vista por el sistema</figcaption>
            </figure>
          </div>
        </article>

        <!-- 2 -->
        <article :id="STEPS[1].id" class="step reveal">
          <StepHead :n="2" :icon="PhTreeStructure" tone="orange" :title="STEPS[1].title" />
          <div class="step-body">
            <div class="step-text">
              <p>
                Puede separar las carpetas por responsable o dejarlas directo por municipio. Las carpetas de un mismo
                municipio se unen solas, aunque estén en responsables distintos o mal escritas (<span class="mono">TAMBO</span> = El Tambo).
              </p>
              <ul class="checks">
                <li><PhCheckCircle weight="fill" /> <span>El Inventario y la Lista de Chequeo de cada municipio van en <strong>BASES DE DATOS</strong> o dentro de la carpeta del municipio.</span></li>
                <li><PhCheckCircle weight="fill" /> <span>La numeración sigue el último N° del Inventario y es continua en todo el municipio.</span></li>
                <li><PhCheckCircle weight="fill" /> <span>Las carpetas de participantes pueden tener cualquier nombre; se cruzan por cédula, nombre y predio.</span></li>
              </ul>
            </div>
            <figure class="art">
              <pre class="tree"><span class="t-root">ENTREGA 13/</span>
├─ <span class="t-dir">AMANDA/</span>
│  └─ <span class="t-mun">BALBOA/</span>
│     ├─ ANDERSON GAVIRIA_EL AGUACATE/
│     └─ JESUS GUACA_LOS CAIMOS/
├─ <span class="t-dir">DIANA/</span>
│  └─ <span class="t-mun">BALBOA/</span>
│     └─ HEBER CHILITO_EL GUANABANO/
└─ <span class="t-dir">BASES DE DATOS/</span>
   └─ <span class="t-mun">BALBOA/</span>
      ├─ <span class="t-xls">Balboa_Formato_Unico_de_Inventario.xlsx</span>
      └─ <span class="t-xls">LISTA DE CHEQUEO BALBOA.xlsx</span></pre>
              <figcaption class="caption">Estructura por responsable (también vale por municipio)</figcaption>
              <button type="button" class="more-link" @click="$emit('structure')">
                Ver las dos opciones explicadas en detalle <PhArrowRight :size="13" weight="bold" />
              </button>
            </figure>
          </div>
        </article>

        <!-- 3 -->
        <article :id="STEPS[2].id" class="step reveal">
          <StepHead :n="3" :icon="PhFileZip" tone="orange" :title="STEPS[2].title" />
          <div class="step-body">
            <div class="step-text">
              <p>
                Comprima la carpeta completa en <strong>ZIP</strong> y nómbrela con el número de la entrega. Así el sistema
                sabe qué entrega procesar sin que tenga que elegirla.
              </p>
              <ul class="checks">
                <li><PhCheckCircle weight="fill" /> <span>En Windows: clic derecho → Enviar a → Carpeta comprimida.</span></li>
                <li><PhCheckCircle weight="fill" /> <span>Prefiera ZIP. Los RAR a veces no se pueden abrir en el servidor.</span></li>
                <li><PhCheckCircle weight="fill" /> <span>Puede pesar varios GB; solo tardará más en subir.</span></li>
              </ul>
            </div>
            <figure class="art art--center">
              <div class="zip-flow">
                <div class="zip-item">
                  <span class="tile tile--lg tile--blue"><PhFolder :size="26" weight="fill" /></span>
                  <span class="zip-name">ENTREGA 13</span>
                  <span class="caption">3,1 GB · 6.200 archivos</span>
                </div>
                <PhArrowRight :size="22" class="zip-arrow" />
                <div class="zip-item">
                  <span class="tile tile--lg tile--orange"><PhFileZip :size="26" weight="fill" /></span>
                  <span class="zip-name">ENTREGA <mark>13</mark>.zip</span>
                  <span class="caption">El número se detecta solo</span>
                </div>
              </div>
            </figure>
          </div>
        </article>

        <!-- 4 -->
        <article :id="STEPS[3].id" class="step reveal">
          <StepHead :n="4" :icon="PhUploadSimple" tone="blue" :title="STEPS[3].title" />
          <div class="step-body">
            <div class="step-text">
              <p>En <strong>Encarpetado</strong>, elija el modo y agregue los archivos arrastrándolos o con clic.</p>
              <div class="modes">
                <div class="mode">
                  <PhFolders :size="20" weight="fill" class="c-blue" />
                  <div>
                    <p class="mode-title">Entrega completa</p>
                    <p class="footnote">Base Principal + el ZIP. Los Excel de cada municipio se encuentran solos.</p>
                  </div>
                </div>
                <div class="mode">
                  <PhBuildings :size="20" weight="fill" class="c-indigo" />
                  <div>
                    <p class="mode-title">Un municipio</p>
                    <p class="footnote">Base Principal, Inventario, Lista de Chequeo, el ZIP y el nombre del municipio.</p>
                  </div>
                </div>
              </div>
            </div>
            <figure class="art">
              <div class="mock">
                <div class="mock-seg"><span class="is-on">Entrega completa</span><span>Un municipio</span></div>
                <div class="mock-group">
                  <div class="mock-row">
                    <span class="tile tile--green"><PhCheck :size="17" weight="bold" /></span>
                    <span class="mock-text"><b>Base Principal</b><small>BD EXPEDIENTES DRI2 DRI3.xlsx</small></span>
                  </div>
                  <div class="mock-row is-drag">
                    <span class="tile tile--orange"><PhFileZip :size="18" weight="fill" /></span>
                    <span class="mock-text"><b>Comprimido de la entrega</b><small>Suelte el archivo aquí</small></span>
                  </div>
                </div>
              </div>
              <figcaption class="caption">Al soltar la Base Principal se leen sus entregas y municipios</figcaption>
            </figure>
          </div>
        </article>

        <!-- 5 -->
        <article :id="STEPS[4].id" class="step reveal">
          <StepHead :n="5" :icon="PhStack" tone="indigo" :title="STEPS[4].title" />
          <div class="step-body">
            <div class="step-text">
              <p>
                Si deja <strong>Automática</strong>, se usa el número del nombre del ZIP (o de su carpeta). Para reprocesar una
                entrega anterior, elíjala en la lista o escriba el número.
              </p>
              <ul class="checks">
                <li><PhCheckCircle weight="fill" /> <span>Modo un municipio: Automática toma la última entrega del Excel.</span></li>
                <li><PhCheckCircle weight="fill" /> <span>El número escrito a mano tiene prioridad sobre la lista.</span></li>
              </ul>
            </div>
            <figure class="art">
              <div class="mock">
                <div class="mock-group">
                  <div class="mock-row">
                    <span class="tile tile--indigo"><PhStack :size="18" weight="fill" /></span>
                    <span class="mock-text"><b>Entrega</b><small>Detectada en el comprimido: 13</small></span>
                    <span class="mock-select">Automática <PhCaretUpDown :size="12" /></span>
                  </div>
                </div>
              </div>
            </figure>
          </div>
        </article>

        <!-- 6 -->
        <article :id="STEPS[5].id" class="step reveal">
          <StepHead :n="6" :icon="PhPlay" tone="blue" :title="STEPS[5].title" />
          <div class="step-body">
            <div class="step-text">
              <p>
                <strong>Revisar y procesar</strong> muestra un resumen. Confirme y siga el avance: municipio actual,
                participantes y tiempo.
              </p>
              <ul class="checks">
                <li><PhCheckCircle weight="fill" /> <span>Puede ir a la Guía u otra pestaña; el porcentaje queda en la barra y en el título.</span></li>
                <li><PhSpeakerHigh weight="fill" /> <span>Al terminar suena un aviso: agudo si todo salió bien, grave si hubo errores.</span></li>
                <li><PhWarningCircle weight="fill" /> <span>No cierre la pestaña hasta ver el resultado.</span></li>
              </ul>
            </div>
            <figure class="art art--center">
              <div class="mini-progress">
                <svg viewBox="0 0 120 120" class="mini-ring" aria-hidden="true">
                  <circle cx="60" cy="60" r="50" class="mr-track" />
                  <circle cx="60" cy="60" r="50" class="mr-fill" />
                </svg>
                <span class="mini-value tabular">58<small>%</small></span>
              </div>
              <div class="chips">
                <span class="meta-pill"><PhTimer :size="14" /> 3:11</span>
                <span class="meta-pill"><PhMapPin :size="14" /> 2 de 6 · BOLÍVAR</span>
              </div>
            </figure>
          </div>
        </article>

        <!-- 7 -->
        <article :id="STEPS[6].id" class="step reveal">
          <StepHead :n="7" :icon="PhChartBar" tone="teal" :title="STEPS[6].title" />
          <div class="step-body">
            <div class="step-text">
              <p>El resultado resume la entrega y separa lo que necesita atención.</p>
              <dl class="terms">
                <div><dt><span class="badge badge--green">Procesado</span></dt><dd>Carpeta encontrada, renombrada y en los Excel.</dd></div>
                <div><dt><span class="badge badge--orange">Sin carpeta</span></dt><dd>Está en la Base pero no se halló su carpeta.</dd></div>
                <div><dt><span class="badge badge--indigo">En verde</span></dt><dd>Marcado en verde: se dejó intacto.</dd></div>
                <div><dt><span class="badge badge--gray">Sin participante</span></dt><dd>Carpeta que sobra: se copia sin cambios.</dd></div>
              </dl>
              <p class="footnote">Haga clic en cualquier participante o municipio para ver su detalle.</p>
            </div>
            <figure class="art">
              <div class="mini-stats">
                <div><small>Procesados</small><b class="tabular">202</b></div>
                <div><small>Sin carpeta</small><b class="tabular c-orange">3</b></div>
                <div><small>En verde</small><b class="tabular c-indigo">4</b></div>
              </div>
              <div class="mock-group">
                <div class="mock-row">
                  <span class="tile tile--orange"><PhWarning :size="17" weight="fill" /></span>
                  <span class="mock-text"><b>Advertencias</b><small>Revise antes de entregar</small></span>
                  <span class="mock-count">2 <PhCaretRight :size="11" weight="bold" /></span>
                </div>
              </div>
            </figure>
          </div>
        </article>

        <!-- 8 -->
        <article :id="STEPS[7].id" class="step reveal">
          <StepHead :n="8" :icon="PhDownloadSimple" tone="green" :title="STEPS[7].title" />
          <div class="step-body step-body--stack">
            <div class="step-text">
              <p>
                Descargue el ZIP. Trae la misma estructura que subió, con las carpetas renombradas en mayúscula y los
                Excel actualizados en su lugar.
              </p>
            </div>
            <figure class="art anatomy-art">
              <div class="anatomy">
                <span v-for="(p, i) in ANATOMY" :key="i" class="seg" :class="`seg--${p.tone}`">
                  <span class="seg-value mono">{{ p.value }}</span>
                  <span class="seg-label">{{ p.label }}</span>
                </span>
              </div>
              <ul class="checks checks--grid">
                <li><PhCheckCircle weight="fill" /> <span><strong>N°</strong>: consecutivo del municipio, sigue al Inventario.</span></li>
                <li><PhCheckCircle weight="fill" /> <span><strong>Nombre</strong>: primer nombre y primer apellido.</span></li>
                <li><PhCheckCircle weight="fill" /> <span>Todo en mayúscula, conservando la Ñ.</span></li>
                <li><PhCheckCircle weight="fill" /> <span>Inventario y Lista de Chequeo con las filas nuevas al final.</span></li>
              </ul>
            </figure>
          </div>
        </article>

        <!-- Problems -->
        <section id="problemas" class="problems reveal">
          <div class="problems-head">
            <span class="tile tile--lg tile--red"><PhLifebuoy :size="26" weight="fill" /></span>
            <div>
              <h2 class="title-2">Problemas frecuentes</h2>
              <p class="footnote">Qué significa y qué hacer.</p>
            </div>
          </div>
          <div class="problem-grid">
            <div v-for="p in PROBLEMS" :key="p.title" class="problem">
              <component :is="p.icon" :size="20" weight="fill" :class="`c-${p.tone}`" />
              <p class="problem-title">{{ p.title }}</p>
              <p class="footnote">{{ p.text }}</p>
            </div>
          </div>
        </section>

        <!-- CTA -->
        <div class="cta reveal">
          <div>
            <h2 class="title-2">Listo para empezar</h2>
            <p class="footnote">Tenga a mano la Base Principal y el ZIP de la entrega.</p>
          </div>
          <button class="btn btn--primary btn--lg" type="button" @click="$emit('start')">
            Encarpetar una entrega <PhArrowRight :size="18" weight="bold" />
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, onActivated, watch, nextTick, h } from 'vue'
import {
  PhListNumbers, PhClock, PhArrowRight, PhLifebuoy, PhMicrosoftExcelLogo, PhCheckCircle, PhPaintBucket,
  PhTreeStructure, PhFileZip, PhFolder, PhUploadSimple, PhFolders, PhBuildings, PhCheck, PhStack,
  PhCaretUpDown, PhPlay, PhSpeakerHigh, PhWarningCircle, PhTimer, PhMapPin, PhChartBar, PhWarning,
  PhCaretRight, PhDownloadSimple, PhFolderSimpleDashed, PhFolderOpen, PhPath, PhFileX, PhHourglassMedium,
  PhTextAa,
} from '@phosphor-icons/vue'

const props = defineProps({ target: { type: String, default: '' } })
defineEmits(['start', 'structure'])

const STEPS = [
  { id: 'paso-1', short: 'Base Principal', title: 'Prepare la Base Principal' },
  { id: 'paso-2', short: 'Organizar carpetas', title: 'Organice las carpetas de la entrega' },
  { id: 'paso-3', short: 'Comprimir en ZIP', title: 'Comprima la entrega en un ZIP' },
  { id: 'paso-4', short: 'Subir archivos', title: 'Elija el modo y suba los archivos' },
  { id: 'paso-5', short: 'Elegir entrega', title: 'Confirme qué entrega procesar' },
  { id: 'paso-6', short: 'Procesar', title: 'Revise el resumen y procese' },
  { id: 'paso-7', short: 'Revisar resultado', title: 'Revise el resultado' },
  { id: 'paso-8', short: 'Descargar', title: 'Descargue y verifique' },
]

const ANATOMY = [
  { value: '464', label: 'N° carpeta', tone: 'blue' },
  { value: '_', label: '', tone: 'sep' },
  { value: '4739695', label: 'Cédula', tone: 'indigo' },
  { value: '_', label: '', tone: 'sep' },
  { value: 'JESUS GUACA', label: 'Nombre', tone: 'green' },
  { value: '_', label: '', tone: 'sep' },
  { value: 'LOS CAIMOS', label: 'Predio', tone: 'orange' },
]

const PROBLEMS = [
  { icon: PhFolderSimpleDashed, tone: 'orange', title: 'Participante sin carpeta', text: 'Su carpeta no está en el ZIP o el nombre y el predio no se parecen. Revise la ortografía o agréguela y vuelva a procesar.' },
  { icon: PhFolderOpen, tone: 'indigo', title: 'Carpeta sin participante', text: 'La carpeta no corresponde a nadie de esa entrega. Suele ser de otra entrega o de otro municipio: el sistema sugiere cuál según su DTJ.' },
  { icon: PhPath, tone: 'red', title: 'Rutas demasiado largas', text: 'Windows limita las rutas a 260 caracteres. Active las rutas largas en el servidor (el error trae el comando) o acorte nombres.' },
  { icon: PhFileX, tone: 'red', title: 'No se pudo abrir el RAR', text: 'Descomprima el RAR y vuelva a comprimir la carpeta en formato ZIP.' },
  { icon: PhHourglassMedium, tone: 'blue', title: 'Tarda mucho', text: 'Una entrega de 3 GB toma unos 10 minutos, sobre todo al generar el ZIP. Deje la pestaña abierta; avisará con sonido.' },
  { icon: PhTextAa, tone: 'teal', title: 'Un nombre quedó distinto', text: 'Con tres palabras el sistema decide si la segunda es nombre o apellido. Un doble espacio en el Excel indica que falta el segundo nombre.' },
]

/* Small presentational header for each step */
const StepHead = (p) =>
  h('header', { class: 'step-head' }, [
    h('span', { class: `step-badge tile tile--lg tile--${p.tone}` }, [h(p.icon, { size: 24, weight: 'fill' })]),
    h('div', { class: 'step-titles' }, [
      h('p', { class: 'step-kicker tabular' }, `Paso ${p.n} de 8`),
      h('h2', { class: 'title-2' }, p.title),
    ]),
  ])
StepHead.props = ['n', 'icon', 'tone', 'title']

/* ── Scroll spy ─────────────────────────────────────────────────────── */
const active = ref(STEPS[0].id)
const activeIndex = computed(() => {
  const i = STEPS.findIndex((s) => s.id === active.value)
  return i === -1 ? STEPS.length : i
})
const progress = computed(() => Math.min(1, activeIndex.value / (STEPS.length - 1)))

let spy = null
let reveal = null

function setupObservers() {
  spy?.disconnect()
  reveal?.disconnect()
  spy = new IntersectionObserver(
    (entries) => {
      for (const e of entries) if (e.isIntersecting) active.value = e.target.id
    },
    { rootMargin: '-35% 0px -60% 0px' }
  )
  reveal = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in')
          reveal.unobserve(e.target)
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px' }
  )
  document.querySelectorAll('.guide .step, .guide #problemas').forEach((el) => spy.observe(el))
  document.querySelectorAll('.guide .reveal:not(.is-in)').forEach((el) => reveal.observe(el))
}

function goTo(id, smooth = true) {
  const el = document.getElementById(id)
  if (!el) return
  const top = el.getBoundingClientRect().top + window.scrollY - 92
  window.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' })
}

watch(
  () => props.target,
  async (t) => {
    if (!t) return
    await nextTick()
    setTimeout(() => goTo(t), 60)
  }
)

onMounted(async () => {
  await nextTick()
  setupObservers()
  if (props.target) setTimeout(() => goTo(props.target, false), 60)
})
onActivated(() => setupObservers())
onBeforeUnmount(() => {
  spy?.disconnect()
  reveal?.disconnect()
})
</script>

<style scoped>
.guide { padding-top: 48px; padding-bottom: 40px; }

.hero { display: flex; flex-direction: column; gap: 12px; max-width: 760px; margin-bottom: 48px; }
.hero .large-title { font-size: clamp(34px, 5.6vw, 56px); }
.hero .subhead { max-width: 58ch; }
.hero-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 8px; }
.meta-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 12px;
  border-radius: var(--r-full);
  background: var(--fill);
  font-size: 13px;
  color: var(--text-2);
}
.hero-meta .btn { margin-left: 4px; }

.layout { display: grid; grid-template-columns: 220px 1fr; gap: 48px; align-items: start; }

/* Index */
.toc { position: sticky; top: 92px; }
.toc-title { font-size: 12px; font-weight: 600; color: var(--text-3); margin: 0 0 10px 10px; }
.toc-list { position: relative; list-style: none; }
.toc-list::before,
.toc-list::after {
  content: '';
  position: absolute;
  left: 22px;
  top: 18px;
  width: 2px;
  border-radius: 2px;
}
.toc-list::before { height: calc(100% - 72px); background: var(--fill); }
.toc-list::after {
  height: calc((100% - 72px) * var(--progress));
  background: var(--accent);
  transition: height 420ms var(--ease-out);
}
.toc-item {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 7px 10px;
  border-radius: 12px;
  text-align: left;
  font-size: 14px;
  color: var(--text-2);
  transition: background-color var(--dur-fast) ease, color var(--dur-fast) ease;
}
.toc-item:hover { background: var(--fill); color: var(--text); }
.toc-num {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--bg);
  box-shadow: inset 0 0 0 1.5px var(--fill-strong);
  font-size: 12px;
  font-weight: 600;
  color: var(--text-2);
  transition: background-color 260ms ease, color 260ms ease, box-shadow 260ms ease, transform 300ms var(--ease-out);
}
.toc-item.is-past .toc-num { background: var(--accent); color: #fff; box-shadow: none; }
.toc-item.is-active { color: var(--text); font-weight: 600; }
.toc-item.is-active .toc-num { background: var(--accent); color: #fff; box-shadow: 0 0 0 4px var(--accent-soft); transform: scale(1.06); }

/* Steps */
.steps { display: flex; flex-direction: column; gap: 20px; min-width: 0; }
.step {
  padding: 28px;
  border-radius: var(--r-xl);
  background: var(--bg-grouped);
  box-shadow: var(--shadow-sm), var(--edge-highlight);
  scroll-margin-top: 92px;
}
:deep(.step-head) { display: flex; align-items: center; gap: 14px; margin-bottom: 20px; }
:deep(.step-kicker) { font-size: 12px; font-weight: 600; color: var(--text-3); margin-bottom: 2px; }

.step-body { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; align-items: center; }
.step-body--stack { grid-template-columns: 1fr; }
.step-text { display: flex; flex-direction: column; gap: 14px; font-size: 15px; line-height: 1.55; color: var(--text-2); }
.step-text strong { color: var(--text); font-weight: 600; }

.checks { list-style: none; display: flex; flex-direction: column; gap: 9px; }
.checks li { display: flex; gap: 10px; font-size: 14px; line-height: 1.45; color: var(--text-2); }
.checks li > svg { flex: 0 0 18px; width: 18px; height: 18px; margin-top: 1px; color: var(--green); }
.checks li.is-green { padding: 10px 12px; border-radius: var(--r-md); background: var(--green-soft); color: var(--text); }
.checks--grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 20px; margin-top: 20px; }

/* Art */
.art { display: flex; flex-direction: column; gap: 10px; padding: 18px; border-radius: var(--r-lg); background: var(--bg-inset); min-width: 0; }
.art--center { align-items: center; justify-content: center; min-height: 200px; }
.art figcaption { text-align: center; }

.sheet { display: flex; flex-direction: column; border-radius: 10px; overflow: hidden; background: var(--bg-grouped); box-shadow: var(--edge-highlight); font-size: 11.5px; }
.sheet-row { position: relative; display: grid; grid-template-columns: 1fr 1fr 1.2fr 0.7fr 1.1fr; align-items: center; box-shadow: inset 0 -0.5px 0 var(--separator); }
.sheet-row span { padding: 9px 8px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; box-shadow: inset -0.5px 0 0 var(--separator); }
.sheet-head span { font-size: 10px; font-weight: 700; color: var(--text-3); background: var(--fill); }
.sheet-row .sheet-tag { box-shadow: none; padding: 4px 6px; opacity: 1 !important; }
.sheet-row .badge { font-style: normal; height: 20px; font-size: 11px; padding: 0 6px; }
.sheet-row.is-faded span { opacity: 0.45; }
.cell-yellow { background: #ffff00; color: #1d1d1f; }
.cell-green { background: #a9d08e; color: #1d1d1f; font-weight: 600; }

.tree { font-family: var(--font-mono); font-size: 12px; line-height: 1.7; color: var(--text-3); white-space: pre; overflow-x: auto; }
.t-root { color: var(--text); font-weight: 600; }
.t-dir { color: var(--accent); }
.t-mun { color: var(--orange); font-weight: 600; }
.t-xls { color: var(--green); }

.more-link {
  align-self: center;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: var(--r-full);
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 13px;
  font-weight: 600;
}
.more-link:hover { background: color-mix(in srgb, var(--accent) 20%, transparent); }
.zip-flow { display: flex; align-items: center; gap: 22px; }
.zip-item { display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; }
.zip-name { font-size: 14px; font-weight: 600; color: var(--text); margin-top: 4px; }
.zip-name mark { background: var(--orange-soft); color: var(--orange); border-radius: 4px; padding: 0 3px; }
.zip-arrow { color: var(--text-3); }

.modes { display: flex; flex-direction: column; gap: 10px; }
.mode { display: flex; gap: 12px; padding: 12px 14px; border-radius: var(--r-md); background: var(--bg-inset); }
.mode-title { font-size: 14px; font-weight: 600; color: var(--text); }

.mock { display: flex; flex-direction: column; gap: 12px; }
.mock-seg { display: grid; grid-template-columns: 1fr 1fr; padding: 3px; border-radius: 10px; background: var(--fill); font-size: 12px; text-align: center; color: var(--text-2); }
.mock-seg span { padding: 6px; border-radius: 8px; }
.mock-seg .is-on { background: var(--bg-elevated); color: var(--text); font-weight: 600; box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1); }
.mock-group { border-radius: 14px; background: var(--bg-grouped); box-shadow: var(--edge-highlight); overflow: hidden; }
.mock-row { display: flex; align-items: center; gap: 12px; padding: 10px 12px; }
.mock-row + .mock-row { box-shadow: inset 0 0.5px 0 var(--separator); }
.mock-row.is-drag { background: var(--accent-soft); box-shadow: inset 0 0 0 2px var(--accent); }
.mock-row .tile { width: 32px; height: 32px; border-radius: 9px; }
.mock-text { flex: 1; display: flex; flex-direction: column; min-width: 0; }
.mock-text b { font-size: 13px; font-weight: 600; color: var(--text); }
.mock-text small { font-size: 11.5px; color: var(--text-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mock-select { display: inline-flex; align-items: center; gap: 8px; padding: 6px 10px; border-radius: 8px; background: var(--fill); font-size: 12px; color: var(--text); }
.mock-count { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: var(--text-2); }

.mini-progress { position: relative; width: 120px; height: 120px; }
.mini-ring { width: 100%; height: 100%; transform: rotate(-90deg); }
.mr-track { fill: none; stroke: var(--fill); stroke-width: 9; }
.mr-fill { fill: none; stroke: var(--accent); stroke-width: 9; stroke-linecap: round; stroke-dasharray: 314.16; stroke-dashoffset: 132; }
.mini-value { position: absolute; inset: 0; display: grid; place-items: center; font-family: var(--font-display); font-size: 30px; font-weight: 650; letter-spacing: -0.03em; }
.mini-value small { font-size: 14px; color: var(--text-2); }
.chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; margin-top: 8px; }

.terms { display: flex; flex-direction: column; gap: 10px; }
.terms div { display: grid; grid-template-columns: 124px 1fr; gap: 10px; align-items: baseline; }
.terms dd { font-size: 14px; }

.mini-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.mini-stats div { display: flex; flex-direction: column; gap: 4px; padding: 12px; border-radius: 12px; background: var(--bg-grouped); box-shadow: var(--edge-highlight); }
.mini-stats small { font-size: 11.5px; color: var(--text-2); }
.mini-stats b { font-family: var(--font-display); font-size: 26px; font-weight: 650; letter-spacing: -0.03em; line-height: 1; }

.anatomy-art { padding: 28px 24px 24px; }
.anatomy { display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-start; gap: 2px; }
.seg { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.seg-value { font-size: clamp(14px, 2.3vw, 22px); font-weight: 600; padding: 8px 10px; border-radius: 10px; letter-spacing: 0; }
.seg-label { font-size: 11.5px; font-weight: 600; color: var(--text-2); }
.seg--blue .seg-value { background: var(--accent-soft); color: var(--accent); }
.seg--indigo .seg-value { background: var(--indigo-soft); color: var(--indigo); }
.seg--green .seg-value { background: var(--green-soft); color: var(--green); }
.seg--orange .seg-value { background: var(--orange-soft); color: var(--orange); }
.seg--sep .seg-value { padding: 8px 1px; color: var(--text-3); }

.c-blue { color: var(--accent); }
.c-indigo { color: var(--indigo); }
.c-orange { color: var(--orange); }
.c-red { color: var(--red); }
.c-teal { color: var(--teal); }
.c-green { color: var(--green); }

/* Problems */
.problems { padding: 28px; border-radius: var(--r-xl); background: var(--bg-grouped); box-shadow: var(--shadow-sm), var(--edge-highlight); scroll-margin-top: 92px; }
.problems-head { display: flex; align-items: center; gap: 14px; margin-bottom: 20px; }
.problem-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
.problem { display: flex; flex-direction: column; gap: 6px; padding: 16px; border-radius: var(--r-lg); background: var(--bg-inset); }
.problem-title { font-size: 15px; font-weight: 600; margin-top: 4px; }

/* CTA */
.cta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 28px;
  border-radius: var(--r-xl);
  background: var(--accent);
  color: #fff;
}
.cta .title-2 { color: #fff; }
.cta .footnote { color: rgba(255, 255, 255, 0.8); margin-top: 4px; }
.cta .btn--primary { background: #fff; color: #0071e3; }
.cta .btn--primary:hover { background: rgba(255, 255, 255, 0.9); }

/* Scroll reveal */
.reveal { opacity: 0; transform: translateY(18px); filter: blur(4px); transition: opacity 600ms var(--ease-out), transform 700ms var(--ease-out), filter 600ms var(--ease-out); }
.reveal.is-in { opacity: 1; transform: none; filter: none; }

@media (max-width: 980px) {
  .layout { grid-template-columns: 1fr; gap: 0; }
  .toc { display: none; }
}
@media (max-width: 760px) {
  .step, .problems, .cta { padding: 22px 18px; }
  .step-body { grid-template-columns: 1fr; }
  .checks--grid, .problem-grid { grid-template-columns: 1fr; }
  .cta { flex-direction: column; align-items: stretch; }
  .terms div { grid-template-columns: 1fr; gap: 4px; }
}
@media (prefers-reduced-motion: reduce) {
  .reveal { opacity: 1; transform: none; filter: none; }
}
</style>
