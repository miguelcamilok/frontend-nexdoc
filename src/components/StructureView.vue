<template>
  <section class="structure container">
    <!-- Hero -->
    <header class="hero rise">
      <p class="eyebrow">Modo entrega completa</p>
      <h1 class="large-title">Cómo organizar las carpetas<br />de una entrega</h1>
      <p class="subhead">
        El sistema acepta dos formas de organizar el comprimido. Elija la que use su equipo: explore cada carpeta
        y vea exactamente qué hace el sistema con ella.
      </p>
    </header>

    <!-- Option picker -->
    <div class="options rise" style="--i: 1" role="tablist" aria-label="Opción de estructura">
      <button
        v-for="o in OPTIONS"
        :key="o.value"
        type="button"
        role="tab"
        class="option"
        :class="{ 'is-active': option === o.value }"
        :aria-selected="option === o.value"
        @click="selectOption(o.value)"
      >
        <span class="option-letter">{{ o.letter }}</span>
        <span class="option-text">
          <span class="option-title">{{ o.title }}</span>
          <span class="option-sub">{{ o.sub }}</span>
        </span>
        <span class="option-check"><PhCheck :size="13" weight="bold" /></span>
      </button>
    </div>

    <!-- Explorer -->
    <div class="explorer rise" style="--i: 2">
      <div class="finder">
        <div class="finder-bar">
          <span class="dots"><i /><i /><i /></span>
          <span class="finder-title mono">{{ current.zip }}</span>
          <span class="finder-hint">Haga clic en una carpeta</span>
        </div>
        <Transition name="swap" mode="out-in">
          <ul :key="option" class="tree" role="tree">
            <li
              v-for="n in current.nodes"
              :key="n.id"
              role="treeitem"
              :aria-selected="selected === n.id"
            >
              <button
                type="button"
                class="node"
                :class="[`node--${n.kind}`, { 'is-selected': selected === n.id }]"
                :style="{ '--depth': n.depth }"
                @click="selectNode(n.id)"
              >
                <span class="node-guides" aria-hidden="true">
                  <i v-for="d in n.depth" :key="d" />
                </span>
                <component :is="KIND[n.kind].icon" :size="17" weight="fill" class="node-icon" />
                <span class="node-name mono">{{ n.name }}</span>
                <span v-if="n.tag" class="node-tag">{{ n.tag }}</span>
              </button>
            </li>
          </ul>
        </Transition>
        <div class="legend">
          <span v-for="k in legendKinds" :key="k" class="legend-item">
            <component :is="KIND[k].icon" :size="13" weight="fill" :class="`c-${KIND[k].tone}`" />
            {{ KIND[k].label }}
          </span>
        </div>
      </div>

      <aside class="inspector" aria-live="polite">
        <Transition name="swap" mode="out-in">
          <div :key="selectedNode.id" class="inspector-inner">
            <span class="kind-badge" :class="`badge--${KIND[selectedNode.kind].tone}`">
              <component :is="KIND[selectedNode.kind].icon" :size="14" weight="fill" />
              {{ KIND[selectedNode.kind].label }}
            </span>
            <p class="inspector-name mono">{{ selectedNode.name }}</p>
            <p class="inspector-what">{{ detail.what }}</p>

            <p class="inspector-label">Cómo lo lee el sistema</p>
            <ul class="bullets">
              <li v-for="(b, i) in detail.how" :key="i">
                <PhArrowElbowDownRight :size="14" weight="bold" />
                <span v-html="b" />
              </li>
            </ul>

            <template v-if="detail.examples">
              <p class="inspector-label">Nombres válidos</p>
              <div class="chips">
                <span v-for="e in detail.examples" :key="e" class="chip mono">{{ e }}</span>
              </div>
            </template>

            <p v-if="detail.tip" class="tip">
              <PhLightbulb :size="16" weight="fill" />
              <span>{{ detail.tip }}</span>
            </p>
          </div>
        </Transition>
      </aside>
    </div>

    <!-- How it reads -->
    <section class="block rise" style="--i: 3">
      <div class="block-head">
        <h2 class="title-2">Qué hace el sistema con el comprimido</h2>
        <p class="footnote">Es el mismo recorrido para las dos opciones. Por eso se pueden mezclar.</p>
      </div>
      <ol class="flow">
        <li v-for="(f, i) in FLOW" :key="f.title" class="flow-step">
          <span class="flow-num tabular">{{ i + 1 }}</span>
          <component :is="f.icon" :size="22" weight="fill" class="flow-icon" />
          <p class="flow-title">{{ f.title }}</p>
          <p class="footnote">{{ f.text }}</p>
        </li>
      </ol>
    </section>

    <!-- Names -->
    <section class="block rise" style="--i: 4">
      <div class="block-head">
        <h2 class="title-2">Nombres de carpeta de municipio</h2>
        <p class="footnote">
          Se comparan con los municipios de la Base Principal, sin importar mayúsculas, tildes ni sufijos comunes.
        </p>
      </div>
      <div class="group names">
        <div class="names-row names-head">
          <span>Nombre de la carpeta</span><span>Se reconoce como</span><span>Por qué</span>
        </div>
        <div v-for="r in NAMES" :key="r.folder" class="names-row">
          <span class="mono names-folder">{{ r.folder }}</span>
          <span class="names-result">
            <component :is="r.ok === true ? PhCheckCircle : r.ok === 'box' ? PhArrowSquareIn : PhXCircle" :size="17" weight="fill" :class="r.ok === true ? 'c-green' : r.ok === 'box' ? 'c-blue' : 'c-red'" />
            {{ r.result }}
          </span>
          <span class="footnote">{{ r.why }}</span>
        </div>
      </div>
    </section>

    <!-- Rules -->
    <section class="block rules rise" style="--i: 5">
      <div class="rule-card">
        <span class="tile tile--lg tile--green"><PhMicrosoftExcelLogo :size="26" weight="fill" /></span>
        <h3 class="title-3">Los Excel de cada municipio</h3>
        <ul class="bullets">
          <li><PhCheck :size="14" weight="bold" /><span>Deben estar <b>directamente</b> dentro de una carpeta del municipio (la del municipio o la de <b>BASES DE DATOS</b>), no en subcarpetas.</span></li>
          <li><PhCheck :size="14" weight="bold" /><span>Se reconocen por el nombre: <b>inventario</b>, <b>formato único</b> o <b>FUID</b> → Inventario; <b>chequeo</b> o <b>checklist</b> → Lista de Chequeo.</span></li>
          <li><PhCheck :size="14" weight="bold" /><span>Si hay más de uno, se usa el que tenga el número de carpeta más alto y se avisa.</span></li>
          <li><PhX :size="14" weight="bold" class="c-red" /><span>Si falta alguno, ese municipio se copia sin procesar.</span></li>
          <li><PhX :size="14" weight="bold" class="c-red" /><span>Los archivos temporales de Excel abierto (<span class="mono">~$…</span>) se ignoran: cierre los Excel antes de comprimir.</span></li>
        </ul>
      </div>
      <div class="rule-card">
        <span class="tile tile--lg tile--blue"><PhFolderSimpleUser :size="26" weight="fill" /></span>
        <h3 class="title-3">Las carpetas de participante</h3>
        <ul class="bullets">
          <li><PhCheck :size="14" weight="bold" /><span>El nombre es libre. Se reconoce primero por la <b>cédula</b> en el nombre, luego por <b>nombre y predio</b> parecidos y, si no, leyendo el <b>PDF DTJ</b>.</span></li>
          <li><PhCheck :size="14" weight="bold" /><span>Recomendado: <span class="mono">CÉDULA_NOMBRE APELLIDO_PREDIO</span>. Es la forma más segura.</span></li>
          <li><PhCheck :size="14" weight="bold" /><span>Adentro, las secciones numeradas: <span class="mono">1. SOLICITUD…</span>, <span class="mono">2. EXPEDIENTE CONFORMADO</span>, <span class="mono">3. IMPULSO PROCESAL</span>.</span></li>
          <li><PhCheck :size="14" weight="bold" /><span>El DTJ de <span class="mono">2. EXPEDIENTE CONFORMADO</span> define la ruta jurídica y ayuda a separar predios del mismo participante.</span></li>
          <li><PhX :size="14" weight="bold" class="c-red" /><span>No meta carpetas de participante sueltas en la raíz o dentro de un responsable: deben estar dentro de su municipio.</span></li>
        </ul>
      </div>
    </section>

    <!-- Before / after -->
    <section class="block rise" style="--i: 6">
      <div class="block-head">
        <h2 class="title-2">Cómo queda el resultado</h2>
        <p class="footnote">
          El ZIP de resultado conserva su estructura. Solo cambian los nombres de las carpetas de participante y los Excel se
          actualizan donde estaban.
        </p>
      </div>
      <div class="group diff">
        <div v-for="d in DIFF" :key="d.before" class="diff-row">
          <span class="diff-path mono">{{ d.path }}</span>
          <span class="diff-before mono">{{ d.before }}</span>
          <PhArrowRight :size="16" class="diff-arrow" />
          <span class="diff-after mono">{{ d.after }}</span>
        </div>
      </div>
      <p class="footnote diff-note">
        <PhInfo :size="15" weight="fill" /> Las carpetas quedan en el mismo responsable donde estaban. La numeración es continua por
        municipio, aunque esté repartido entre AMANDA, DIANA y DORITA.
      </p>
    </section>

    <!-- Compare -->
    <section class="block rise" style="--i: 7">
      <div class="block-head">
        <h2 class="title-2">¿Cuál usar?</h2>
      </div>
      <div class="compare">
        <div v-for="o in OPTIONS" :key="o.value" class="compare-card" :class="{ 'is-active': option === o.value }">
          <div class="compare-head">
            <span class="option-letter">{{ o.letter }}</span>
            <div>
              <p class="title-3">{{ o.title }}</p>
              <p class="footnote">{{ o.sub }}</p>
            </div>
          </div>
          <p class="compare-when">{{ o.when }}</p>
          <ul class="bullets">
            <li v-for="p in o.pros" :key="p"><PhCheck :size="14" weight="bold" class="c-green" /><span>{{ p }}</span></li>
            <li v-for="c in o.cons" :key="c"><PhMinus :size="14" weight="bold" class="c-orange" /><span>{{ c }}</span></li>
          </ul>
          <button class="btn btn--secondary btn--sm" type="button" @click="selectOption(o.value, true)">Ver en el explorador</button>
        </div>
      </div>
      <p class="mix">
        <PhShuffle :size="18" weight="fill" />
        <span><b>Se pueden mezclar.</b> Un municipio puede venir por responsable y otro directo en la raíz: el sistema busca los municipios en cualquier nivel (hasta 3) y los une.</span>
      </p>
    </section>

    <!-- Checklist -->
    <section class="block rise" style="--i: 8">
      <div class="block-head">
        <h2 class="title-2">Antes de comprimir</h2>
        <p class="footnote">{{ doneCount }} de {{ CHECKLIST.length }} revisados</p>
      </div>
      <div class="group">
        <label v-for="(c, i) in CHECKLIST" :key="c" class="check-row">
          <input v-model="checks[i]" type="checkbox" class="sr-only" @change="onCheck" />
          <span class="checkbox" :class="{ on: checks[i] }"><PhCheck :size="13" weight="bold" /></span>
          <span :class="{ done: checks[i] }">{{ c }}</span>
        </label>
      </div>
    </section>

    <!-- CTA -->
    <div class="cta rise" style="--i: 9">
      <div>
        <h2 class="title-2">¿Todo listo?</h2>
        <p class="footnote">Suba la Base Principal y el ZIP en modo entrega completa.</p>
      </div>
      <div class="cta-actions">
        <button class="btn btn--glass btn--lg" type="button" @click="$emit('guide')">Ver la guía</button>
        <button class="btn btn--white btn--lg" type="button" @click="$emit('start')">
          Encarpetar entrega <PhArrowRight :size="18" weight="bold" />
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import {
  PhCheck, PhX, PhMinus, PhCheckCircle, PhXCircle, PhArrowSquareIn, PhArrowRight, PhArrowElbowDownRight,
  PhLightbulb, PhInfo, PhShuffle, PhFileZip, PhFolderOpen, PhFolderUser, PhMapPinArea, PhDatabase,
  PhFolderSimpleUser, PhFolderSimple, PhFilePdf, PhTable, PhListChecks, PhMicrosoftExcelLogo,
  PhMagnifyingGlass, PhStack, PhFiles, PhDownloadSimple,
} from '@phosphor-icons/vue'
import { playSound } from '../composables/useSound.js'

defineEmits(['start', 'guide'])

/* ── Kinds ──────────────────────────────────────────────────────────── */
const KIND = {
  zip: { label: 'Comprimido', icon: PhFileZip, tone: 'orange' },
  root: { label: 'Carpeta de la entrega', icon: PhFolderOpen, tone: 'gray' },
  responsable: { label: 'Responsable', icon: PhFolderUser, tone: 'blue' },
  municipio: { label: 'Municipio', icon: PhMapPinArea, tone: 'orange' },
  bases: { label: 'Bases de datos', icon: PhDatabase, tone: 'teal' },
  participante: { label: 'Participante', icon: PhFolderSimpleUser, tone: 'indigo' },
  seccion: { label: 'Sección', icon: PhFolderSimple, tone: 'gray' },
  pdf: { label: 'Documento', icon: PhFilePdf, tone: 'red' },
  inventario: { label: 'Inventario', icon: PhTable, tone: 'green' },
  checklist: { label: 'Lista de Chequeo', icon: PhListChecks, tone: 'green' },
  suelto: { label: 'Archivo suelto', icon: PhMicrosoftExcelLogo, tone: 'gray' },
}

/* ── Trees ──────────────────────────────────────────────────────────── */
const n = (id, depth, kind, name, tag) => ({ id, depth, kind, name, tag })

const TREES = {
  municipio: {
    zip: 'ENTREGA 9.zip',
    first: 'a-bal',
    nodes: [
      n('a-root', 0, 'root', 'ENTREGA 9/'),
      n('a-bal', 1, 'municipio', 'BALBOA_cargados por Dora/', 'BALBOA'),
      n('a-p1', 2, 'participante', '1059360915_OLGA MUÑOZ_EL JARDIN/'),
      n('a-s1', 3, 'seccion', '1. SOLICITUD A LA FORMALIZACION/'),
      n('a-s2', 3, 'seccion', '2. EXPEDIENTE CONFORMADO/'),
      n('a-dtj', 4, 'pdf', 'DTJ OLGA MUÑOZ_EL JARDIN.pdf', 'DTJ'),
      n('a-s3', 3, 'seccion', '3. IMPULSO PROCESAL/'),
      n('a-p2', 2, 'participante', 'Alexander Perez Navarro_los pinos/'),
      n('a-inv', 2, 'inventario', 'Balboa_Formato_Unico_de_Inventario.xlsx'),
      n('a-chk', 2, 'checklist', 'LISTA DE CHEQUEO BALBOA.xlsx'),
      n('a-bal2', 1, 'municipio', 'BOLBOA_2/', 'BALBOA'),
      n('a-p3', 2, 'participante', 'Albeiro Samboni Castro_la esperanza/'),
      n('a-suc', 1, 'municipio', 'SUCRE/', 'Sucre'),
      n('a-p4', 2, 'participante', '1131024158_LUZ RUIZ_PEÑA COLORADA/'),
      n('a-inv2', 2, 'inventario', 'Sucre_Formato_Unico_de_Inventario.xlsx'),
      n('a-chk2', 2, 'checklist', 'LISTA DE CHEQUEO SUCRE.xlsx'),
    ],
  },
  responsable: {
    zip: 'ENTREGA 13.zip',
    first: 'b-amanda',
    nodes: [
      n('b-root', 0, 'root', 'ENTREGA 13/'),
      n('b-amanda', 1, 'responsable', 'AMANDA/'),
      n('b-a-bal', 2, 'municipio', 'BALBOA/', 'BALBOA'),
      n('b-p1', 3, 'participante', '1002836087_ANDERSON GAVIRIA_EL AGUACATE/'),
      n('b-s1', 4, 'seccion', '1. SOLICITUD A LA FORMALIZACION/'),
      n('b-s2', 4, 'seccion', '2. EXPEDIENTE CONFORMADO/'),
      n('b-dtj', 5, 'pdf', 'DTJ ANDERSON GAVIRIA - EL AGUACATE.pdf', 'DTJ'),
      n('b-a-tam', 2, 'municipio', 'TAMBO/', 'El Tambo'),
      n('b-diana', 1, 'responsable', 'DIANA/'),
      n('b-d-bal', 2, 'municipio', 'BALBOA/', 'BALBOA'),
      n('b-p2', 3, 'participante', '76284932_HEBER CHILITO_EL GUANABANO/'),
      n('b-dorita', 1, 'responsable', 'DORITA/'),
      n('b-o-bal', 2, 'municipio', 'BALBOA/', 'BALBOA'),
      n('b-p3', 3, 'participante', 'Ana Leidy Cordoba Guamanga_el aguacate/'),
      n('b-bases', 1, 'bases', 'BASES DE DATOS/'),
      n('b-x-bal', 2, 'municipio', 'BALBOA/', 'BALBOA'),
      n('b-inv', 3, 'inventario', 'Balboa_Formato_Unico_de_Inventario_Documental.xlsx'),
      n('b-chk', 3, 'checklist', 'LISTA DE CHEQUEO BALBOA.xlsx'),
      n('b-x-tam', 2, 'municipio', 'EL TAMBO/', 'El Tambo'),
      n('b-loose', 1, 'suelto', 'BD EXPEDIENTES DRI2 DRI3.xlsx'),
    ],
  },
}

/* ── Explanations ───────────────────────────────────────────────────── */
const PARTICIPANTE = {
  what: 'La carpeta de un participante con sus documentos. Es lo que se renombra.',
  how: [
    'Se cruza con la Base Principal: primero por <b>cédula</b> en el nombre, luego por <b>nombre y predio</b>, y si no aparece, leyendo el <b>PDF DTJ</b>.',
    'Se renombra a <b>N_CÉDULA_NOMBRE APELLIDO_PREDIO</b> en mayúscula y queda en el mismo lugar.',
    'Si el participante está marcado en <b>verde</b> en la Base Principal, no se toca.',
    'Si no corresponde a nadie de la entrega, aparece en <b>Carpetas sin participante</b> y se copia igual.',
  ],
}
const SECCION = {
  what: 'Subcarpeta del expediente del participante.',
  how: [
    'No se renombra ni se mueve.',
    'Se revisa para completar la Lista de Chequeo (qué documentos hay).',
    'En <b>2. EXPEDIENTE CONFORMADO</b> se busca el DTJ con preferencia.',
  ],
  tip: 'Mantenga los prefijos numéricos (1., 2., 3.). Además de ordenar, le indican al sistema que esa carpeta es un participante.',
}

const DETAILS = {
  // Option A
  'a-root': {
    what: 'La carpeta que queda dentro del ZIP. Suele llamarse igual que el comprimido.',
    how: [
      'Si el ZIP trae una sola carpeta, el sistema entra en ella y la toma como raíz.',
      'Si el nombre del ZIP no trae número, se toma el de esta carpeta: <b>ENTREGA 9</b> → entrega 9.',
      'Cada carpeta que haya adentro se compara con los municipios de la Base Principal.',
    ],
  },
  'a-bal': {
    what: 'Carpeta de un municipio. Contiene los participantes y los Excel de ese municipio.',
    how: [
      'El nombre se limpia: <b>“_cargados por Dora”</b> se ignora y queda <b>BALBOA</b>.',
      'Se compara con los municipios de la Base Principal tolerando tildes y errores de escritura.',
      'Los Excel que estén directamente aquí se usan para este municipio.',
    ],
    examples: ['BALBOA', 'Balboa', 'BALBOA_cargados por Dora', 'BALBOA (1)', 'BALBOA final'],
  },
  'a-bal2': {
    what: 'Otra carpeta del mismo municipio, con el nombre mal escrito y un sufijo.',
    how: [
      '<b>“_2”</b> se ignora y <b>BOLBOA</b> se reconoce como <b>BALBOA</b> (parecido mayor al 80 %).',
      'Se <b>une</b> con BALBOA_cargados por Dora: mismos Excel y numeración continua.',
      'No necesita tener sus propios Excel.',
    ],
    tip: 'Útil cuando un municipio se entregó en varias tandas o lo armaron dos personas.',
  },
  'a-suc': {
    what: 'Carpeta de otro municipio con sus propios participantes y Excel.',
    how: ['Se procesa aparte, con su propia numeración.', 'Si en esta entrega no tiene participantes, se copia sin cambios y se avisa.'],
  },
  'a-p1': { ...PARTICIPANTE, tip: 'Este nombre ya trae la cédula: es la forma más segura de que coincida.' },
  'a-p2': { ...PARTICIPANTE, tip: 'Sin cédula también funciona: se compara “Alexander Perez Navarro” y “los pinos” con la Base Principal.' },
  'a-p3': PARTICIPANTE,
  'a-p4': PARTICIPANTE,
  'a-s1': SECCION,
  'a-s2': SECCION,
  'a-s3': SECCION,
  'a-dtj': {
    what: 'Informe técnico jurídico (DTJ) del predio.',
    how: [
      'Se reconoce porque su nombre contiene <b>DTJ</b> o <b>informe</b>.',
      'De aquí se lee la <b>ruta jurídica</b>; si difiere del Excel, gana el PDF y se marca “corregida”.',
      'Si la carpeta no coincide por nombre, se busca el participante leyendo este PDF.',
    ],
  },
  'a-inv': {
    what: 'Formato Único de Inventario Documental del municipio.',
    how: [
      'Se reconoce por contener <b>inventario</b>, <b>formato único</b> o <b>FUID</b> en el nombre.',
      'Su último N° de carpeta define desde dónde sigue la numeración.',
      'Las filas nuevas se agregan al final y el archivo queda en el mismo lugar dentro del resultado.',
    ],
  },
  'a-chk': {
    what: 'Lista de Chequeo del municipio.',
    how: [
      'Se reconoce por contener <b>chequeo</b> o <b>checklist</b> en el nombre.',
      'Se agregan filas separadas por ruta: hoja <b>RUTA ADMINISTRATIVA</b> y hoja <b>RUTA NOTARIAL</b>.',
    ],
  },
  'a-inv2': null,
  'a-chk2': null,

  // Option B
  'b-root': {
    what: 'La carpeta de la entrega. Aquí no hay municipios directos sino una carpeta por responsable.',
    how: [
      'Las carpetas que no son un municipio se abren y se buscan municipios adentro (hasta 3 niveles).',
      'El número de entrega se toma del nombre del ZIP o de esta carpeta.',
      'Los archivos sueltos se copian tal cual al resultado.',
    ],
  },
  'b-amanda': {
    what: 'Carpeta de una persona del equipo. Su nombre puede ser cualquiera.',
    how: [
      '<b>AMANDA</b> no es un municipio, así que el sistema la abre y busca municipios adentro.',
      'No se renombra ni cambia de lugar: el resultado conserva la carpeta AMANDA.',
      'Un responsable puede tener varios municipios.',
    ],
    examples: ['AMANDA', 'DIANA', 'DORITA', 'EQUIPO NORTE', 'Revisión Juan'],
    tip: 'Evite nombrar un responsable igual que un municipio (p. ej. “LA VEGA”): se tomaría como municipio.',
  },
  'b-diana': null,
  'b-dorita': null,
  'b-a-bal': {
    what: 'Municipio dentro de un responsable.',
    how: [
      'Se reconoce igual que en la opción A.',
      'Se <b>une</b> con los BALBOA de DIANA, DORITA y BASES DE DATOS: un solo grupo, una sola numeración.',
    ],
    examples: ['BALBOA', 'Balboa', 'BALBOA_2'],
  },
  'b-a-tam': {
    what: 'Municipio con el nombre incompleto.',
    how: [
      '<b>TAMBO</b> se reconoce como <b>El Tambo</b>, que es como aparece en la Base Principal.',
      'Se une con <b>EL TAMBO</b> de BASES DE DATOS y de los demás responsables.',
    ],
  },
  'b-d-bal': null,
  'b-o-bal': null,
  'b-p1': { ...PARTICIPANTE, tip: 'Ya viene con la cédula: coincide al instante.' },
  'b-p2': PARTICIPANTE,
  'b-p3': {
    ...PARTICIPANTE,
    tip: 'Sin cédula y en minúscula también sirve. En la Entrega 13 quedó como 470_1059357865_ANA CORDOBA_EL AGUACATE.',
  },
  'b-s1': SECCION,
  'b-s2': SECCION,
  'b-dtj': null,
  'b-bases': {
    what: 'Carpeta que centraliza los Excel de todos los municipios.',
    how: [
      'Para el sistema es un contenedor más: la abre y encuentra las carpetas de municipio.',
      'Cada <b>BALBOA</b>, <b>EL TAMBO</b>… de aquí se une con los del mismo nombre de los responsables.',
      'No hace falta que tenga participantes.',
    ],
    tip: 'Así cada responsable solo entrega carpetas y una sola persona mantiene los Excel.',
  },
  'b-x-bal': {
    what: 'Carpeta del municipio que solo guarda sus Excel.',
    how: [
      'Se une al grupo BALBOA; sus Excel son los que usa todo el municipio.',
      'Los Excel actualizados se devuelven aquí mismo.',
    ],
  },
  'b-x-tam': {
    what: 'Excel de El Tambo, agrupados con TAMBO de AMANDA.',
    how: ['Mismo comportamiento que BALBOA: el nombre puede variar un poco.'],
  },
  'b-inv': null,
  'b-chk': null,
  'b-loose': {
    what: 'Un archivo suelto en la raíz, por ejemplo la Base Principal.',
    how: [
      'No se procesa: la Base Principal que se usa es la que suba en el formulario.',
      'Se copia sin cambios al ZIP de resultado.',
    ],
  },
}
// Nodes that share an explanation with a sibling
const ALIAS = {
  'a-inv2': 'a-inv', 'a-chk2': 'a-chk', 'b-diana': 'b-amanda', 'b-dorita': 'b-amanda',
  'b-d-bal': 'b-a-bal', 'b-o-bal': 'b-a-bal', 'b-dtj': 'a-dtj', 'b-inv': 'a-inv', 'b-chk': 'a-chk',
}

/* ── Static content ─────────────────────────────────────────────────── */
const OPTIONS = [
  {
    value: 'municipio',
    letter: 'A',
    title: 'Por municipio',
    sub: 'ENTREGA / MUNICIPIO / participantes',
    when: 'Cuando una sola persona arma la entrega o cada municipio llega completo.',
    pros: ['Menos niveles de carpetas', 'Los Excel están junto a sus participantes'],
    cons: ['Si varias personas trabajan un municipio, hay que juntar sus carpetas'],
  },
  {
    value: 'responsable',
    letter: 'B',
    title: 'Por responsable',
    sub: 'ENTREGA / RESPONSABLE / MUNICIPIO / participantes',
    when: 'Cuando el equipo reparte el trabajo y cada persona entrega su propia carpeta.',
    pros: ['Cada responsable entrega su parte sin mover nada', 'Excel centralizados en BASES DE DATOS', 'La numeración sigue siendo continua'],
    cons: ['Un nivel más de carpetas'],
  },
]

const FLOW = [
  { icon: PhFileZip, title: 'Abre el ZIP', text: 'Si trae una sola carpeta, entra en ella. Toma el número de entrega del nombre.' },
  { icon: PhMagnifyingGlass, title: 'Busca municipios', text: 'Cada carpeta que se llame como un municipio se reconoce. Las demás se abren y se busca adentro.' },
  { icon: PhStack, title: 'Une el mismo municipio', text: 'Todas las carpetas de BALBOA, estén donde estén, forman un solo grupo.' },
  { icon: PhFiles, title: 'Encuentra los Excel', text: 'Busca Inventario y Lista de Chequeo en cualquiera de las carpetas del grupo.' },
  { icon: PhDownloadSimple, title: 'Devuelve igual', text: 'Misma estructura, carpetas renombradas y Excel actualizados en su lugar.' },
]

const NAMES = [
  { folder: 'BALBOA', result: 'BALBOA', ok: true, why: 'Coincide exacto.' },
  { folder: 'Bolivar', result: 'BOLÍVAR', ok: true, why: 'Mayúsculas y tildes no importan.' },
  { folder: 'BALBOA_cargados por Dora', result: 'BALBOA', ok: true, why: 'Se ignoran “cargados / subidos / revisados por…”.' },
  { folder: 'BOLBOA_2', result: 'BALBOA', ok: true, why: 'Se ignora “_2” y se tolera el error de escritura.' },
  { folder: 'LA VEGA (1)', result: 'LA VEGA', ok: true, why: 'Se ignoran “(1)”, “copia”, “final”, “ok”, “listo”.' },
  { folder: 'TAMBO', result: 'El Tambo', ok: true, why: 'Basta con la parte principal del nombre.' },
  { folder: 'AMANDA', result: 'Contenedor', ok: 'box', why: 'No es municipio: se abre y se buscan municipios adentro.' },
  { folder: 'PIENDAMO', result: 'Sin municipio', ok: false, why: 'No está en la Base Principal: se copia sin procesar y se avisa.' },
]

const DIFF = [
  { path: 'AMANDA / BALBOA /', before: '1002836087_ANDERSON GAVIRIA_EL AGUACATE', after: '468_1002836087_ANDERSON GAVIRIA_EL AGUACATE' },
  { path: 'DIANA / BALBOA /', before: '76284932_HEBER CHILITO_EL GUANABANO', after: '469_76284932_HEBER CHILITO_EL GUANABANO' },
  { path: 'DORITA / BALBOA /', before: 'Ana Leidy Cordoba Guamanga_el aguacate', after: '470_1059357865_ANA CORDOBA_EL AGUACATE' },
]

const CHECKLIST = [
  'Cada carpeta de municipio se llama como el municipio en la Base Principal (o muy parecido).',
  'Cada municipio tiene su Inventario y su Lista de Chequeo, en su carpeta o en BASES DE DATOS.',
  'No hay dos Inventarios distintos del mismo municipio (o sé cuál es el más reciente).',
  'Las carpetas de participante están dentro de su municipio, no sueltas.',
  'Los participantes que no se deben tocar están marcados en verde en la Base Principal.',
  'Todos los Excel están cerrados antes de comprimir.',
  'El comprimido es ZIP y se llama con el número de entrega: ENTREGA 13.zip.',
]

/* ── State ──────────────────────────────────────────────────────────── */
const option = ref('responsable')
const selected = ref(TREES.responsable.first)
const current = computed(() => TREES[option.value])
const selectedNode = computed(() => current.value.nodes.find((x) => x.id === selected.value) || current.value.nodes[0])
const detail = computed(() => {
  const id = selectedNode.value.id
  return DETAILS[id] || DETAILS[ALIAS[id]] || { what: '', how: [] }
})
const legendKinds = computed(() => [...new Set(current.value.nodes.map((x) => x.kind))])

function selectOption(value, scroll = false) {
  if (option.value !== value) playSound('tick')
  option.value = value
  if (scroll) requestAnimationFrame(() => document.querySelector('.options')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
}
watch(option, (v) => (selected.value = TREES[v].first))

function selectNode(id) {
  selected.value = id
  if (window.matchMedia('(max-width: 900px)').matches) {
    requestAnimationFrame(() => document.querySelector('.inspector')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }))
  }
}

const checks = ref(CHECKLIST.map(() => false))
const doneCount = computed(() => checks.value.filter(Boolean).length)
function onCheck() {
  if (doneCount.value === CHECKLIST.length) playSound('success')
  else playSound('tick')
}
</script>

<style scoped>
.structure { display: flex; flex-direction: column; gap: 40px; padding-top: 48px; padding-bottom: 40px; }

.hero { display: flex; flex-direction: column; gap: 12px; max-width: 780px; }
.hero .large-title { font-size: clamp(34px, 5.6vw, 56px); }
.hero .subhead { max-width: 60ch; }

/* Options */
.options { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 12px; scroll-margin-top: 92px; }
.option {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
  border-radius: var(--r-lg);
  background: var(--bg-grouped);
  box-shadow: var(--shadow-sm), var(--edge-highlight);
  text-align: left;
  transition: box-shadow 220ms ease, transform var(--dur-press) var(--ease-out);
}
.option:active { transform: scale(0.985); }
.option.is-active { box-shadow: 0 0 0 2px var(--accent), var(--shadow-md); }
.option-letter {
  display: grid;
  place-items: center;
  flex: 0 0 40px;
  height: 40px;
  border-radius: 12px;
  background: var(--fill);
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 700;
  color: var(--text-2);
  transition: background-color 220ms ease, color 220ms ease;
}
.option.is-active .option-letter,
.compare-card.is-active .option-letter { background: var(--accent); color: #fff; }
.option-text { flex: 1; display: flex; flex-direction: column; min-width: 0; }
.option-title { font-size: 16px; font-weight: 600; }
.option-sub { font-family: var(--font-mono); font-size: 12px; color: var(--text-2); margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.option-check {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--accent);
  color: #fff;
  opacity: 0;
  transform: scale(0.6);
  transition: opacity 200ms ease, transform 300ms var(--ease-out);
}
.option.is-active .option-check { opacity: 1; transform: none; }

/* Explorer */
.explorer { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 16px; align-items: start; }

.finder {
  border-radius: var(--r-xl);
  background: var(--bg-grouped);
  box-shadow: var(--shadow-md), var(--edge-highlight);
  overflow: hidden;
}
.finder-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 44px;
  padding: 0 16px;
  background: var(--bg-inset);
  box-shadow: inset 0 -0.5px 0 var(--separator);
}
.dots { display: flex; gap: 6px; }
.dots i { width: 11px; height: 11px; border-radius: 50%; background: #ff5f57; }
.dots i:nth-child(2) { background: #febc2e; }
.dots i:nth-child(3) { background: #28c840; }
.finder-title { flex: 1; text-align: center; font-size: 12.5px; font-weight: 600; color: var(--text-2); }
.finder-hint { font-size: 11.5px; color: var(--text-3); }

.tree { list-style: none; padding: 8px; overflow-x: auto; }
.node {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: 34px;
  padding: 4px 10px 4px calc(10px + var(--depth) * 22px);
  border-radius: 9px;
  text-align: left;
  transition: background-color 140ms ease;
}
.node:hover { background: var(--fill); }
.node.is-selected { background: var(--accent); }
.node.is-selected .node-name,
.node.is-selected .node-icon { color: #fff !important; }
.node.is-selected .node-tag { background: rgba(255, 255, 255, 0.22); color: #fff; }

.node-guides { position: absolute; left: 10px; top: 0; bottom: 0; display: flex; pointer-events: none; }
.node-guides i { width: 22px; position: relative; }
.node-guides i::before { content: ''; position: absolute; left: 8px; top: 0; bottom: 0; width: 1px; background: var(--separator-strong); }
.node.is-selected .node-guides i::before { background: rgba(255, 255, 255, 0.3); }

.node-icon { flex-shrink: 0; }
.node--root .node-icon, .node--seccion .node-icon, .node--suelto .node-icon { color: var(--text-3); }
.node--responsable .node-icon { color: var(--accent); }
.node--municipio .node-icon { color: var(--orange); }
.node--bases .node-icon { color: var(--teal); }
.node--participante .node-icon { color: var(--indigo); }
.node--pdf .node-icon { color: var(--red); }
.node--inventario .node-icon, .node--checklist .node-icon { color: var(--green); }

.node-name { flex: 1; min-width: 0; font-size: 12.5px; color: var(--text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.node--seccion .node-name, .node--pdf .node-name, .node--suelto .node-name { color: var(--text-2); }
.node--municipio .node-name, .node--responsable .node-name, .node--bases .node-name { font-weight: 600; }
.node-tag {
  flex-shrink: 0;
  padding: 1px 7px;
  border-radius: 6px;
  background: var(--orange-soft);
  color: var(--orange);
  font-size: 11px;
  font-weight: 600;
}
.node--pdf .node-tag { background: var(--red-soft); color: var(--red); }

.legend { display: flex; flex-wrap: wrap; gap: 6px 14px; padding: 12px 16px; box-shadow: inset 0 0.5px 0 var(--separator); }
.legend-item { display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; color: var(--text-2); }

.inspector {
  position: sticky;
  top: 92px;
  border-radius: var(--r-xl);
  background: var(--bg-grouped);
  box-shadow: var(--shadow-md), var(--edge-highlight);
  scroll-margin-top: 92px;
}
.inspector-inner { display: flex; flex-direction: column; gap: 10px; padding: 22px; }
.kind-badge {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 26px;
  padding: 0 10px;
  border-radius: var(--r-full);
  font-size: 12px;
  font-weight: 600;
}
.badge--gray { background: var(--fill); color: var(--text-2); }
.badge--blue { background: var(--accent-soft); color: var(--accent); }
.badge--orange { background: var(--orange-soft); color: var(--orange); }
.badge--teal { background: var(--teal-soft); color: var(--teal); }
.badge--indigo { background: var(--indigo-soft); color: var(--indigo); }
.badge--red { background: var(--red-soft); color: var(--red); }
.badge--green { background: var(--green-soft); color: var(--green); }
.inspector-name { font-size: 15px; font-weight: 600; word-break: break-word; }
.inspector-what { font-size: 15px; line-height: 1.5; color: var(--text); }
.inspector-label { margin-top: 8px; font-size: 12px; font-weight: 600; color: var(--text-3); }

.bullets { list-style: none; display: flex; flex-direction: column; gap: 9px; }
.bullets li { display: flex; gap: 9px; font-size: 14px; line-height: 1.5; color: var(--text-2); }
.bullets li > svg { flex: 0 0 14px; margin-top: 4px; color: var(--accent); }
.bullets :deep(b), .bullets b { color: var(--text); font-weight: 600; }

.chips { display: flex; flex-wrap: wrap; gap: 6px; }
.chip { padding: 4px 9px; border-radius: 8px; background: var(--fill); font-size: 12px; }

.tip { display: flex; gap: 9px; margin-top: 8px; padding: 12px 14px; border-radius: var(--r-md); background: var(--orange-soft); font-size: 13.5px; line-height: 1.45; color: var(--text); }
.tip svg { flex-shrink: 0; margin-top: 1px; color: var(--orange); }

/* Blocks */
.block { display: flex; flex-direction: column; gap: 16px; }
.block-head { display: flex; flex-direction: column; gap: 4px; max-width: 70ch; }

.flow { list-style: none; display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; counter-reset: flow; }
.flow-step {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 18px 16px;
  border-radius: var(--r-lg);
  background: var(--bg-grouped);
  box-shadow: var(--shadow-sm), var(--edge-highlight);
}
.flow-step:not(:last-child)::after {
  content: '';
  position: absolute;
  top: 34px;
  right: -12px;
  width: 12px;
  height: 2px;
  background: var(--separator-strong);
}
.flow-num { position: absolute; top: 14px; right: 16px; font-size: 12px; font-weight: 700; color: var(--text-3); }
.flow-icon { color: var(--accent); margin-bottom: 4px; }
.flow-title { font-size: 15px; font-weight: 600; }

.names { overflow: hidden; }
.names-row { display: grid; grid-template-columns: 1.1fr 0.8fr 1.4fr; gap: 16px; align-items: center; padding: 12px 18px; }
.names-row + .names-row { box-shadow: inset 0 0.5px 0 var(--separator); }
.names-head { font-size: 12px; font-weight: 600; color: var(--text-3); background: var(--bg-inset); }
.names-folder { font-size: 13px; }
.names-result { display: inline-flex; align-items: center; gap: 7px; font-size: 14px; font-weight: 560; }

.rules { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.rule-card { min-width: 0; display: flex; flex-direction: column; gap: 14px; padding: 24px; border-radius: var(--r-xl); background: var(--bg-grouped); box-shadow: var(--shadow-sm), var(--edge-highlight); }
.rule-card .bullets li > svg { color: var(--green); }
.rule-card .bullets li > svg.c-red { color: var(--red); }

.diff { overflow: hidden; }
.diff-row { display: grid; grid-template-columns: 150px 1fr auto 1fr; gap: 12px; align-items: center; padding: 14px 18px; }
.diff-row + .diff-row { box-shadow: inset 0 0.5px 0 var(--separator); }
.diff-path { font-size: 12px; color: var(--text-3); }
.diff-before { font-size: 12.5px; color: var(--text-2); text-decoration: line-through; text-decoration-color: color-mix(in srgb, var(--red) 55%, transparent); overflow-wrap: anywhere; }
.diff-arrow { color: var(--text-3); }
.diff-after { font-size: 12.5px; font-weight: 600; color: var(--green); overflow-wrap: anywhere; }
.diff-note { display: flex; gap: 8px; }
.diff-note svg { flex-shrink: 0; margin-top: 2px; color: var(--accent); }

.compare { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.compare-card {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 22px;
  border-radius: var(--r-xl);
  background: var(--bg-grouped);
  box-shadow: var(--shadow-sm), var(--edge-highlight);
  transition: box-shadow 220ms ease;
}
.compare-card.is-active { box-shadow: 0 0 0 2px var(--accent), var(--shadow-md); }
.compare-head { display: flex; align-items: center; gap: 12px; }
.compare-head .footnote { font-family: var(--font-mono); font-size: 11.5px; }
.compare-when { font-size: 15px; line-height: 1.5; }
.compare-card .bullets li > svg.c-green { color: var(--green); }
.compare-card .bullets li > svg.c-orange { color: var(--orange); }
.compare-card .btn { align-self: flex-start; margin-top: auto; }

.mix { display: flex; gap: 12px; padding: 16px 18px; border-radius: var(--r-lg); background: var(--accent-soft); font-size: 14.5px; line-height: 1.5; color: var(--text); }
.mix svg { flex-shrink: 0; margin-top: 2px; color: var(--accent); }

.check-row { display: flex; align-items: flex-start; gap: 12px; padding: 14px 18px; cursor: pointer; font-size: 14.5px; line-height: 1.45; }
.check-row + .check-row { box-shadow: inset 0 0.5px 0 var(--separator); }
.check-row:hover { background: color-mix(in srgb, var(--fill) 50%, transparent); }
.checkbox {
  display: grid;
  place-items: center;
  flex: 0 0 22px;
  height: 22px;
  border-radius: 7px;
  box-shadow: inset 0 0 0 1.5px var(--fill-strong);
  color: transparent;
  transition: background-color 180ms ease, box-shadow 180ms ease, color 180ms ease, transform 240ms var(--ease-out);
}
.checkbox.on { background: var(--green); box-shadow: none; color: #fff; transform: scale(1.05); }
.check-row input:focus-visible + .checkbox { outline: 3px solid color-mix(in srgb, var(--accent) 50%, transparent); outline-offset: 2px; }
.done { color: var(--text-2); text-decoration: line-through; text-decoration-color: var(--text-3); }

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
.cta .footnote { color: rgba(255, 255, 255, 0.82); margin-top: 4px; }
.cta-actions { display: flex; gap: 10px; }
.btn--white { background: #fff; color: #0071e3; }
.btn--white:hover { background: rgba(255, 255, 255, 0.9); }
.btn--glass { background: rgba(255, 255, 255, 0.18); color: #fff; }
.btn--glass:hover { background: rgba(255, 255, 255, 0.26); }

.c-green { color: var(--green); }
.c-red { color: var(--red); }
.c-blue { color: var(--accent); }
.c-orange { color: var(--orange); }
.c-teal { color: var(--teal); }
.c-indigo { color: var(--indigo); }
.c-gray { color: var(--text-3); }

.swap-enter-active { transition: opacity 220ms ease, transform 300ms var(--ease-out), filter 220ms ease; }
.swap-leave-active { transition: opacity 120ms ease, filter 120ms ease; }
.swap-enter-from { opacity: 0; transform: translateY(6px); filter: blur(3px); }
.swap-leave-to { opacity: 0; filter: blur(2px); }

@media (max-width: 1000px) {
  .flow { grid-template-columns: repeat(2, 1fr); }
  .flow-step::after { display: none; }
}
@media (max-width: 900px) {
  .explorer { grid-template-columns: 1fr; }
  .inspector { position: static; }
  .rules, .compare { grid-template-columns: minmax(0, 1fr); }
  .diff-row { grid-template-columns: 1fr; gap: 4px; }
  .diff-arrow { transform: rotate(90deg); }
}
@media (max-width: 640px) {
  .options { grid-template-columns: minmax(0, 1fr); }
  .finder-hint { display: none; }
  .node { padding-left: calc(8px + var(--depth) * 14px); }
  .node-guides i { width: 14px; }
  .node-guides i::before { left: 6px; }
  .names-row { grid-template-columns: 1fr 1fr; }
  .names-row > .footnote { grid-column: 1 / -1; }
  .names-head span:last-child { display: none; }
  .flow { grid-template-columns: minmax(0, 1fr); }
  .cta { flex-direction: column; align-items: stretch; }
  .cta-actions { flex-direction: column-reverse; }
}
</style>
