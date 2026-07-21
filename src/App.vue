<template>
  <div class="app">
    <header class="toolbar">
      <h1>Well Compose</h1>
      <div class="tabs">
        <button :class="{ active: view === 'plan' }" @click="view = 'plan'">План</button>
        <button :class="{ active: view === 'table' }" @click="view = 'table'">Таблица</button>
      </div>
      <div class="toolbar-right">
        <button class="btn-assemble-all" @click="assembleAll" :disabled="!wells.length">🔄 Автосборка всех</button>
        <button class="btn-export" @click="exportCSV">Экспорт CSV</button>
      </div>
    </header>

    <main class="workspace">
      <div class="main-area">
        <PlanView v-show="view === 'plan'" />
        <WellTable v-if="view === 'table'" />
      </div>

      <aside class="sidebar" v-if="selectedWell">
        <div class="sidebar-col">
          <WellAssembly :well="selectedWell" />
        </div>
        <div class="sidebar-col catalog-col">
          <CatalogPool :well="selectedWell" />
        </div>
      </aside>
    </main>
  </div>
</template>

<script setup>
import { ref, provide } from 'vue'
import { useWells } from './composables/useWells.js'
import { useCatalog } from './composables/useCatalog.js'
import PlanView from './components/PlanViewPixi.vue'
import WellAssembly from './components/WellAssembly.vue'
import CatalogPool from './components/CatalogPool.vue'
import WellTable from './components/WellTable.vue'

const view = ref('plan')

const { wells, selectedWell, selectedWellId, addWell, removeWell, updateWell, autoAssemble, assembleAll, validateWellAssembly, selectWell } = useWells()
const { elements, surfaceTypes, wellTypes } = useCatalog()

provide('wells', wells)
provide('selectedWell', selectedWell)
provide('selectedWellId', selectedWellId)
provide('addWell', addWell)
provide('removeWell', removeWell)
provide('updateWell', updateWell)
provide('autoAssemble', autoAssemble)
provide('assembleAll', assembleAll)
provide('validateWellAssembly', validateWellAssembly)
provide('selectWell', selectWell)
provide('elements', elements)
provide('surfaceTypes', surfaceTypes)
provide('wellTypes', wellTypes)
provide('view', view)

function exportCSV() {
  const headers = ['№', 'Тип', 'X', 'Y', 'Высота', 'Глубина', 'Поверхность', 'Диаметр', 'Высота сборки', 'Состав']
  const rows = wells.value.map((w, i) => [
    i + 1,
    wellTypes.value.find(t => t.id === w.type)?.name || w.type,
    w.x.toFixed(4),
    w.y.toFixed(4),
    w.height,
    w.depth,
    surfaceTypes.value.find(s => s.id === w.surface)?.name || w.surface,
    w.diam,
    w.assembly.reduce((s, e) => s + e.h, 0).toFixed(2),
    w.assembly.map(e => e.name).join(' → ')
  ])
  const csv = [headers, ...rows].map(r => r.map(c => '"' + c + '"').join(',')).join('\n')
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'wells.csv'
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: system-ui, sans-serif; height: 100vh; overflow: hidden; }
.app { display: flex; flex-direction: column; height: 100vh; }

.toolbar {
  display: flex; align-items: center; gap: 16px;
  padding: 8px 16px; background: #1a1a2e; color: #fff;
  border-bottom: 1px solid #333;
}
.toolbar-right { margin-left: auto; display: flex; gap: 8px; }
.toolbar h1 { font-size: 18px; font-weight: 600; }
.tabs { display: flex; gap: 4px; }
.tabs button {
  padding: 6px 14px; border: 1px solid #555; background: transparent;
  color: #ccc; border-radius: 4px; cursor: pointer; font-size: 13px;
}
.tabs button.active { background: #4a6fa5; color: #fff; border-color: #4a6fa5; }
.tabs button:hover:not(.active) { background: #333; }
.btn-export {
  padding: 6px 14px; background: #2d6a4f;
  color: #fff; border: none; border-radius: 4px; cursor: pointer;
  font-size: 13px;
}
.btn-export:hover { background: #40916c; }
.btn-assemble-all {
  padding: 6px 14px; background: #4a6fa5;
  color: #fff; border: none; border-radius: 4px; cursor: pointer;
  font-size: 13px;
}
.btn-assemble-all:hover:not(:disabled) { background: #3a5f95; }
.btn-assemble-all:disabled { opacity: 0.4; cursor: default; }

.workspace { display: flex; flex: 1; overflow: hidden; }
.main-area { flex: 1; position: relative; overflow: hidden; }
.sidebar {
  display: flex; border-left: 1px solid #ddd; background: #f8f8f8;
  overflow: hidden;
}
.sidebar-col {
  width: 360px; flex-shrink: 0; display: flex; flex-direction: column; overflow-y: auto;
}
.sidebar-col + .sidebar-col { border-left: 1px solid #ddd; }
.catalog-col { background: #fff; }
</style>
