<template>
  <div class="catalog-panel">
    <div class="catalog-header">
      <h3>Каталог элементов</h3>
      <div class="catalog-filters">
        <select v-model="filterType">
          <option value="">Все типы</option>
          <option v-for="t in elementTypes" :key="t" :value="t">{{ typeName(t) }}</option>
        </select>
        <label class="compat-check">
          <input type="checkbox" v-model="compatibleOnly" /> Только совместимые (Ø{{ well.diam }})
        </label>
      </div>
    </div>

    <div class="catalog-list">
      <div v-for="el in filteredCatalog" :key="el.id" class="catalog-item" :class="{ incompatible: !isCompatible(el) }" @click="addElement(el)">
        <div class="item-top">
          <span class="item-name">{{ el.name }}</span>
        </div>
        <div class="item-bottom">
          <span class="item-diam">Ø{{ el.diam }}м</span>
          <span v-if="el.h" class="item-h">{{ el.h }}м</span>
          <span v-if="el.weight" class="item-w">{{ el.weight }}кг</span>
          <span v-if="el.gost" class="item-gost">{{ el.gost }}</span>
        </div>
      </div>
      <div v-if="!filteredCatalog.length" class="empty">Нет элементов</div>
    </div>
  </div>
</template>

<script setup>
import { ref, inject, computed } from 'vue'

const props = defineProps({ well: Object })
const updateWell = inject('updateWell')
const elements = inject('elements')

const filterType = ref('')
const compatibleOnly = ref(true)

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
.catalog-panel { padding: 16px; }
.catalog-panel h3 { margin-bottom: 12px; font-size: 15px; }
.catalog-filters { margin-bottom: 12px; display: flex; flex-direction: column; gap: 8px; }
.catalog-panel { display: flex; flex-direction: column; height: 100%; }
.catalog-header { position: sticky; top: 0; z-index: 1; background: #fff; padding: 10px 10px 8px; border-bottom: 1px solid #eee; }
.catalog-header h3 { margin: 0 0 6px; font-size: 14px; }
.catalog-filters select {
  padding: 6px 8px; border: 1px solid #ccc; border-radius: 4px; font-size: 12px; width: 100%;
}
.compat-check { font-size: 12px; color: #555; display: flex; align-items: center; gap: 5px; cursor: pointer; }
.compat-check input { margin: 0; }
.catalog-list { font-size: 12px; flex: 1; overflow-y: auto; padding: 10px; }
.catalog-item {
  padding: 8px 10px; border: 1px solid #eee; border-radius: 5px; margin-bottom: 5px;
  cursor: pointer; transition: border-color 0.15s;
}
.catalog-item:hover { border-color: #4a6fa5; background: #f4f8ff; }
.catalog-item.incompatible { opacity: 0.4; }
.item-top { margin-bottom: 4px; }
.item-name { font-weight: 500; color: #222; }
.item-bottom { display: flex; gap: 8px; flex-wrap: wrap; color: #888; font-size: 11px; }
.item-diam { color: #4a6fa5; font-weight: 600; }
.item-h, .item-w { color: #666; }
.item-gost { color: #aaa; font-size: 10px; }
.empty { padding: 20px; text-align: center; color: #aaa; }
</style>
