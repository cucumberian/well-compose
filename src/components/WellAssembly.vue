<template>
  <div class="assembly-panel">
    <h3>Колодец #{{ well.id }}</h3>

    <div class="props">
      <div class="props-row">
        <label>
          Тип:
          <select :value="well.type" @change="update('type', $event.target.value)">
            <option v-for="t in wellTypes" :key="t.id" :value="t.id">{{ t.icon }} {{ t.name }}</option>
          </select>
        </label>
        <label>
          Поверхность:
          <select :value="well.surface" @change="update('surface', $event.target.value)">
            <option v-for="s in surfaceTypes" :key="s.id" :value="s.id">{{ s.name }}</option>
          </select>
        </label>
      </div>
      <div class="props-row">
        <label>
          Высота (м):
          <input type="number" v-wheel-step :value="well.height" @input="update('height', +$event.target.value)" step="0.1" />
        </label>
        <label>
          Глубина (м):
          <input type="number" v-wheel-step :value="well.depth" @input="update('depth', +$event.target.value)" step="0.1" />
        </label>
        <label>
          Диаметр:
          <select :value="well.diam" @change="update('diam', +$event.target.value)">
            <option :value="1.0">Ø1000 мм</option>
            <option :value="1.5">Ø1500 мм</option>
            <option :value="2.0">Ø2000 мм</option>
          </select>
        </label>
      </div>
    </div>

    <div class="btn-row">
      <button class="btn-assemble" @click="assemble">🔄 Автосборка</button>
    </div>

    <!-- Ошибки валидации -->
    <div v-if="validationErrors.length" class="errors">
      <div v-for="(err, i) in validationErrors" :key="i" class="error-item">⚠ {{ err }}</div>
    </div>

    <!-- SVG разрез -->
    <div class="cross-section" v-if="well.assembly.length">
      <svg :viewBox="'0 ' + svgTop + ' ' + svgW + ' ' + svgH" class="section-svg">
        <rect :x="0" :y="svgTop" :width="svgW" :height="svgH" fill="#f5f0e8" />

        <!-- Осевая линия -->
        <line :x1="centerX" :y1="svgTop" :x2="centerX" :y2="svgTop + svgH" stroke="#ccc" stroke-width="0.5" stroke-dasharray="4,4" />

        <!-- Уровень земли (0) -->
        <line :x1="0" :y1="groundY" :x2="svgW" :y2="groundY" stroke="#4a7" stroke-width="2" />
        <text :x="svgW - 4" :y="groundY - 4" text-anchor="end" font-size="9" fill="#4a7" font-weight="600">уровень земли (0)</text>

        <!-- Поверхность -->
        <line :x1="0" :y1="surfaceY" :x2="svgW" :y2="surfaceY" stroke="#8B4513" stroke-width="2" stroke-dasharray="6,3" />
        <text x="4" :y="surfaceY - 4" font-size="8" fill="#8B4513">поверхность ({{ well.height }}м)</text>

        <!-- Размер: высота поверхности -->
        <line :x1="10" :y1="groundY" :x2="10" :y2="surfaceY" stroke="#8B4513" stroke-width="1" />
        <line :x1="6" :y1="groundY" :x2="14" :y2="groundY" stroke="#8B4513" stroke-width="1" />
        <line :x1="6" :y1="surfaceY" :x2="14" :y2="surfaceY" stroke="#8B4513" stroke-width="1" />
        <text :x="16" :y="(groundY + surfaceY) / 2" font-size="8" fill="#8B4513" dominant-baseline="middle">{{ well.height }}м</text>

        <!-- Сборка колодца от поверхности вниз -->
        <g v-for="(el, i) in reversed" :key="i">
          <rect
            :x="elX(el)" :y="elY(i)" :width="elW(el)" :height="elH(el)"
            :fill="elColor(el)" :stroke="elError(i) ? '#c44' : '#333'"
            :stroke-width="elError(i) ? 2 : 1" rx="1"
          />
          <!-- Размер слева -->
          <line :x1="elX(el) - 8" :y1="elY(i)" :x2="elX(el) - 8" :y2="elY(i) + elH(el)" stroke="#666" stroke-width="0.5" />
          <line :x1="elX(el) - 10" :y1="elY(i)" :x2="elX(el) - 6" :y2="elY(i)" stroke="#666" stroke-width="0.5" />
          <line :x1="elX(el) - 10" :y1="elY(i) + elH(el)" :x2="elX(el) - 6" :y2="elY(i) + elH(el)" stroke="#666" stroke-width="0.5" />
          <text :x="elX(el) - 14" :y="elY(i) + elH(el) / 2" text-anchor="end" dominant-baseline="middle" font-size="7" fill="#666">{{ el.h }}м</text>
          <!-- Название -->
          <text :x="elX(el) + elW(el) / 2" :y="elY(i) + elH(el) / 2" text-anchor="middle" dominant-baseline="middle" font-size="7" fill="#222" font-weight="500">{{ shortName(el) }}</text>
        </g>

        <!-- Шахта от низа сборки до трубы -->
        <rect :x="pipeX + 4" :y="assemblyBottomY" :width="pipeW - 8" :height="shaftH" fill="#d9d9d9" stroke="#999" stroke-width="0.5" rx="1" />

        <!-- Труба на глубине — горизонтальная линия -->
        <line :x1="pipeX" :y1="pipeY" :x2="pipeX + pipeW" :y2="pipeY" stroke="#4a9" stroke-width="3" />
        <line :x1="pipeX" :y1="pipeY" :x2="pipeX" :y2="pipeY + 5" stroke="#4a9" stroke-width="1.5" />
        <line :x1="pipeX + pipeW" :y1="pipeY" :x2="pipeX + pipeW" :y2="pipeY + 5" stroke="#4a9" stroke-width="1.5" />
        <text :x="pipeX + pipeW + 6" :y="pipeY + 3" font-size="7" fill="#4a7">Ø{{ pipeDiam }}м</text>

        <!-- Размер: глубина трубы от уровня земли (справа) -->
        <line :x1="svgW - 14" :y1="groundY" :x2="svgW - 14" :y2="pipeY" stroke="#4a7" stroke-width="0.5" />
        <line :x1="svgW - 18" :y1="groundY" :x2="svgW - 10" :y2="groundY" stroke="#4a7" stroke-width="0.5" />
        <line :x1="svgW - 18" :y1="pipeY" :x2="svgW - 10" :y2="pipeY" stroke="#4a7" stroke-width="0.5" />
        <text :x="svgW - 22" :y="(groundY + pipeY) / 2" text-anchor="end" dominant-baseline="middle" font-size="7" fill="#4a7">{{ well.depth }}м</text>

        <!-- Размер: глубина от поверхности до дна (слева) -->
        <line :x1="14" :y1="surfaceY" :x2="14" :y2="assemblyBottomY" stroke="#8B4513" stroke-width="0.5" />
        <line :x1="10" :y1="surfaceY" :x2="18" :y2="surfaceY" stroke="#8B4513" stroke-width="0.5" />
        <line :x1="10" :y1="assemblyBottomY" :x2="18" :y2="assemblyBottomY" stroke="#8B4513" stroke-width="0.5" />
        <text :x="22" :y="(surfaceY + assemblyBottomY) / 2" font-size="7" fill="#8B4513" dominant-baseline="middle">{{ totalHeight.toFixed(2) }}м</text>
      </svg>
    </div>

    <!-- Список элементов (drag-and-drop) -->
    <div class="assembly-list">
      <div class="list-header">Состав ({{ well.assembly.length }} эл.) — перетащите для изменения порядка:</div>
      <div v-for="(el, i) in reversed" :key="el.id + '-' + i"
        class="assembly-item" :class="{ 'has-error': elError(i), dragging: dragIdx === i }"
        draggable="true"
        @dragstart="onDragStart(i)"
        @dragover.prevent="onDragOver(i)"
        @drop="onDrop(i)"
        @dragend="onDragEnd"
      >
        <span class="drag-handle">⠿</span>
        <span class="item-num">{{ i + 1 }}.</span>
        <span class="item-name">{{ el.name }}</span>
        <span v-if="el.weight" class="item-weight">{{ el.weight }}кг</span>
        <span class="item-h">{{ el.h }}м</span>
        <button class="btn-remove" @click.stop="removeElement(i)" title="Удалить">✕</button>
      </div>
      <div v-if="well.assembly.length" class="total">
        Итого: {{ totalHeight.toFixed(2) }} м, {{ totalWeight }} кг
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, inject, computed } from 'vue'

const props = defineProps({ well: Object })
const updateWell = inject('updateWell')
const autoAssemble = inject('autoAssemble')
const validateWellAssembly = inject('validateWellAssembly')
const wellTypes = inject('wellTypes')
const surfaceTypes = inject('surfaceTypes')
const elements = inject('elements')

// Drag state
const dragIdx = ref(null)
const dragOverIdx = ref(null)

// Validation
const validation = computed(() => validateWellAssembly(props.well))
const validationErrors = computed(() => validation.value.errors)

function elError(i) {
  const el = reversed.value[i]
  return validation.value.errors.some(e => e.includes(el.name))
}

// SVG
const totalHeight = computed(() => props.well.assembly.reduce((s, e) => s + e.h, 0))
const totalWeight = computed(() => props.well.assembly.reduce((s, e) => s + (e.weight || 0), 0))
const pxPerMeter = computed(() => {
  // ponytail: адаптивный масштаб чтобы все элементы поместились
  const maxH = Math.max(totalHeight.value, props.well.depth || 0, props.well.height || 0, 1)
  return Math.min(80, Math.max(30, 400 / maxH))
})
const pxPerDiam = computed(() => {
  const maxD = Math.max(...props.well.assembly.map(e => e.diam || 0.7), 0.7)
  return Math.min(60, Math.max(20, 160 / maxD))
})
const maxDiam = computed(() => Math.max(...props.well.assembly.map(e => e.diam || 0.7), 0.7))

// Координаты уровней
const groundY = computed(() => 50)
const surfaceY = computed(() => groundY.value - (props.well.height || 0) * pxPerMeter.value)

// Сборка колодца от поверхности вниз
const assemblyY = computed(() => surfaceY.value)
const assemblyH = computed(() => totalHeight.value * pxPerMeter.value)
const assemblyBottomY = computed(() => assemblyY.value + assemblyH.value)

// Шахта от низа сборки до трубы
const shaftH = computed(() => Math.max(0, pipeY.value - assemblyBottomY.value))

// Труба на глубине от уровня земли (0) — диаметр колодца
const pipeDiam = computed(() => props.well.diam || 0.7)
const pipeW = computed(() => Math.max(20, pipeDiam.value * pxPerDiam.value))
const pipeY = computed(() => groundY.value + (props.well.depth || 0) * pxPerMeter.value)

// Осевая линия по центру SVG
const centerX = computed(() => marginLeft.value + maxDiam.value * pxPerDiam.value / 2)
const pipeX = computed(() => centerX.value - pipeW.value / 2)

// Размеры SVG с учётом всех элементов
const marginLeft = computed(() => 60) // ponytail: отступ слева для размеров
const marginRight = computed(() => 40) // ponytail: отступ справа для текста трубы
const svgW = computed(() => Math.max(180, maxDiam.value * pxPerDiam.value + marginLeft.value + marginRight.value))
const svgH = computed(() => {
  const minY = Math.min(surfaceY.value, groundY.value) - 20
  const maxY = Math.max(
    surfaceY.value + assemblyH.value,
    pipeY.value + 10
  ) + 30
  return Math.max(150, maxY - minY)
})
const svgTop = computed(() => Math.min(surfaceY.value, groundY.value) - 20)

// ponytail: переворачиваем — в assembly[0]=дно, а в SVG[0]=верх (поверхность)
const reversed = computed(() => [...props.well.assembly].reverse())

function elH(el) { return Math.max(10, el.h * pxPerMeter.value) }
function elW(el) { return Math.max(16, (el.diam || 0.7) * pxPerDiam.value) }
function elX(el) { return centerX.value - elW(el) / 2 }
function elY(i) {
  let y = assemblyY.value
  for (let j = 0; j < i; j++) y += elH(reversed.value[j])
  return y
}

const matColors = { beton: '#b0b0b0', chugun: '#4a4a4a', plastic: '#d4c4a0', metal: '#7799bb' }
function elColor(el) { return matColors[el.material] || '#999' }
function shortName(el) {
  const n = el.name
  return n.length > 18 ? n.slice(0, 16) + '…' : n
}

function update(key, val) { updateWell(props.well.id, { [key]: val }) }
function assemble() { autoAssemble(props.well.id) }

// Drag-and-drop — индексы в reversed, конвертируем в assembly
function toAssemblyIdx(revIdx) { return props.well.assembly.length - 1 - revIdx }
function onDragStart(i) { dragIdx.value = i }
function onDragOver(i) { dragOverIdx.value = i }
function onDrop(targetIdx) {
  const src = dragIdx.value
  if (src === null || src === targetIdx) return
  const arr = [...props.well.assembly]
  const [moved] = arr.splice(toAssemblyIdx(src), 1)
  arr.splice(toAssemblyIdx(targetIdx), 0, moved)
  updateWell(props.well.id, { assembly: arr })
}
function onDragEnd() { dragIdx.value = null; dragOverIdx.value = null }

function removeElement(i) {
  const arr = [...props.well.assembly]
  arr.splice(toAssemblyIdx(i), 1)
  updateWell(props.well.id, { assembly: arr })
}
</script>

<style>
.assembly-panel { padding: 16px; }
.assembly-panel h3 { margin-bottom: 12px; font-size: 16px; }
.props { display: flex; flex-direction: column; gap: 8px; margin-bottom: 12px; }
.props label { display: flex; flex-direction: column; gap: 2px; font-size: 12px; color: #666; }
.props select, .props input { padding: 6px; border: 1px solid #ccc; border-radius: 4px; font-size: 13px; }
.props-row { display: flex; gap: 6px; }
.props-row label { flex: 1; min-width: 0; }
.btn-row { margin-bottom: 12px; }
.btn-assemble {
  width: 100%; padding: 8px; background: #4a6fa5; color: #fff;
  border: none; border-radius: 6px; cursor: pointer; font-size: 14px;
}
.btn-assemble:hover { background: #3a5f95; }

.errors { margin-bottom: 12px; }
.error-item { padding: 6px 10px; background: #fff3f3; border: 1px solid #fcc; border-radius: 4px; font-size: 12px; color: #a33; margin-bottom: 4px; }

.cross-section { margin-bottom: 12px; border: 1px solid #ddd; border-radius: 8px; overflow: hidden; background: #f5f0e8; }
.section-svg { display: block; width: 100%; height: auto; }

.assembly-list { font-size: 13px; margin-bottom: 12px; }
.list-header { font-weight: 600; margin-bottom: 8px; }
.assembly-item {
  display: flex; gap: 6px; padding: 6px 8px; border: 1px solid #eee; border-radius: 4px;
  margin-bottom: 4px; background: #fff; align-items: center; cursor: grab;
}
.assembly-item:active { cursor: grabbing; }
.assembly-item.dragging { opacity: 0.4; }
.assembly-item.has-error { border-color: #fcc; background: #fff8f8; }
.drag-handle { color: #bbb; font-size: 14px; cursor: grab; }
.item-num { color: #999; min-width: 18px; }
.item-name { flex: 1; }
.item-weight { color: #888; font-size: 11px; }
.item-h { color: #888; font-size: 12px; }
.btn-remove { background: none; border: none; color: #c44; cursor: pointer; font-size: 14px; padding: 2px 4px; }
.btn-remove:hover { color: #a00; }
.total { margin-top: 8px; font-weight: 600; padding-top: 8px; border-top: 2px solid #ccc; }

.pool-filters { margin-bottom: 8px; display: flex; flex-direction: column; gap: 6px; }
.pool-filters select { padding: 4px 8px; border: 1px solid #ccc; border-radius: 4px; font-size: 12px; width: 100%; }
.compat-check { font-size: 11px; color: #555; display: flex; align-items: center; gap: 4px; cursor: pointer; }
.compat-check input { margin: 0; }
.pool-item {
  display: flex; gap: 6px; padding: 5px 8px;
  border: 1px solid #eee; border-radius: 4px; margin-bottom: 3px;
  cursor: pointer; font-size: 12px; align-items: center;
}
.pool-item:hover { background: #e8f0fe; border-color: #4a6fa5; }
.pool-item.incompatible { opacity: 0.45; }
.pool-name { flex: 1; }
.pool-diam { color: #4a6fa5; font-weight: 500; font-size: 11px; }
.pool-info { color: #888; font-size: 11px; }
</style>
