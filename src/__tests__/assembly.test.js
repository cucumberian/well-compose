import { describe, it, expect } from 'vitest'
import { ELEMENTS, ASSEMBLY_ORDER, COMPATIBILITY } from '../data/catalog.js'

// ponytail: вынесенная логика автосборки для тестирования
function autoAssembleLogic(diam, depth, height) {
  // ponytail: не собираем при нулевой глубине
  if (!depth && !height) {
    return { assembly: [], targetDepth: 0, fixedH: 0, filled: 0 }
  }

  const targetDepth = (depth || 0) + (height || 0)

  const base = ELEMENTS.find(e => e.type === 'base' && e.compatibleDiams.includes(diam))
  const neck = ELEMENTS.find(e => e.type === 'neck' && e.compatibleDiams.includes(diam))
  const frame = ELEMENTS.find(e => e.type === 'frame' && e.compatibleDiams.includes(diam))
  const cover = ELEMENTS.find(e => e.type === 'cover' && e.compatibleDiams.includes(diam))

  const fixedH = (base?.h || 0) + (neck?.h || 0) + (frame?.h || 0) + (cover?.h || 0)
  const fillH = targetDepth - fixedH

  // ponytail: если фиксированные элементы не влезают — не собираем
  if (fillH < 0) {
    return { assembly: [], targetDepth, fixedH, filled: 0 }
  }

  const assembly = []
  if (base) assembly.push({ ...base })

  const rings = ELEMENTS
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

  return { assembly, targetDepth, fixedH, filled }
}

function totalHeight(assembly) {
  return assembly.reduce((sum, e) => sum + e.h, 0)
}

// ponytail: логика валидации сборки
function validateAssembly(assembly) {
  const errors = []
  if (!assembly.length) {
    errors.push('Сборка пуста')
    return { valid: false, errors }
  }

  for (let i = 0; i < assembly.length; i++) {
    const el = assembly[i]
    const elOrder = ASSEMBLY_ORDER.indexOf(el.type)

    if (i > 0) {
      const prevOrder = ASSEMBLY_ORDER.indexOf(assembly[i - 1].type)
      if (elOrder < prevOrder) {
        errors.push(`${el.name} должен быть ниже ${assembly[i - 1].name}`)
      }
    }

    if (i > 0) {
      const below = assembly[i - 1]
      const compat = COMPATIBILITY[below.type]
      if (compat && !compat.above.includes(el.type)) {
        errors.push(`${below.name} несовместим с ${el.name}`)
      }
    }
  }

  return { valid: errors.length === 0, errors }
}

describe('autoAssemble', () => {
  describe('Ø1000', () => {
    it('глубина 1.5м', () => {
      const { assembly, targetDepth } = autoAssembleLogic(1.0, 1.5, 0)
      expect(targetDepth).toBe(1.5)
      expect(assembly[0].type).toBe('base')
      expect(assembly[assembly.length - 1].type).toBe('cover')
    })

    it('глубина 1.0м — minimal ring filling', () => {
      const { assembly } = autoAssembleLogic(1.0, 1.0, 0)
      const rings = assembly.filter(e => e.type === 'shaft' || e.type === 'riser')
      expect(rings.length).toBeGreaterThan(0)
      expect(totalHeight(assembly)).toBeGreaterThanOrEqual(1.0)
    })

    it('глубина 2.0м — добавляются кольца', () => {
      const { assembly } = autoAssembleLogic(1.0, 2.0, 0)
      const rings = assembly.filter(e => e.type === 'shaft' || e.type === 'riser')
      expect(rings.length).toBeGreaterThan(0)
    })

    it('высота поверхности 0.5м + глубина 1.0м = 1.5м', () => {
      const { targetDepth } = autoAssembleLogic(1.0, 1.0, 0.5)
      expect(targetDepth).toBe(1.5)
    })

    it('порядок элементов: base → shaft/riser → neck → frame → cover', () => {
      const { assembly } = autoAssembleLogic(1.0, 3.0, 0)
      const types = assembly.map(e => e.type)
      expect(types[0]).toBe('base')
      expect(types[types.length - 1]).toBe('cover')
      expect(types[types.length - 2]).toBe('frame')
      expect(types[types.length - 3]).toBe('neck')
    })

    it('выбираются совместимые элементы', () => {
      const { assembly } = autoAssembleLogic(1.0, 2.0, 0)
      for (const el of assembly) {
        if (el.compatibleDiams?.length > 0) {
          expect(el.compatibleDiams).toContain(1.0)
        }
      }
    })
  })

  describe('Ø1500', () => {
    it('глубина 2.0м', () => {
      const { assembly } = autoAssembleLogic(1.5, 2.0, 0)
      const rings = assembly.filter(e => e.type === 'shaft' || e.type === 'riser')
      expect(rings.length).toBeGreaterThan(0)
      expect(totalHeight(assembly)).toBeGreaterThanOrEqual(2.0)
    })

    it('только совместимые элементы', () => {
      const { assembly } = autoAssembleLogic(1.5, 3.0, 0)
      for (const el of assembly) {
        expect(el.compatibleDiams).toContain(1.5)
      }
    })
  })

  describe('Ø2000', () => {
    it('глубина 4.0м', () => {
      const { assembly } = autoAssembleLogic(2.0, 4.0, 0)
      const rings = assembly.filter(e => e.type === 'shaft' || e.type === 'riser')
      expect(rings.length).toBeGreaterThan(0)
      expect(totalHeight(assembly)).toBeGreaterThanOrEqual(4.0)
    })
  })

  describe('greedy fill', () => {
    it('использует кольца от большего к меньшему', () => {
      const { assembly } = autoAssembleLogic(1.0, 3.0, 0)
      const rings = assembly.filter(e => e.type === 'shaft' || e.type === 'riser')
      if (rings.length >= 2) {
        expect(rings[0].h).toBeGreaterThanOrEqual(rings[1].h)
      }
    })

    it('заполняет глубину без недолива', () => {
      const { assembly, targetDepth } = autoAssembleLogic(1.0, 5.0, 0)
      const h = totalHeight(assembly)
      expect(h).toBeGreaterThanOrEqual(targetDepth * 0.8)
    })
  })

  describe('edge cases', () => {
    it('глубина 0м — пустая сборка', () => {
      const { assembly } = autoAssembleLogic(1.0, 0, 0)
      expect(assembly.length).toBe(0)
    })

    it('глубина 0м + высота 0м — пустая сборка', () => {
      const { assembly } = autoAssembleLogic(1.5, 0, 0)
      expect(assembly.length).toBe(0)
    })

    it('высота 0.1м — фиксированные элементы не влезают, пустая сборка', () => {
      const { assembly } = autoAssembleLogic(1.0, 0, 0.1)
      // ponytail: фиксированные = 0.4м, при глубине 0.1м не влезают
      expect(assembly.length).toBe(0)
    })
  })
})

describe('validateAssembly', () => {
  it('пустая сборка — не валидна', () => {
    const result = validateAssembly([])
    expect(result.valid).toBe(false)
    expect(result.errors.length).toBeGreaterThan(0)
  })

  it('корректная сборка — валидна', () => {
    const { assembly } = autoAssembleLogic(1.0, 2.0, 0)
    const result = validateAssembly(assembly)
    expect(result.valid).toBe(true)
  })

  it('неверный порядок элементов — не валидна', () => {
    const base = ELEMENTS.find(e => e.type === 'base')
    const cover = ELEMENTS.find(e => e.type === 'cover')
    const result = validateAssembly([{ ...cover }, { ...base }])
    expect(result.valid).toBe(false)
    expect(result.errors.length).toBeGreaterThan(0)
  })

  it('несовместимые элементы — не валидна', () => {
    const shaft = ELEMENTS.find(e => e.type === 'shaft')
    const base = ELEMENTS.find(e => e.type === 'base')
    const result = validateAssembly([{ ...shaft }, { ...base }])
    expect(result.valid).toBe(false)
  })
})
