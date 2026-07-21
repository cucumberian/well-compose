<template>
  <div class="plan-container" ref="containerEl">
    <canvas ref="canvasEl"></canvas>
    <div class="plan-tools">
      <button class="tool-btn" @click="resetView" title="Сбросить вид">🎯 Центр</button>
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
    <div v-if="contextWell" class="ctx-menu" :style="{ left: ctxPos.x + 'px', top: ctxPos.y + 'px' }">
      <div class="ctx-item ctx-select" @click="ctxSelect">Выбрать</div>
      <div class="ctx-item ctx-delete" @click="ctxDelete">Удалить</div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, inject, watch, nextTick } from 'vue'
import { Application, Graphics, Container, Text, TextStyle, Sprite, Texture } from 'pixi.js'

const wells = inject('wells')
const addWell = inject('addWell')
const updateWell = inject('updateWell')
const removeWell = inject('removeWell')
const selectWell = inject('selectWell')
const selectedWellId = inject('selectedWellId')
const wellTypes = inject('wellTypes')
const validateWellAssembly = inject('validateWellAssembly')
const view = inject('view')

const containerEl = ref(null)
const canvasEl = ref(null)
const placingType = ref(null)
const showHeights = ref(false)
const contextWell = ref(null)
const ctxPos = ref({ x: 0, y: 0 })

let app, world, bgSprite, bgHandles, markersContainer, markersScreen, heightContainer
let panStart = null, panOffset = { x: 0, y: 0 }, viewOffset = { x: 0, y: 0 }
let zoomLevel = 1

// ponytail: состояние фона — позиция и масштаб
let bgPos = { x: 0, y: 0 }
let bgScale = { x: 1, y: 1 }
let bgSelected = false
let bgDragging = false
let bgDragStart = { x: 0, y: 0 }
let bgDragHandle = null // 'move' или 'tl'/'tr'/'bl'/'br'
let bgDragOrigPos = { x: 0, y: 0 }
let bgDragOrigScale = { x: 1, y: 1 }
let bgDragOrigSize = { w: 0, h: 0 }

const WORLD_SCALE = 100
const HANDLE_SIZE = 10

function startPlacing(typeId) {
  placingType.value = placingType.value === typeId ? null : typeId
}

function assemblyHeight(w) {
  return w.assembly.reduce((sum, e) => sum + e.h, 0).toFixed(2)
}

function fullDepth(w) {
  return ((w.height || 0) + (w.depth || 0)).toFixed(2)
}

function ctxSelect() {
  if (contextWell.value) { selectWell(contextWell.value.id); contextWell.value = null }
}
function ctxDelete() {
  if (contextWell.value) { removeWell(contextWell.value.id); contextWell.value = null }
}

function onKeydown(e) {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return
  const t = wellTypes.value.find(t => t.key === e.key)
  if (t) { e.preventDefault(); startPlacing(t.id) }
  if (e.key === 'Escape') {
    placingType.value = null
    contextWell.value = null
    deselectBg()
  }
  if (e.key === 'h' || e.key === 'H') {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return
    toggleHeights()
  }
  if ((e.key === 'Delete' || e.key === 'Backspace') && selectedWellId.value) {
    removeWell(selectedWellId.value)
  }
}

function worldToScreen(wx, wy) {
  return {
    x: (wx * WORLD_SCALE + viewOffset.x) * zoomLevel + app.screen.width / 2,
    y: (-wy * WORLD_SCALE + viewOffset.y) * zoomLevel + app.screen.height / 2,
  }
}

function screenToWorld(sx, sy) {
  return {
    x: ((sx - app.screen.width / 2) / zoomLevel - viewOffset.x) / WORLD_SCALE,
    y: -(((sy - app.screen.height / 2) / zoomLevel - viewOffset.y) / WORLD_SCALE),
  }
}

function heightColor(t) {
  const r = Math.round(t < 0.5 ? t * 2 * 255 : 255)
  const g = Math.round(t < 0.5 ? 255 : (1 - (t - 0.5) * 2) * 255)
  return (r << 16) | (g << 8) | 60
}

function toggleHeights() {
  showHeights.value = !showHeights.value
  renderHeightLayer()
}

function renderHeightLayer() {
  heightContainer.removeChildren()
  if (!showHeights.value) return

  const ws = wells.value.filter(w => w.height)
  if (!ws.length) return

  const minH = Math.min(...ws.map(w => w.height))
  const maxH = Math.max(...ws.map(w => w.height))
  const range = maxH - minH || 1

  ws.forEach(w => {
    const t = (w.height - minH) / range
    const r = 10 + t * 25
    const color = heightColor(t)
    const g = new Graphics()
    g.circle(0, 0, r).fill({ color, alpha: 0.5 }).stroke({ width: 1, color: 0x333333 })
    g.position.set(w.x * WORLD_SCALE, -w.y * WORLD_SCALE)
    heightContainer.addChild(g)

    const style = new TextStyle({ fontSize: 11, fill: 0xffffff, fontWeight: 'bold' })
    const label = new Text({ text: w.height.toFixed(1) + 'м', style })
    label.anchor.set(0.5)
    label.position.set(w.x * WORLD_SCALE, -w.y * WORLD_SCALE)
    heightContainer.addChild(label)
  })
}

function renderMarkers() {
  markersScreen.removeChildren()

  wells.value.forEach(w => {
    const t = wellTypes.value.find(t => t.id === w.type)
    const isSelected = w.id === selectedWellId.value
    const validation = validateWellAssembly(w)
    const isValid = validation.valid
    const statusColor = isValid ? 0x44aa77 : 0xcc4444
    const statusIcon = isValid ? '✓' : '✗'

    const cont = new Container()
    cont.eventMode = 'static'
    cont.cursor = 'grab'

    const color = t ? parseInt(t.color.replace('#', ''), 16) : 0x888888
    const dot = new Graphics()
    dot.circle(0, 0, 14).fill({ color, alpha: 1 }).stroke({ width: isSelected ? 4 : 2, color: isSelected ? 0x4a6fa5 : 0xffffff })
    cont.addChild(dot)

    const style = new TextStyle({ fontSize: 14, fill: 0xffffff, fontWeight: 'bold' })
    const icon = new Text({ text: t?.icon || '?', style })
    icon.anchor.set(0.5)
    cont.addChild(icon)

    const statusBg = new Graphics()
    statusBg.circle(10, -10, 8).fill({ color: 0xffffff }).stroke({ width: 1, color: 0xcccccc })
    cont.addChild(statusBg)
    const statusStyle = new TextStyle({ fontSize: 12, fill: statusColor, fontWeight: 'bold' })
    const statusText = new Text({ text: statusIcon, style: statusStyle })
    statusText.anchor.set(0.5)
    statusText.position.set(10, -10)
    cont.addChild(statusText)

    const tipStyle = new TextStyle({ fontSize: 11, fill: 0x333333 })
    const tip = new Text({ text: w.id + ' — ' + assemblyHeight(w) + 'м (нужно: ' + fullDepth(w) + 'м)', style: tipStyle })
    tip.anchor.set(0.5, 1)
    tip.position.set(0, -22)
    cont.addChild(tip)

    // ponytail: сохраняем мировые координаты для пересчёта при зуме/пане
    cont._worldX = w.x * WORLD_SCALE
    cont._worldY = -w.y * WORLD_SCALE

    let dragging = false
    let dragStartScreen = { x: 0, y: 0 }
    let dragStartWorld = { x: 0, y: 0 }

    cont.on('pointerdown', (e) => {
      if (e.button === 2) return
      contextWell.value = null
      deselectBg()
      if (!placingType.value) {
        selectWell(w.id)
        dragging = true
        cont.cursor = 'grabbing'
        dragStartScreen = { x: e.client.x, y: e.client.y }
        dragStartWorld = { x: cont._worldX, y: cont._worldY }
        e.stopPropagation()
      }
    })

    cont.on('globalpointermove', (e) => {
      if (!dragging) return
      const dx = (e.client.x - dragStartScreen.x) / zoomLevel
      const dy = (e.client.y - dragStartScreen.y) / zoomLevel
      cont._worldX = dragStartWorld.x + dx
      cont._worldY = dragStartWorld.y + dy
      const pos = worldToScreen(cont._worldX / WORLD_SCALE, -cont._worldY / WORLD_SCALE)
      cont.position.set(pos.x, pos.y)
    })

    cont.on('pointerup', () => {
      if (dragging) {
        dragging = false
        cont.cursor = 'grab'
        updateWell(w.id, { x: cont._worldX / WORLD_SCALE, y: -cont._worldY / WORLD_SCALE })
      }
    })

    cont.on('pointerupoutside', () => {
      if (dragging) {
        dragging = false
        cont.cursor = 'grab'
        updateWell(w.id, { x: cont._worldX / WORLD_SCALE, y: -cont._worldY / WORLD_SCALE })
      }
    })

    cont.on('rightclick', (e) => {
      e.stopPropagation()
      selectWell(w.id)
      const rect = canvasEl.value.getBoundingClientRect()
      ctxPos.value = { x: e.global.x + rect.left, y: e.global.y + rect.top }
      contextWell.value = w
    })

    const pos = worldToScreen(w.x, w.y)
    cont.position.set(pos.x, pos.y)
    markersScreen.addChild(cont)
  })
}

// ponytail: обновляем позиции маркеров при зуме/пане
function updateMarkerPositions() {
  markersScreen.children.forEach(cont => {
    const wx = cont._worldX / WORLD_SCALE
    const wy = -cont._worldY / WORLD_SCALE
    const pos = worldToScreen(wx, wy)
    cont.position.set(pos.x, pos.y)
  })
}

function selectBg() {
  bgSelected = true
  renderBgHandles()
}

function deselectBg() {
  bgSelected = false
  bgDragHandle = null
  if (bgHandles) { bgHandles.removeChildren() }
}

function resetView() {
  if (bgSprite) {
    // ponytail: если есть фон — вписываем его в экран
    const img = bgSprite.texture
    zoomLevel = Math.min(app.screen.width / img.width, app.screen.height / img.height) * 0.9
    bgPos = { x: 0, y: 0 }
    bgScale = { x: 1, y: 1 }
    syncBgTransform()
  } else {
    zoomLevel = 1
    bgPos = { x: 0, y: 0 }
    bgScale = { x: 1, y: 1 }
  }
  viewOffset = { x: 0, y: 0 }
  syncTransform()
  deselectBg()
}

function renderBgHandles() {
  if (!bgHandles || !bgSprite) return
  bgHandles.removeChildren()
  if (!bgSelected) return

  // ponytail: размеры с учётом масштаба спрайта
  const w = bgSprite.texture.width * bgScale.x
  const h = bgSprite.texture.height * bgScale.y
  const corners = [
    { name: 'tl', x: -w / 2, y: -h / 2 },
    { name: 'tr', x: w / 2, y: -h / 2 },
    { name: 'bl', x: -w / 2, y: h / 2 },
    { name: 'br', x: w / 2, y: h / 2 },
  ]

  // ponytail: контейнер для рамки с контр-масштабом чтобы сохранять экранную толщину линий
  const borderContainer = new Container()
  borderContainer.scale.set(1 / bgScale.x, 1 / bgScale.y)
  bgHandles.addChild(borderContainer)

  const border = new Graphics()
  border.rect(-w / 2, -h / 2, w, h).stroke({ width: 2, color: 0x2196f3, alpha: 0.8 })
  borderContainer.addChild(border)

  corners.forEach(c => {
    const handle = new Graphics()
    handle.rect(c.x - HANDLE_SIZE / 2, c.y - HANDLE_SIZE / 2, HANDLE_SIZE, HANDLE_SIZE)
      .fill({ color: 0x2196f3 })
      .stroke({ width: 2, color: 0xffffff })
    handle.eventMode = 'static'
    handle.cursor = c.name === 'tl' || c.name === 'br' ? 'nwse-resize' : 'nesw-resize'
    handle.label = 'handle_' + c.name

    handle.on('pointerdown', (e) => {
      e.stopPropagation()
      bgDragHandle = c.name
      bgDragStart = { x: e.client.x, y: e.client.y }
      bgDragOrigPos = { ...bgPos }
      bgDragOrigScale = { ...bgScale }
      bgDragOrigSize = { w: bgSprite.texture.width, h: bgSprite.texture.height }
    })

    borderContainer.addChild(handle)
  })
}

function initBgEvents() {
  if (!bgSprite) return

  bgSprite.eventMode = 'static'
  bgSprite.cursor = 'move'

  bgSprite.on('pointerdown', (e) => {
    if (e.button !== 0) return // ponytail: только левая кнопка
    if (!bgSprite) return
    selectBg()
    bgDragHandle = 'move'
    bgDragStart = { x: e.client.x, y: e.client.y }
    bgDragOrigPos = { ...bgPos }
    bgDragOrigScale = { ...bgScale }
    bgDragOrigSize = { w: bgSprite.texture.width, h: bgSprite.texture.height }
    e.stopPropagation()
  })
}

function onGlobalPointerMove(e) {
  if (!bgDragHandle) return

  // ponytail: используем clientX/Y т.к. это нативный DOM-событие, не PixiJS FederatedEvent
  const dx = e.clientX - bgDragStart.x
  const dy = e.clientY - bgDragStart.y

  if (bgDragHandle === 'move') {
    bgPos.x = bgDragOrigPos.x + dx / zoomLevel
    bgPos.y = bgDragOrigPos.y + dy / zoomLevel
    syncBgTransform()
  } else {
    // ponytail: ресайз за угол — меняем масштаб пропорционально
    const origW = bgDragOrigSize.w * bgDragOrigScale.x
    const origH = bgDragOrigSize.h * bgDragOrigScale.y
    let newW = origW
    let newH = origH

    if (bgDragHandle.includes('r')) newW = origW + dx / zoomLevel
    if (bgDragHandle.includes('l')) newW = origW - dx / zoomLevel
    if (bgDragHandle.includes('b')) newH = origH + dy / zoomLevel
    if (bgDragHandle.includes('t')) newH = origH - dy / zoomLevel

    // ponytail: shift = пропорционально
    if (e.shiftKey) {
      const aspect = bgDragOrigSize.w / bgDragOrigSize.h
      if (Math.abs(dx) > Math.abs(dy)) {
        newH = newW / aspect
      } else {
        newW = newH * aspect
      }
    }

    bgScale.x = Math.max(0.01, newW / bgDragOrigSize.w)
    bgScale.y = Math.max(0.01, newH / bgDragOrigSize.h)
    syncBgTransform()
    renderBgHandles()
  }
}

function onGlobalPointerUp() {
  bgDragHandle = null
}

async function loadBackground(e) {
  const file = e.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = async (ev) => {
    const img = new Image()
    img.onload = () => {
      const texture = Texture.from(img)
      if (bgSprite) { bgSprite.destroy(); world.removeChild(bgSprite) }
      if (bgHandles) { bgSprite.removeChild(bgHandles) }

      bgSprite = new Sprite(texture)
      bgSprite.anchor.set(0.5)
      bgPos = { x: 0, y: 0 }
      bgScale = { x: 1, y: 1 }
      syncBgTransform()
      world.addChildAt(bgSprite, 0)

      // ponytail:Handles — дочерний контейнер спрайта, чтобы двигались вместе
      bgHandles = new Container()
      bgSprite.addChild(bgHandles)

      initBgEvents()
      deselectBg()

      viewOffset.x = 0
      viewOffset.y = 0
      zoomLevel = Math.min(app.screen.width / img.width, app.screen.height / img.height) * 0.9
      syncTransform()
      renderMarkers()
    }
    img.src = ev.target.result
  }
  reader.readAsDataURL(file)
}

function syncBgTransform() {
  if (!bgSprite) return
  bgSprite.position.set(bgPos.x, bgPos.y)
  bgSprite.scale.set(bgScale.x, bgScale.y)
}

function syncTransform() {
  world.position.set(app.screen.width / 2 + viewOffset.x * zoomLevel, app.screen.height / 2 + viewOffset.y * zoomLevel)
  world.scale.set(zoomLevel)
  updateMarkerPositions()
}

onMounted(async () => {
  await nextTick()

  app = new Application()
  await app.init({
    canvas: canvasEl.value,
    resizeTo: containerEl.value,
    background: 0xe8e8e8,
    antialias: true,
    resolution: window.devicePixelRatio || 1,
    autoDensity: true,
  })

  world = new Container()
  app.stage.addChild(world)

  heightContainer = new Container()
  world.addChild(heightContainer)

  markersContainer = new Container()
  world.addChild(markersContainer)

  // ponytail: экранный слой для маркеров — не масштабируется при зуме
  markersScreen = new Container()
  app.stage.addChild(markersScreen)

  // ponytail: прозрачный фон stage для отлова кликов пустым местом
  const stageBg = new Graphics()
  stageBg.rect(0, 0, app.screen.width, app.screen.height).fill({ color: 0x000000, alpha: 0 })
  stageBg.eventMode = 'static'
  stageBg.cursor = 'default'
  stageBg.on('pointerdown', (e) => {
    if (e.button !== 0 || placingType.value) return
    deselectBg()
    contextWell.value = null
    selectWell(null)
  })
  app.stage.addChildAt(stageBg, 0)

  // ponytail: обновляем размер фона при resize
  app.renderer.on('resize', () => {
    stageBg.clear()
    stageBg.rect(0, 0, app.screen.width, app.screen.height).fill({ color: 0x000000, alpha: 0 })
  })

  syncTransform()

  const canvas = app.canvas

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault()
    const delta = e.deltaY > 0 ? 0.9 : 1.1
    zoomLevel = Math.max(0.05, Math.min(20, zoomLevel * delta))
    syncTransform()
  }, { passive: false })

  let isPanning = false
  let lastMouse = { x: 0, y: 0 }

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button === 1 || (e.button === 0 && e.altKey)) {
      isPanning = true
      lastMouse = { x: e.clientX, y: e.clientY }
      canvas.style.cursor = 'grabbing'
      e.preventDefault()
      return
    }

    if (e.button === 0 && placingType.value) {
      const rect = canvas.getBoundingClientRect()
      const sx = e.clientX - rect.left
      const sy = e.clientY - rect.top
      const w = screenToWorld(sx, sy)
      const well = addWell(w.x, w.y)
      updateWell(well.id, { type: placingType.value })
      placingType.value = null
      renderMarkers()
    }
  })

  canvas.addEventListener('pointermove', (e) => {
    if (isPanning) {
      const dx = e.clientX - lastMouse.x
      const dy = e.clientY - lastMouse.y
      viewOffset.x += dx / zoomLevel
      viewOffset.y += dy / zoomLevel
      lastMouse = { x: e.clientX, y: e.clientY }
      syncTransform()
    }
  })

  canvas.addEventListener('pointerup', () => {
    isPanning = false
    canvas.style.cursor = ''
  })

  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault()
    contextWell.value = null
    deselectBg()
  })

  window.addEventListener('keydown', onKeydown)
  window.addEventListener('pointermove', onGlobalPointerMove)
  window.addEventListener('pointerup', onGlobalPointerUp)
  renderMarkers()
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('pointermove', onGlobalPointerMove)
  window.removeEventListener('pointerup', onGlobalPointerUp)
  if (app) { app.destroy(true, { children: true }); app = null }
})

watch([wells, selectedWellId], () => { renderMarkers(); renderHeightLayer() }, { deep: true })

watch(view, (v) => {
  if (v === 'plan' && app) setTimeout(() => app.renderer.resize(containerEl.value.clientWidth, containerEl.value.clientHeight), 50)
})
</script>

<style>
.plan-container { width: 100%; height: 100%; position: relative; overflow: hidden; }
.plan-container canvas { width: 100%; height: 100%; display: block; }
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
.ctx-menu {
  position: fixed; z-index: 2000;
  background: #fff; border-radius: 6px; box-shadow: 0 4px 12px rgba(0,0,0,0.25);
  overflow: hidden; font-size: 13px;
}
.ctx-item { padding: 8px 16px; cursor: pointer; white-space: nowrap; }
.ctx-item:hover { background: #eee; }
.ctx-delete { color: #c44; }
.ctx-delete:hover { background: #fee; }
</style>
