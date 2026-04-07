<template>
  <div class="results-section">
    <!-- Header -->
    <div class="res-head anim-up">
      <div class="res-head-icon">🎉</div>
      <div>
        <h2>Procesamiento Completado</h2>
        <p style="color:var(--text-muted);font-size:.8rem;margin-top:.15rem;">
          {{ data.matched }} de {{ data.total_participants }} participantes procesados
        </p>
        <p v-if="data.debug_participants_found" style="color:var(--accent-400);font-size:.85rem;font-weight:600;margin-top:.4rem;">
          Participantes encontrados para {{ data.debug_municipio }}: {{ data.debug_participants_found }}
        </p>
      </div>
    </div>

    <!-- Stats -->
    <div class="stats-grid anim-up stagger" style="animation-delay:.08s">
      <div class="stat-card">
        <div class="stat-value primary">{{ data.total_participants }}</div>
        <div class="stat-label">Total</div>
      </div>
      <div class="stat-card">
        <div class="stat-value success">{{ data.matched }}</div>
        <div class="stat-label">Coincidencias</div>
      </div>
      <div class="stat-card">
        <div class="stat-value warning">{{ data.unmatched }}</div>
        <div class="stat-label">Sin Match</div>
      </div>
      <div class="stat-card">
        <div class="stat-value primary">{{ data.renamed }}</div>
        <div class="stat-label">Renombradas</div>
      </div>
      <div class="stat-card">
        <div class="stat-value" style="color:var(--accent-400);">{{ data.corrected_routes }}</div>
        <div class="stat-label">Rutas Corregidas</div>
      </div>
    </div>

    <!-- Download -->
    <div class="card download-card anim-up" style="animation-delay:.14s" v-if="data.download_url">
      <div class="dl-inner">
        <div class="dl-icon">📦</div>
        <div class="dl-info">
          <span class="dl-name">Resultado ZIP</span>
          <span class="dl-desc">Inventario + Checklist + Carpetas renombradas</span>
        </div>
        <a :href="data.download_url" class="btn btn-success" id="download-btn" download>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          Descargar
        </a>
      </div>
    </div>

    <!-- Warnings -->
    <div v-if="data.warnings?.length" class="card warn-card anim-up" style="animation-delay:.18s">
      <h3 style="color:var(--warning-400);display:flex;align-items:center;gap:.4rem;margin-bottom:.6rem;">
        <span>⚠️</span> Advertencias ({{ data.warnings.length }})
      </h3>
      <div class="warn-list">
        <div v-for="(w, i) in shownWarnings" :key="i" class="warn-item">
          <span class="warn-dot">!</span> {{ w }}
        </div>
        <button v-if="data.warnings.length > 5 && !allWarnings" class="btn btn-secondary btn-sm mt-2" @click="allWarnings=true">
          Ver todas
        </button>
      </div>
    </div>

    <!-- Orphan Folders -->
    <div v-if="data.orphan_folders?.length" class="card anim-up" style="animation-delay:.20s;border-color:rgba(139,92,246,.15);">
      <h3 style="color:var(--accent-400);display:flex;align-items:center;gap:.4rem;margin-bottom:.6rem;">
        <span>📂</span> Carpetas Huérfanas ({{ data.orphan_folders.length }})
        <span style="font-size:.7rem;color:var(--text-muted);font-weight:400;margin-left:auto;">
          No pertenecen al municipio filtrado
        </span>
      </h3>
      <div class="orphan-list" style="max-height:220px;overflow-y:auto;">
        <div v-for="(f, i) in data.orphan_folders" :key="i"
             style="font-size:.8rem;padding:.5rem .75rem;background:rgba(139,92,246,.04);border-radius:6px;margin-bottom:.4rem;display:flex;justify-content:space-between;align-items:center;gap:1rem;">
          <span style="font-weight:500;color:var(--text-primary);word-break:break-all;">{{ f.path }}</span>
          <span class="badge" :class="f.probable_municipio !== 'DESCONOCIDO' ? 'badge-info' : 'badge-warning'" 
                style="font-size:.65rem;flex-shrink:0;white-space:nowrap;">
            {{ f.probable_municipio !== 'DESCONOCIDO' ? `Sugerido: ${f.probable_municipio}` : 'Municipio no detectado' }}
          </span>
        </div>
      </div>
    </div>

    <!-- Errors -->
    <div v-if="data.errors?.length" class="card anim-up" style="animation-delay:.22s;border-color:rgba(239,68,68,.15);">
      <h3 style="color:var(--error-400);display:flex;align-items:center;gap:.4rem;margin-bottom:.6rem;">
        <span>❌</span> Errores ({{ data.errors.length }})
      </h3>
      <div v-for="(e, i) in data.errors" :key="i"
           style="font-size:.8rem;color:var(--error-400);padding:.4rem .6rem;background:rgba(239,68,68,.04);border-radius:6px;margin-bottom:.3rem;">
        {{ e }}
      </div>
    </div>

    <!-- Detail table -->
    <div class="card anim-up" style="animation-delay:.26s;overflow:hidden;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.75rem;gap:1rem;flex-wrap:wrap;">
        <h3 style="display:flex;align-items:center;gap:.4rem;color:var(--text-primary);">
          <span>📋</span> Detalle por Participante
        </h3>
        <div style="display:flex;gap:.5rem;align-items:center;">
          <label style="font-size:.75rem;color:var(--text-muted);">Filtrar:</label>
          <select v-model="filter" class="input-field" style="padding:.4rem .6rem;font-size:.75rem;width:auto;margin:0;">
            <option value="all">Todos</option>
            <option value="MATCHED">Coincidencias</option>
            <option value="DUPLICATE_FOLDER">Duplicados</option>
            <option value="UNMATCHED">Sin Match</option>
            <option value="ERROR">Errores</option>
          </select>
        </div>
      </div>

      <div class="table-wrap" style="max-height:420px;overflow-y:auto;">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Nombre</th>
              <th>Cédula</th>
              <th>Predio</th>
              <th>Estado</th>
              <th>Score</th>
              <th>Match</th>
              <th>Ruta Jurídica</th>
              <th>Ruta</th>
              <th>Observaciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="d in filtered" :key="d.index">
              <td>{{ d.index }}</td>
              <td style="font-weight:500;color:var(--text-primary);">{{ d.nombre }}</td>
              <td>{{ d.cedula }}</td>
              <td>{{ d.predio }}</td>
              <td><span class="badge" :class="statusBadge(d.status)">{{ d.status }}</span></td>
              <td>{{ d.match_score || '—' }}</td>
              <td>
                <span v-if="d.match_type" class="badge badge-info">{{ d.match_type }}</span>
                <span v-else style="color:var(--text-muted);">—</span>
              </td>
              <td style="font-size:.72rem;">{{ d.ruta_juridica_final || '—' }}</td>
              <td>
                <span v-if="d.ruta_status" class="badge" :class="rutaBadge(d.ruta_status)">{{ d.ruta_status }}</span>
                <span v-else style="color:var(--text-muted);">—</span>
              </td>
              <td style="font-size:.7rem;color:var(--accent-400);max-width:120px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" :title="d.observaciones">
                {{ d.observaciones || '—' }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Reset -->
    <div class="text-center anim-up" style="animation-delay:.3s;padding-top:.5rem;">
      <button class="btn btn-secondary btn-lg" @click="$emit('reset')" id="new-btn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
             stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="1 4 1 10 7 10"/>
          <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
        </svg>
        Nuevo Procesamiento
      </button>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'

export default {
  name: 'Results',
  props: { data: { type: Object, required: true } },
  emits: ['reset'],
  setup(props) {
    const allWarnings = ref(false)
    const filter = ref('all')

    const shownWarnings = computed(() =>
      allWarnings.value ? props.data.warnings : (props.data.warnings || []).slice(0, 5)
    )
    const filtered = computed(() => {
      const d = props.data.details || []
      return filter.value === 'all' ? d : d.filter(x => x.status === filter.value)
    })

    const statusBadge = s => ({ 
      MATCHED: 'badge-success', 
      UNMATCHED: 'badge-warning', 
      ERROR: 'badge-error',
      DUPLICATE_FOLDER: 'badge-error' 
    })[s] || 'badge-info'
    
    const rutaBadge = r => ({ OK: 'badge-success', CORREGIDO: 'badge-warning', SIN_PDF: 'badge-error' })[r] || 'badge-info'

    return { allWarnings, filter, shownWarnings, filtered, statusBadge, rutaBadge }
  },
}
</script>

<style scoped>
.results-section { display: flex; flex-direction: column; gap: 1.25rem; }

.res-head { display: flex; align-items: center; gap: .875rem; }
.res-head-icon {
  width: 50px; height: 50px;
  display: flex; align-items: center; justify-content: center;
  background: rgba(34,197,94,.08);
  border: 1px solid rgba(34,197,94,.18);
  border-radius: var(--radius-md);
  font-size: 1.6rem;
}

.download-card { border-color: rgba(99,102,241,.12); }
.dl-inner { display: flex; align-items: center; gap: 1rem; }
.dl-icon { font-size: 1.75rem; }
.dl-info { flex: 1; display: flex; flex-direction: column; }
.dl-name { font-size: .9rem; font-weight: 600; color: var(--text-primary); }
.dl-desc { font-size: .75rem; color: var(--text-muted); }

.warn-card { border-color: rgba(245,158,11,.12); }
.warn-list { display: flex; flex-direction: column; gap: .3rem; }
.warn-item {
  font-size: .8rem; color: var(--text-secondary);
  display: flex; align-items: flex-start; gap: .4rem;
}
.warn-dot {
  width: 16px; height: 16px; min-width: 16px;
  display: inline-flex; align-items: center; justify-content: center;
  background: rgba(245,158,11,.12);
  color: var(--warning-400);
  border-radius: 50%;
  font-size: .55rem; font-weight: 800;
}
</style>
