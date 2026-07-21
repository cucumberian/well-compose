import { ref, computed } from 'vue'
import { useCatalog } from './useCatalog.js'
import { ASSEMBLY_ORDER, COMPATIBILITY } from '../data/catalog.js'

let nextId = 1

export function useWells() {
  const { elements } = useCatalog()
  const wells = ref([])
  const selectedWellId = ref(null)

  const selectedWell = computed(() =>
    wells.value.find(w => w.id === selectedWellId.value) || null
  )

  function addWell(x, y) {
    const well = {
      id: nextId++,
      x, y,
      height: 0,
      depth: 0,
      type: 'kanal',
      surface: 'road',
      assembly: [],
      diam: 1.0,
    }
    wells.value.push(well)
    selectedWellId.value = well.id
    return well
  }

  function removeWell(id) {
    wells.value = wells.value.filter(w => w.id !== id)
    if (selectedWellId.value === id) selectedWellId.value = null
  }

  function updateWell(id, patch) {
    const well = wells.value.find(w => w.id === id)
    if (well) Object.assign(well, patch)
  }

  // Валидация сборки: проверяет порядок и совместимость
  function validateAssembly(assembly) {
    const errors = []
    if (!assembly.length) {
      errors.push('Сборка пуста')
      return { valid: false, errors }
    }

    for (let i = 0; i < assembly.length; i++) {
      const el = assembly[i]
      const elOrder = ASSEMBLY_ORDER.indexOf(el.type)

      // Проверка: элемент не пропускает позицию в стеке
      if (i > 0) {
        const prevOrder = ASSEMBLY_ORDER.indexOf(assembly[i - 1].type)
        if (elOrder < prevOrder) {
          errors.push(`${el.name} должен быть ниже ${assembly[i - 1].name}`)
        }
      }

      // Проверка совместимости с элементом ниже
      if (i > 0) {
        const below = assembly[i - 1]
        const compat = COMPATIBILITY[below.type]
        if (compat && !compat.above.includes(el.type)) {
          errors.push(`${below.name} несовместим с ${el.name} (нельзя класть сверху)`)
        }
      }

      // Проверка совместимости с элементом выше
      if (i < assembly.length - 1) {
        const above = assembly[i + 1]
        const compat = COMPATIBILITY[el.type]
        if (compat && !compat.above.includes(above.type)) {
          errors.push(`${el.name} несовместим с ${above.name} (нельзя положить под него)`)
        }
      }

      // Проверка: совместимость по диаметру колодца
      if (el.compatibleDiams && el.compatibleDiams.length > 0) {
        // Проверяется при вызове с well.diam
      }
    }

    return { valid: errors.length === 0, errors }
  }

  // Валидация сборки для конкретного колодца (с учётом диаметра)
  function validateWellAssembly(well) {
    const result = validateAssembly(well.assembly)
    // Доп. проверка: совместимость диаметра
    for (const el of well.assembly) {
      if (el.compatibleDiams && el.compatibleDiams.length > 0 && el.compatibleDiams[0] !== 0) {
        if (!el.compatibleDiams.includes(well.diam)) {
          result.errors.push(`${el.name} не подходит для колодца Ø${well.diam}м`)
          result.valid = false
        }
      }
    }
    return result
  }

  // Автосборка: фиксированные элементы + кольца от большего к меньшему
  function autoAssemble(wellId) {
    const well = wells.value.find(w => w.id === wellId)
    if (!well) return

    // ponytail: не собираем при нулевой глубине
    if (!well.depth && !well.height) {
      well.assembly = []
      return
    }

    const diam = well.diam
    const targetDepth = (well.depth || 0) + (well.height || 0)

    const base = elements.value.find(e => e.type === 'base' && e.compatibleDiams.includes(diam))
    const neck = elements.value.find(e => e.type === 'neck' && e.compatibleDiams.includes(diam))
    const frame = elements.value.find(e => e.type === 'frame' && e.compatibleDiams.includes(diam))
    const cover = elements.value.find(e => e.type === 'cover' && e.compatibleDiams.includes(diam))

    const fixedH = (base?.h || 0) + (neck?.h || 0) + (frame?.h || 0) + (cover?.h || 0)
    const fillH = targetDepth - fixedH

    // ponytail: если фиксированные элементы не влезают — не собираем
    if (fillH < 0) {
      well.assembly = []
      return
    }

    const assembly = []
    if (base) assembly.push({ ...base })

    // Кольца (ствол + добор) от большего к меньшему, greedy fill
    const rings = elements.value
      .filter(e => (e.type === 'shaft' || e.type === 'riser') && e.compatibleDiams.includes(diam))
      .sort((a, b) => b.h - a.h)

    let filled = 0
    while (filled < fillH && rings.length) {
      const ring = rings.find(r => filled + r.h <= fillH) || rings[rings.length - 1]
      if (!ring) break
      assembly.push({ ...ring })
      filled += ring.h
    }

    if (neck) assembly.push({ ...neck })
    if (frame) assembly.push({ ...frame })
    if (cover) assembly.push({ ...cover })

    well.assembly = assembly
  }

  // Автосборка всех колодцев
  function assembleAll() {
    wells.value.forEach(w => autoAssemble(w.id))
  }

  function selectWell(id) {
    selectedWellId.value = id
  }

  return {
    wells, selectedWell, selectedWellId,
    addWell, removeWell, updateWell,
    autoAssemble, assembleAll,
    validateAssembly, validateWellAssembly,
    selectWell
  }
}
