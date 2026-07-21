import { ref } from 'vue'
import { ELEMENTS, SURFACE_TYPES, WELL_TYPES } from '../data/catalog.js'

export function useCatalog() {
  const elements = ref(ELEMENTS)
  const surfaceTypes = ref(SURFACE_TYPES)
  const wellTypes = ref(WELL_TYPES)

  function getElementsOfType(type) {
    return elements.value.filter(e => e.type === type)
  }

  function getElementsForDiam(diam) {
    return elements.value.filter(e => e.diam <= diam + 0.1)
  }

  return { elements, surfaceTypes, wellTypes, getElementsOfType, getElementsForDiam }
}
