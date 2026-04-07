<template>
  <div class="form-section">
    <!-- Title -->
    <div class="form-title anim-up">
      <div class="title-icon">📂</div>
      <div>
        <h2>Configuración del Procesamiento</h2>
        <p style="color:var(--text-muted);font-size:.8125rem;margin-top:.15rem;">
          Suba los 4 archivos e indique el municipio a procesar
        </p>
      </div>
    </div>

    <form @submit.prevent="submit" class="form-body">
      <!-- ── Municipio ──────────────────────── -->
      <div class="card field-card anim-up" style="animation-delay:.06s">
        <div class="field-head">
          <span class="step">1</span>
          <div>
            <h3 class="field-label">Municipio</h3>
            <p class="field-hint">Nombre del municipio para filtrar la Base Principal</p>
          </div>
        </div>
        <div class="input-wrap">
          <span class="input-icon">🏘️</span>
          <input
            id="municipio-input"
            class="input-field padded"
            v-model="municipio"
            placeholder="Ej: San Vicente"
          />
        </div>
      </div>

      <!-- ── Base Principal ─────────────────── -->
      <div class="card field-card anim-up" style="animation-delay:.1s">
        <div class="field-head">
          <span class="step">2</span>
          <div>
            <h3 class="field-label">Base Principal</h3>
            <p class="field-hint">Archivo Excel maestro (.xlsx)</p>
          </div>
        </div>
        <FileSlot
          accept=".xlsx,.xls"
          icon="📊"
          :file="files.principal"
          @pick="f => files.principal = f"
          @clear="files.principal = null"
        />
      </div>

      <!-- ── Inventario ─────────────────────── -->
      <div class="card field-card anim-up" style="animation-delay:.14s">
        <div class="field-head">
          <span class="step">3</span>
          <div>
            <h3 class="field-label">Inventario Existente</h3>
            <p class="field-hint">Se agregarán filas al final (.xlsx)</p>
          </div>
        </div>
        <FileSlot
          accept=".xlsx,.xls"
          icon="📋"
          :file="files.inventario"
          @pick="f => files.inventario = f"
          @clear="files.inventario = null"
        />
      </div>

      <!-- ── Checklist ──────────────────────── -->
      <div class="card field-card anim-up" style="animation-delay:.18s">
        <div class="field-head">
          <span class="step">4</span>
          <div>
            <h3 class="field-label">Lista de Chequeo Existente</h3>
            <p class="field-hint">Se agregarán filas al final (.xlsx)</p>
          </div>
        </div>
        <FileSlot
          accept=".xlsx,.xls"
          icon="✅"
          :file="files.checklist"
          @pick="f => files.checklist = f"
          @clear="files.checklist = null"
        />
      </div>

      <!-- ── ZIP / RAR ────────────────────────── -->
      <div class="card field-card anim-up" style="animation-delay:.22s">
        <div class="field-head">
          <span class="step">5</span>
          <div>
            <h3 class="field-label">Carpeta del Municipio</h3>
            <p class="field-hint">Archivo comprimido (.zip o .rar) con las carpetas de participantes</p>
          </div>
        </div>
        <FileSlot
          accept=".zip,.rar"
          icon="🗜️"
          :file="files.carpetasZip"
          @pick="f => files.carpetasZip = f"
          @clear="files.carpetasZip = null"
        />
      </div>

      <!-- ── Submit ─────────────────────────── -->
      <div class="submit-area anim-up" style="animation-delay:.26s">
        <button
          id="process-btn"
          type="submit"
          class="btn btn-primary btn-lg"
          :disabled="!ready"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="5 3 19 12 5 21 5 3"/>
          </svg>
          Procesar Documentos
        </button>
        <p v-if="!ready" class="submit-note">Complete todos los campos para continuar</p>
      </div>
    </form>
  </div>
</template>

<script>
import { ref, reactive, computed } from 'vue'
import FileSlot from './FileSlot.vue'

export default {
  name: 'UploadForm',
  components: { FileSlot },
  emits: ['submit'],
  setup(_, { emit }) {
    const municipio = ref('')
    const hoja = ref('DRI III')
    const files = reactive({
      principal: null,
      inventario: null,
      checklist: null,
      carpetasZip: null,
    })

    const ready = computed(() =>
      municipio.value.trim().length > 0 &&
      files.principal && files.inventario && files.checklist && files.carpetasZip
    )

    function submit() {
      if (!ready.value) return
      emit('submit', {
        municipio: municipio.value.trim(),
        hoja: hoja.value,
        principal: files.principal,
        inventario: files.inventario,
        checklist: files.checklist,
        carpetasZip: files.carpetasZip,
      })
    }

    return { municipio, hoja, files, ready, submit }
  },
}
</script>

<style scoped>
.form-section { max-width: 720px; margin: 0 auto; }

.form-title {
  display: flex; align-items: center; gap: 1rem; margin-bottom: 1.75rem;
}
.title-icon {
  width: 46px; height: 46px;
  display: flex; align-items: center; justify-content: center;
  background: linear-gradient(135deg, rgba(99,102,241,.13), rgba(139,92,246,.08));
  border: 1px solid rgba(99,102,241,.18);
  border-radius: var(--radius-md);
  font-size: 1.4rem;
}

.form-body { display: flex; flex-direction: column; gap: 1rem; }

.field-head {
  display: flex; align-items: flex-start; gap: .75rem; margin-bottom: 1rem;
}
.step {
  display: inline-flex; align-items: center; justify-content: center;
  width: 26px; height: 26px; min-width: 26px;
  background: linear-gradient(135deg, var(--primary-600), var(--accent-600));
  color: #fff; font-size: .75rem; font-weight: 700; border-radius: 50%;
}
.field-label { font-size: .9375rem; font-weight: 600; color: var(--text-primary); }
.field-hint { font-size: .75rem; color: var(--text-muted); margin-top: .1rem; }

/* Municipio input */
.input-wrap { position: relative; }
.input-wrap .input-icon {
  position: absolute; left: .9rem; top: 50%; transform: translateY(-50%);
  font-size: 1rem; pointer-events: none;
}
.input-field.padded { padding-left: 2.65rem; }

.submit-area { display: flex; flex-direction: column; align-items: center; gap: .6rem; padding-top: .5rem; }
.submit-note { font-size: .8rem; color: var(--text-muted); }
</style>
