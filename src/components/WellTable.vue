<template>
  <div class="table-container">
    <h2>Таблица колодцев ({{ wells.length }})</h2>
    <table>
      <thead>
        <tr>
          <th>№</th>
          <th>Тип</th>
          <th>X</th>
          <th>Y</th>
          <th>Высота</th>
          <th>Глубина</th>
          <th>Поверхность</th>
          <th>Диам.</th>
          <th>Сборка</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(w, i) in wells" :key="w.id" :class="{ selected: w.id === selectedWellId }"
            @click="selectWell(w.id)">
          <td>{{ i + 1 }}</td>
          <td>{{ typeName(w.type) }}</td>
          <td>{{ w.x.toFixed(4) }}</td>
          <td>{{ w.y.toFixed(4) }}</td>
          <td><input type="number" :value="w.height" @input="updateWell(w.id, { height: +$event.target.value })" step="0.1" class="cell-input" /></td>
          <td><input type="number" :value="w.depth" @input="updateWell(w.id, { depth: +$event.target.value })" step="0.1" class="cell-input" /></td>
          <td>{{ surfaceName(w.surface) }}</td>
          <td>{{ w.diam }}</td>
          <td>{{ assemblyHeight(w) }}</td>
          <td><button class="btn-del" @click.stop="removeWell(w.id)">✕</button></td>
        </tr>
      </tbody>
    </table>
    <div v-if="!wells.length" class="empty">Колодцы не добавлены. Перейдите на вкладку «План».</div>
  </div>
</template>

<script setup>
import { inject } from 'vue'

const wells = inject('wells')
const selectedWellId = inject('selectedWellId')
const selectWell = inject('selectWell')
const updateWell = inject('updateWell')
const removeWell = inject('removeWell')
const wellTypes = inject('wellTypes')
const surfaceTypes = inject('surfaceTypes')

function typeName(id) { return wellTypes.value.find(t => t.id === id)?.name || id }
function surfaceName(id) { return surfaceTypes.value.find(s => s.id === id)?.name || id }
function assemblyHeight(w) { return w.assembly.reduce((s, e) => s + e.h, 0).toFixed(2) + 'м' }
</script>

<style>
.table-container { padding: 24px; overflow: auto; height: 100%; }
.table-container h2 { margin-bottom: 16px; }
table { width: 100%; border-collapse: collapse; font-size: 13px; }
th, td { padding: 8px 12px; border: 1px solid #ddd; text-align: left; }
th { background: #f5f5f5; font-weight: 600; position: sticky; top: 0; }
tr.selected { background: #e8f0fe; }
tr:hover:not(.selected) { background: #f9f9f9; }
.cell-input { width: 70px; padding: 4px; border: 1px solid #ddd; border-radius: 3px; font-size: 13px; }
.btn-del { background: none; border: none; color: #c44; cursor: pointer; font-size: 16px; }
.btn-del:hover { color: #a00; }
.empty { padding: 40px; text-align: center; color: #999; }
</style>
