<template>
  <div class="catalog-pool">
    <h3>Доступные элементы ({{ filteredCatalog.length }})</h3>
    <div class="pool-filters">
      <select v-model="filterType">
        <option value="">Все типы</option>
        <option v-for="t in elementTypes" :key="t" :value="t">{{ typeName(t) }}</option>
      </select>
      <label class="compat-check">
        <input type="checkbox" v-model="compatibleOnly" /> Только совместимые (Ø{{ well.diam }})
      </label>
    </div>
    <div class="pool-list">
      <div v-for="el in filteredCatalog" :key="el.id" class="pool-item" :class="{ incompatible: !isCompatible(el) }" @click="addElement(el)">
        <span class="pool-name">{{ el.name }}</span>
        <span class="pool-diam">Ø{{ el.diam }}м</span>
        <span class="pool-info">{{ el.h }}м / {{ el.weight || '?' }}кг</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, inject, computed } from 'vue'

const props = defineProps({ well: Object })
const updateWell = inject('updateWell')
const elements = inject('elements')

const filterType = ref('')
const compatibleOnly = ref(false)
const elementTypes = ['base', 'shaft', 'riser', 'neck', 'frame', 'ladder', 'accessory', 'cover']
const typeNames = { base: 'Дно', shaft: 'Кольцо', riser: 'Добор', neck: 'Опорное', frame: 'Перекрытие', ladder: 'Стремянка', accessory: 'Скобы', cover: 'Люк' }

function typeName(t) { return typeNames[t] || t }

function isCompatible(el) {
  if (!el.compatibleDiams || !el.compatibleDiams.length) return true
  return el.compatibleDiams.includes(props.well.diam)
}

const filteredCatalog = computed(() => {
  let list = elements.value
  if (filterType.value) list = list.filter(e => e.type === filterType.value)
  if (compatibleOnly.value) list = list.filter(e => isCompatible(e))
  return list
})

function addElement(el) {
  updateWell(props.well.id, { assembly: [...props.well.assembly, { ...el }] })
}
</script>

<style>
.catalog-pool { padding: 12px; font-size: 12px; flex: 1; display: flex; flex-direction: column; min-height: 0; }
.catalog-pool h3 { margin: 0 0 8px; font-size: 14px; }
.pool-filters { display: flex; flex-direction: column; gap: 6px; margin-bottom: 10px; }
.pool-filters select { padding: 4px 8px; border: 1px solid #ccc; border-radius: 4px; font-size: 12px; width: 100%; }
.compat-check { font-size: 12px; color: #555; display: flex; align-items: center; gap: 5px; cursor: pointer; }
.compat-check input { margin: 0; }
.pool-list { flex: 1; overflow-y: auto; }
.pool-item {
  display: flex; gap: 8px; padding: 8px 10px; border: 1px solid #eee;
  border-radius: 5px; margin-bottom: 5px; cursor: pointer; transition: border-color 0.15s;
}
.pool-item:hover { border-color: #4a6fa5; background: #f4f8ff; }
.pool-item.incompatible { opacity: 0.4; }
.pool-name { flex: 1; font-weight: 500; color: #222; }
.pool-diam { color: #4a6fa5; font-weight: 600; }
.pool-info { color: #888; }
</style>
