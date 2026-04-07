<template>
  <div
    class="fslot"
    :class="{ 'fslot--drag': drag, 'fslot--filled': file }"
    @dragover.prevent="drag = true"
    @dragleave.prevent="drag = false"
    @drop.prevent="onDrop"
    @click="!file && $refs.inp.click()"
  >
    <input ref="inp" type="file" :accept="accept" @change="onPick" style="display:none" />

    <!-- Scanline effect -->
    <div class="fslot__scan" />

    <!-- Corner marks -->
    <span class="corner corner--tl" /><span class="corner corner--tr" />
    <span class="corner corner--bl" /><span class="corner corner--br" />

    <!-- ── EMPTY ─────────────────────────── -->
    <transition name="fslot-swap" mode="out-in">
      <div v-if="!file" key="empty" class="fslot__body fslot__empty">
        <div class="fslot__icon-wrap">
          <div class="fslot__icon-hex">
            <svg class="hex-svg" viewBox="0 0 52 60" fill="none">
              <path d="M26 2L50 15.5V44.5L26 58L2 44.5V15.5L26 2Z"
                    stroke="currentColor" stroke-width="1.5"
                    stroke-dasharray="3 3" class="hex-dash"/>
              <path d="M26 2L50 15.5V44.5L26 58L2 44.5V15.5L26 2Z"
                    stroke="currentColor" stroke-width="1"
                    opacity="0.15"/>
            </svg>
            <span class="fslot__icon-emoji">{{ icon }}</span>
          </div>
        </div>
        <div class="fslot__label">
          <p class="fslot__cta"><span class="fslot__cta-key">ARRastrar</span> o <span class="fslot__cta-key">HACER CLIC</span></p>
          <div class="fslot__exts">
            <span v-for="(e,i) in exts" :key="i" class="fslot__ext">{{ e }}</span>
          </div>
        </div>
      </div>

      <!-- ── FILLED ──────────────────────── -->
      <div v-else key="filled" class="fslot__body fslot__filled-body">
        <div class="fslot__file-icon">
          <svg width="18" height="22" viewBox="0 0 18 22" fill="none">
            <path d="M10 1H3C1.9 1 1 1.9 1 3V19C1 20.1 1.9 21 3 21H15C16.1 21 17 20.1 17 19V8L10 1Z"
                  stroke="var(--c-green)" stroke-width="1.5" stroke-linejoin="round"/>
            <path d="M10 1V8H17" stroke="var(--c-green)" stroke-width="1.5" stroke-linejoin="round"/>
          </svg>
          <span class="fslot__ext-chip">{{ ext }}</span>
        </div>
        <div class="fslot__file-info">
          <span class="fslot__file-name">{{ truncate(file.name) }}</span>
          <div class="fslot__file-bar">
            <div class="fslot__file-bar-fill" :style="`width:${pct}%`" />
          </div>
          <span class="fslot__file-size">{{ fmt(file.size) }}</span>
        </div>
        <button type="button" class="fslot__remove" @click.stop="$emit('clear')">
          <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
            <line x1="1" y1="1" x2="11" y2="11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <line x1="11" y1="1" x2="1" y2="11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </button>
      </div>
    </transition>

    <!-- Drag overlay -->
    <div class="fslot__drag-overlay">
      <div class="fslot__drag-inner">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
        <span>DROP FILE</span>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
export default {
  name: 'FileSlot',
  props: { accept: { type: String, default: '*' }, icon: { type: String, default: '📁' }, file: { default: null } },
  emits: ['pick', 'clear'],
  setup(props, { emit }) {
    const drag = ref(false)
    const exts = computed(() => props.accept.split(',').map(s => s.trim().replace('.','').toUpperCase()).filter(Boolean))
    const ext  = computed(() => { if (!props.file) return ''; const p = props.file.name.split('.'); return p.length > 1 ? p.pop().toUpperCase() : 'FILE' })
    const pct  = computed(() => props.file ? Math.min(100, (props.file.size / (50*1024*1024)) * 100) : 0)
    const fmt  = b => b < 1024 ? b + ' B' : b < 1048576 ? (b/1024).toFixed(1) + ' KB' : (b/1048576).toFixed(1) + ' MB'
    const truncate = (n, max=30) => { if (n.length <= max) return n; const e = n.split('.').pop(); return n.slice(0, max - e.length - 4) + '….' + e }
    const onPick = e => { const f = e.target.files[0]; if (f) emit('pick', f) }
    const onDrop = e => { drag.value = false; const f = e.dataTransfer.files[0]; if (f) emit('pick', f) }
    return { drag, exts, ext, pct, fmt, truncate, onPick, onDrop }
  }
}
</script>

<style scoped>
.fslot {
  position: relative;
  border-radius: 6px;
  padding: 1.1rem 1.25rem;
  cursor: pointer;
  overflow: hidden;
  min-height: 88px;
  display: flex;
  align-items: center;
  background: var(--c-surface-2);
  border: 1px solid var(--c-border-2);
  transition: border-color 200ms ease, background 200ms ease, box-shadow 200ms ease;
}

/* Hover */
.fslot:not(.fslot--filled):hover {
  border-color: rgba(77,159,255,0.35);
  background: rgba(77,159,255,0.03);
  box-shadow: inset 0 0 30px rgba(77,159,255,0.04);
}

/* Drag */
.fslot--drag {
  border-color: var(--c-blue) !important;
  box-shadow: inset 0 0 40px rgba(77,159,255,0.07), 0 0 0 1px rgba(77,159,255,0.3) !important;
  animation: dragPulse 0.7s ease infinite;
}
@keyframes dragPulse {
  0%,100% { box-shadow: inset 0 0 30px rgba(77,159,255,0.06), 0 0 0 1px rgba(77,159,255,0.25); }
  50%      { box-shadow: inset 0 0 50px rgba(77,159,255,0.1),  0 0 0 2px rgba(77,159,255,0.4); }
}

/* Filled */
.fslot--filled {
  cursor: default;
  border-color: rgba(62,207,142,0.25);
  background: rgba(62,207,142,0.03);
}
.fslot--filled:hover { border-color: rgba(62,207,142,0.35); }

/* Scanline */
.fslot__scan {
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    0deg,
    transparent,
    transparent 2px,
    rgba(255,255,255,0.008) 2px,
    rgba(255,255,255,0.008) 4px
  );
  pointer-events: none;
  z-index: 0;
}

/* Corners */
.corner {
  position: absolute;
  width: 8px; height: 8px;
  border-color: var(--c-border-2);
  border-style: solid;
  z-index: 2;
  transition: border-color 200ms ease;
}
.fslot:hover .corner,
.fslot--drag .corner  { border-color: rgba(77,159,255,0.5); }
.fslot--filled .corner { border-color: rgba(62,207,142,0.4); }
.corner--tl { top: 4px;  left: 4px;  border-width: 1px 0 0 1px; }
.corner--tr { top: 4px;  right: 4px; border-width: 1px 1px 0 0; }
.corner--bl { bottom: 4px; left: 4px;  border-width: 0 0 1px 1px; }
.corner--br { bottom: 4px; right: 4px; border-width: 0 1px 1px 0; }

/* Body */
.fslot__body { position: relative; z-index: 1; width: 100%; display: flex; align-items: center; gap: 1rem; }

/* Icon hex */
.fslot__icon-wrap { flex-shrink: 0; }
.fslot__icon-hex {
  width: 52px; height: 52px;
  display: flex; align-items: center; justify-content: center;
  position: relative;
}
.hex-svg {
  position: absolute; inset: 0; width: 100%; height: 100%;
  color: rgba(77,159,255,0.4);
  animation: hexSpin 12s linear infinite;
}
@keyframes hexSpin { to { transform: rotate(360deg); } }
.fslot:hover .hex-svg { color: rgba(77,159,255,0.7); }
.hex-dash { animation: dashMove 2s linear infinite; }
@keyframes dashMove { to { stroke-dashoffset: -12; } }

.fslot__icon-emoji { font-size: 1.3rem; position: relative; z-index: 1; }

/* Label */
.fslot__label { flex: 1; }
.fslot__cta {
  font-family: var(--f-display);
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--c-text-2);
  margin-bottom: 0.4rem;
  text-transform: uppercase;
}
.fslot__cta-key {
  font-weight: 800;
  color: var(--c-blue);
}
.fslot__exts { display: flex; flex-wrap: wrap; gap: 0.25rem; }
.fslot__ext {
  font-family: var(--f-mono);
  font-size: 0.6rem;
  font-weight: 500;
  letter-spacing: 0.06em;
  padding: 0.15rem 0.4rem;
  background: var(--c-blue-dim);
  border: 1px solid rgba(77,159,255,0.2);
  border-radius: 3px;
  color: var(--c-blue);
}

/* Filled body */
.fslot__file-icon {
  flex-shrink: 0;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
}
.fslot__ext-chip {
  position: absolute;
  bottom: -4px;
  font-family: var(--f-mono);
  font-size: 0.45rem;
  font-weight: 600;
  color: var(--c-green);
  letter-spacing: 0.06em;
  background: var(--c-surface-2);
  padding: 0.1rem 0.25rem;
  border: 1px solid rgba(62,207,142,0.25);
  border-radius: 2px;
}

.fslot__file-info { flex: 1; min-width: 0; }
.fslot__file-name {
  display: block;
  font-family: var(--f-body);
  font-size: 0.825rem;
  font-weight: 600;
  color: var(--c-text-1);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 0.35rem;
  animation: slideUp 0.3s var(--ease-out) both;
}
@keyframes slideUp { from { opacity: 0; transform: translateY(5px); } }

.fslot__file-bar {
  height: 2px;
  background: var(--c-border);
  border-radius: 1px;
  overflow: hidden;
  margin-bottom: 0.3rem;
}
.fslot__file-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--c-green), #22d87a);
  border-radius: 1px;
  box-shadow: 0 0 6px rgba(62,207,142,0.5);
  animation: fillGrow 0.5s var(--ease-out) both 0.1s;
}
@keyframes fillGrow { from { width: 0 !important; } }

.fslot__file-size {
  font-family: var(--f-mono);
  font-size: 0.65rem;
  color: var(--c-text-3);
}

.fslot__remove {
  flex-shrink: 0;
  width: 26px; height: 26px;
  border-radius: 4px;
  background: var(--c-red-dim);
  border: 1px solid rgba(247,95,95,0.2);
  color: var(--c-red);
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  transition: all 180ms var(--ease-out);
  opacity: 0.6;
  position: relative; z-index: 3;
}
.fslot__remove:hover { opacity: 1; background: rgba(247,95,95,0.2); transform: scale(1.1); }

/* Drag overlay */
.fslot__drag-overlay {
  position: absolute; inset: 0; z-index: 10;
  background: rgba(13,14,17,0.88);
  display: flex; align-items: center; justify-content: center;
  opacity: 0;
  pointer-events: none;
  transition: opacity 150ms ease;
  backdrop-filter: blur(2px);
}
.fslot--drag .fslot__drag-overlay { opacity: 1; }
.fslot__drag-inner {
  display: flex; flex-direction: column; align-items: center; gap: 0.5rem;
  color: var(--c-blue);
  animation: dragFloat 0.6s ease infinite alternate;
}
@keyframes dragFloat { to { transform: translateY(-5px); } }
.fslot__drag-inner span {
  font-family: var(--f-display);
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.15em;
  text-transform: uppercase;
}

/* Transitions */
.fslot-swap-enter-active, .fslot-swap-leave-active { transition: all 220ms var(--ease-out); }
.fslot-swap-enter-from { opacity: 0; transform: translateX(-8px); }
.fslot-swap-leave-to  { opacity: 0; transform: translateX(8px); }
</style>