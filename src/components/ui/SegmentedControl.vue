<template>
  <div
    class="seg"
    :class="{ 'seg--small': small }"
    role="tablist"
    :style="{ '--count': options.length, '--index': activeIndex }"
    @keydown="onKey"
  >
    <span class="seg-thumb" aria-hidden="true" />
    <button
      v-for="(o, i) in options"
      :key="o.value"
      type="button"
      role="tab"
      class="seg-item"
      :class="{ 'is-active': o.value === modelValue }"
      :aria-selected="o.value === modelValue"
      :tabindex="o.value === modelValue ? 0 : -1"
      @click="select(o.value)"
    >
      <component :is="o.icon" v-if="o.icon" :size="small ? 14 : 16" :weight="o.value === modelValue ? 'fill' : 'regular'" />
      <span>{{ o.label }}</span>
      <span v-if="o.count !== undefined" class="seg-count tabular">{{ o.count }}</span>
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { playSound } from '../../composables/useSound.js'

const props = defineProps({
  modelValue: { type: [String, Number], required: true },
  options: { type: Array, required: true }, // [{ value, label, icon?, count? }]
  small: { type: Boolean, default: false },
})
const emit = defineEmits(['update:modelValue'])

const activeIndex = computed(() => Math.max(0, props.options.findIndex((o) => o.value === props.modelValue)))

function select(value) {
  if (value === props.modelValue) return
  playSound('tick')
  emit('update:modelValue', value)
}

function onKey(e) {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
  const dir = e.key === 'ArrowRight' ? 1 : -1
  const next = props.options[(activeIndex.value + dir + props.options.length) % props.options.length]
  select(next.value)
  e.currentTarget.querySelectorAll('.seg-item')[props.options.indexOf(next)]?.focus()
}
</script>

<style scoped>
.seg {
  position: relative;
  display: grid;
  grid-template-columns: repeat(var(--count), 1fr);
  padding: 3px;
  border-radius: 12px;
  background: var(--fill);
  isolation: isolate;
}

.seg-thumb {
  position: absolute;
  top: 3px;
  bottom: 3px;
  left: 3px;
  width: calc((100% - 6px) / var(--count));
  border-radius: 9px;
  background: var(--bg-elevated);
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.12), 0 0 0 0.5px rgba(0, 0, 0, 0.04);
  transform: translateX(calc(100% * var(--index)));
  transition: transform 300ms var(--ease-out);
  z-index: -1;
}
:root[data-theme='dark'] .seg-thumb { background: #3a3a3c; box-shadow: 0 3px 8px rgba(0, 0, 0, 0.5); }

.seg-item {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  height: 34px;
  padding: 0 12px;
  border-radius: 9px;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-2);
  white-space: nowrap;
  transition: color var(--dur-fast) ease;
}
.seg-item.is-active { color: var(--text); font-weight: 600; }
.seg-item:active:not(.is-active) { opacity: 0.6; }

.seg-count {
  min-width: 20px;
  height: 18px;
  padding: 0 6px;
  border-radius: 9px;
  font-size: 11px;
  font-weight: 600;
  line-height: 18px;
  background: var(--fill);
  color: var(--text-2);
}

.seg--small .seg-item { height: 28px; font-size: 13px; padding: 0 10px; gap: 5px; }
.seg--small { border-radius: 10px; }
.seg--small .seg-thumb { border-radius: 8px; }

@media (max-width: 520px) {
  .seg-item span:not(.seg-count) { overflow: hidden; text-overflow: ellipsis; }
}
</style>
