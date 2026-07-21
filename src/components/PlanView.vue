<template>
  <div class="plan-container">
    <div ref="mapEl" class="map" :style="placingType ? { cursor: pipeCursor(placingType) } : {}"></div>
    <div class="plan-tools">
      <button v-for="t in wellTypes" :key="t.id"
        class="tool-btn" :class="{ active: placingType === t.id }"
        :style="placingType === t.id ? { background: t.color, borderColor: t.color } : {}"
        @click="startPlacing(t.id)"
        :title="'Горячая клавиша: ' + t.key">
        {{ t.icon }} {{ t.name }} <kbd>{{ t.key }}</kbd>
      </button>
      <label class="tool-btn">
        🖼 Фон
        <input type="file" accept="image/*" @change="loadBackground" hidden />
      </label>
      <button class="tool-btn" :class="{ active: showHeights }" @click="toggleHeights">
        📊 Высоты <kbd>H</kbd>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, inject, watch } from 'vue'
import L from 'leaflet'

const wells = inject('wells')
const addWell = inject('addWell')
const updateWell = inject('updateWell')
const removeWell = inject('removeWell')
const selectWell = inject('selectWell')
const selectedWellId = inject('selectedWellId')
const wellTypes = inject('wellTypes')
const validateWellAssembly = inject('validateWellAssembly')
const view = inject('view')

const mapEl = ref(null)
const placingType = ref(null)
const showHeights = ref(false)

let map, markers = {}, bgLayer = null, contextMenu = null, heightLayer = null

function startPlacing(typeId) {
  placingType.value = placingType.value === typeId ? null : typeId
}

function pipeCursor(typeId) {
  const colors = { kanal: '#d44', vodo: '#48f', drenazh: '#4a7', kabel: '#da4' }
  const c = colors[typeId] || '#2ecc40'
  const svg = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><rect x="10" y="16" width="12" height="16" rx="1" fill="${c}"/><rect x="6" y="8" width="20" height="10" rx="2" fill="${c}" opacity="0.85"/><rect x="14" y="4" width="4" height="6" fill="white" opacity="0.5"/><circle cx="16" cy="24" r="3" fill="black" opacity="0.3"/></svg>`)
  return `url("data:image/svg+xml,${svg}") 16 16, crosshair`
}

function onKeydown(e) {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return
  const t = wellTypes.value.find(t => t.key === e.key)
  if (t) {
    e.preventDefault()
    startPlacing(t.id)
  }
  if (e.key === 'Escape') {
    placingType.value = null
    hideContext()
  }
  if (e.key === 'h' || e.key === 'H') {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return
    toggleHeights()
  }
  if ((e.key === 'Delete' || e.key === 'Backspace') && selectedWellId.value) {
    removeWell(selectedWellId.value)
  }
}

function hideContext() {
  if (contextMenu) { map.removeLayer(contextMenu); contextMenu = null }
}

function assemblyHeight(w) {
  return w.assembly.reduce((sum, e) => sum + e.h, 0).toFixed(2)
}

function fullDepth(w) {
  return ((w.height || 0) + (w.depth || 0)).toFixed(2)
}

onMounted(async () => {
  await nextTick()
  map = L.map(mapEl.value, {
    crs: L.CRS.Simple,
    minZoom: -4,
    maxZoom: 12,
    zoomSnap: 0.25,
    zoomDelta: 0.5,
  })
  map.setView([0, 0], 0)

  map.on('click', (e) => {
    hideContext()
    if (!placingType.value) return
    const w = addWell(e.latlng.lat, e.latlng.lng)
    updateWell(w.id, { type: placingType.value })
    placingType.value = null
    renderMarkers()
  })

  map.on('contextmenu', hideContext)

  window.addEventListener('keydown', onKeydown)
  setTimeout(() => map.invalidateSize(), 50)
  renderMarkers()
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
})

watch([wells, selectedWellId], () => { renderMarkers(); renderHeightLayer() }, { deep: true })

watch(view, (v) => {
  if (v === 'plan' && map) setTimeout(() => map.invalidateSize(), 50)
})

function showContext(latlng, wellId) {
  hideContext()
  const html = '<div class="ctx-menu">' +
    '<div class="ctx-item ctx-select">Выбрать</div>' +
    '<div class="ctx-item ctx-delete">Удалить</div>' +
    '</div>'
  contextMenu = L.marker(latlng, {
    icon: L.divIcon({ className: '', html, iconSize: [100, 50], iconAnchor: [-8, 8] }),
    interactive: true,
  }).addTo(map)

  const el = contextMenu.getElement()
  el.querySelector('.ctx-select').onclick = () => { selectWell(wellId); hideContext() }
  el.querySelector('.ctx-delete').onclick = () => { removeWell(wellId); hideContext() }
}

function renderMarkers() {
  Object.values(markers).forEach(m => map.removeLayer(m))
  markers = {}

  wells.value.forEach(w => {
    const t = wellTypes.value.find(t => t.id === w.type)
    const isSelected = w.id === selectedWellId.value
    const validation = validateWellAssembly(w)
    const isValid = validation.valid
    const statusIcon = isValid ? '✓' : '✗'
    const statusColor = isValid ? '#4a7' : '#c44'
    const icon = L.divIcon({
      className: 'well-marker',
      html: '<div class="marker-dot' + (isSelected ? ' selected' : '') + '" style="background:' + (t?.color || '#888') + '">' + (t?.icon || '?') + '</div>' +
            '<div class="marker-status" style="color:' + statusColor + '">' + statusIcon + '</div>',
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    })
    const m = L.marker([w.x, w.y], { icon, draggable: true }).addTo(map)

    m.on('click', (e) => {
      L.DomEvent.stopPropagation(e)
      hideContext()
      selectWell(w.id)
    })

    m.on('contextmenu', (e) => {
      L.DomEvent.stopPropagation(e)
      selectWell(w.id)
      showContext(e.latlng, w.id)
    })

    m.on('dragend', (e) => {
      const pos = e.target.getLatLng()
      updateWell(w.id, { x: pos.lat, y: pos.lng })
    })

    m.bindTooltip(w.id + ' — ' + assemblyHeight(w) + 'м (нужно: ' + fullDepth(w) + 'м)', { permanent: true, direction: 'top', offset: [0, -16] })
    markers[w.id] = m
  })
}

function loadBackground(e) {
  const file = e.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (ev) => {
    const img = new Image()
    img.onload = () => {
      const w = img.width / 100
      const h = img.height / 100
      if (bgLayer) map.removeLayer(bgLayer)
      bgLayer = L.imageOverlay(ev.target.result, [[-h / 2, -w / 2], [h / 2, w / 2]], {
        interactive: false,
        pane: 'overlayPane'
      }).addTo(map)
      map.fitBounds([[-h / 2, -w / 2], [h / 2, w / 2]])
      // ponytail: перерисовываем маркеры после фона чтобы они были сверху
      renderMarkers()
    }
    img.src = ev.target.result
  }
  reader.readAsDataURL(file)
}

// 2D карта высот
function toggleHeights() {
  showHeights.value = !showHeights.value
  renderHeightLayer()
}

function renderHeightLayer() {
  if (heightLayer) { map.removeLayer(heightLayer); heightLayer = null }
  if (!showHeights.value) return

  const ws = wells.value.filter(w => w.height)
  if (!ws.length) return

  const minH = Math.min(...ws.map(w => w.height))
  const maxH = Math.max(...ws.map(w => w.height))
  const range = maxH - minH || 1

  const markers = ws.map(w => {
    const t = (w.height - minH) / range
    const r = 10 + t * 25
    const color = heightColor(t)
    return L.circleMarker([w.x, w.y], {
      radius: r,
      fillColor: color,
      fillOpacity: 0.5,
      color: '#333',
      weight: 1,
      interactive: false,
    }).bindTooltip(w.height.toFixed(1) + 'м', { permanent: true, direction: 'center', className: 'height-label' })
  })

  heightLayer = L.layerGroup(markers).addTo(map)
  heightLayer.bringToBack()
  // ponytail: маркеры поверх высот
  Object.values(markers).forEach(m => m.bringToBack())
  renderMarkers()
}

// ponytail: simple gradient — зелёный(низ) → жёлтый → красный(высота)
function heightColor(t) {
  const r = Math.round(t < 0.5 ? t * 2 * 255 : 255)
  const g = Math.round(t < 0.5 ? 255 : (1 - (t - 0.5) * 2) * 255)
  return 'rgb(' + r + ',' + g + ',60)'
}
</script>

<style>
.plan-container { width: 100%; height: 100%; position: relative; }
.map { width: 100%; height: 100%; background: #e8e8e8; }
.plan-tools {
  position: absolute; top: 12px; right: 12px; z-index: 1000;
  display: flex; gap: 6px;
}
.tool-btn {
  padding: 6px 10px; background: #fff; border: 1px solid #ccc;
  border-radius: 6px; cursor: pointer; font-size: 12px;
  box-shadow: 0 2px 6px rgba(0,0,0,0.15);
  user-select: none; white-space: nowrap;
}
.tool-btn.active { color: #fff; }
.tool-btn kbd {
  display: inline-block; padding: 1px 5px; margin-left: 4px;
  background: rgba(0,0,0,0.1); border-radius: 3px; font-size: 11px;
  font-family: monospace;
}
.tool-btn.active kbd { background: rgba(255,255,255,0.3); }
.well-marker .marker-dot {
  width: 28px; height: 28px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 14px; border: 2px solid #fff;
  box-shadow: 0 2px 6px rgba(0,0,0,0.3);
  cursor: grab;
}
.well-marker .marker-dot.selected { border-color: #fff; box-shadow: 0 0 0 4px rgba(74,111,165,0.8), 0 2px 8px rgba(0,0,0,0.4); }
.well-marker .marker-dot:active { cursor: grabbing; }
.well-marker .marker-status {
  position: absolute; top: -6px; right: -6px;
  width: 16px; height: 16px; border-radius: 50%;
  background: #fff; font-size: 12px; font-weight: bold;
  display: flex; align-items: center; justify-content: center;
  border: 1px solid #ccc; box-shadow: 0 1px 3px rgba(0,0,0,0.2);
}
.ctx-menu {
  background: #fff; border-radius: 6px; box-shadow: 0 4px 12px rgba(0,0,0,0.25);
  overflow: hidden; font-size: 13px;
}
.ctx-item { padding: 8px 16px; cursor: pointer; white-space: nowrap; }
.ctx-item:hover { background: #eee; }
.ctx-delete { color: #c44; }
.ctx-delete:hover { background: #fee; }
.height-label {
  background: rgba(0,0,0,0.7) !important; color: #fff !important;
  border: none !important; border-radius: 4px !important;
  font-size: 11px !important; padding: 2px 5px !important;
  box-shadow: none !important;
}
.height-label::before { border: none !important; }
</style>
