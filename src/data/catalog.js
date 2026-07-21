// ponytail: реальные элементы из ВедомостиVolumes (К1, К2, К3)
// order: позиция в стеке (0=низ, чем выше тем выше в колодце)
// maxCount: макс. кол-во в одном колодце
// compatibleDiams: совместимые диаметры колодца
// socketDiam: диаметр посадочного места (для проверки стыковки)
// weight: масса единицы, кг
// gost: стандарт

export const ELEMENTS = [
  // ==================== Плиты днища ====================
  { id: 'pn10', name: 'Плита днища ПН10', type: 'base', order: 0, h: 0.12, diam: 1.0, socketDiam: 1.0, compatibleDiams: [1.0], material: 'beton', price: 4500, maxCount: 1, weight: 440, gost: 'ГОСТ 8020-2016' },
  { id: 'pn15', name: 'Плита днища ПН15', type: 'base', order: 0, h: 0.14, diam: 1.5, socketDiam: 1.5, compatibleDiams: [1.5], material: 'beton', price: 6800, maxCount: 1, weight: 950, gost: 'ГОСТ 8020-2016' },
  { id: 'pn20', name: 'Плита днища ПН20', type: 'base', order: 0, h: 0.16, diam: 2.0, socketDiam: 2.0, compatibleDiams: [2.0], material: 'beton', price: 9200, maxCount: 1, weight: 1480, gost: 'ГОСТ 8020-2016' },
  { id: 'kcd10a', name: 'Плита днища КЦД-10а (дождеприёмник)', type: 'base', order: 0, h: 0.12, diam: 1.0, socketDiam: 1.0, compatibleDiams: [1.0], material: 'beton', price: 3800, maxCount: 1, weight: 275, gost: 'ГОСТ 8020-2016' },

  // ==================== Стеновые кольца ====================
  // Ø1000
  { id: 'ks10-6', name: 'Стеновое кольцо КС10.6', type: 'shaft', order: 1, h: 0.6, diam: 1.0, socketDiam: 1.0, compatibleDiams: [1.0], material: 'beton', price: 4200, maxCount: 5, weight: 400, gost: 'ГОСТ 8020-2016' },
  { id: 'ks10-9', name: 'Стеновое кольцо КС10.9', type: 'shaft', order: 1, h: 0.9, diam: 1.0, socketDiam: 1.0, compatibleDiams: [1.0], material: 'beton', price: 5800, maxCount: 5, weight: 600, gost: 'ГОСТ 8020-2016' },
  { id: 'ks10-9b', name: 'Стеновое кольцо КС10.9б (дождеприёмник)', type: 'shaft', order: 1, h: 0.9, diam: 1.0, socketDiam: 1.0, compatibleDiams: [1.0], material: 'beton', price: 5800, maxCount: 5, weight: 600, gost: 'ГОСТ 8020-2016' },
  { id: 'kc10-3', name: 'Стеновое кольцо КЦ 10.3 (дождеприёмник)', type: 'shaft', order: 1, h: 0.3, diam: 1.0, socketDiam: 1.0, compatibleDiams: [1.0], material: 'beton', price: 2500, maxCount: 5, weight: 200, gost: 'ГОСТ 8020-2016' },

  // Ø1500
  { id: 'ks15-6', name: 'Стеновое кольцо КС15.6', type: 'shaft', order: 1, h: 0.6, diam: 1.5, socketDiam: 1.5, compatibleDiams: [1.5], material: 'beton', price: 6200, maxCount: 5, weight: 660, gost: 'ГОСТ 8020-2016' },
  { id: 'ks15-9', name: 'Стеновое кольцо КС15.9', type: 'shaft', order: 1, h: 0.9, diam: 1.5, socketDiam: 1.5, compatibleDiams: [1.5], material: 'beton', price: 8500, maxCount: 5, weight: 990, gost: 'ГОСТ 8020-2016' },

  // Ø2000
  { id: 'ks20-6', name: 'Стеновое кольцо КС20.6', type: 'shaft', order: 1, h: 0.6, diam: 2.0, socketDiam: 2.0, compatibleDiams: [2.0], material: 'beton', price: 9500, maxCount: 5, weight: 980, gost: 'ГОСТ 8020-2016' },
  { id: 'ks20-9', name: 'Стеновое кольцо КС20.9', type: 'shaft', order: 1, h: 0.9, diam: 2.0, socketDiam: 2.0, compatibleDiams: [2.0], material: 'beton', price: 13000, maxCount: 5, weight: 1480, gost: 'ГОСТ 8020-2016' },

  // ==================== Доборные кольца ====================
  { id: 'k7-1', name: 'Кольцо доборное К7-1 (h=100мм)', type: 'riser', order: 2, h: 0.10, diam: 1.0, socketDiam: 1.0, compatibleDiams: [1.0, 1.5], material: 'beton', price: 1200, maxCount: 10, weight: 45, gost: 'ГОСТ 8020-2016' },
  { id: 'k7-1-5', name: 'Кольцо доборное К7-1.5 (h=150мм)', type: 'riser', order: 2, h: 0.15, diam: 1.0, socketDiam: 1.0, compatibleDiams: [1.0, 1.5], material: 'beton', price: 1500, maxCount: 10, weight: 60, gost: 'ГОСТ 8020-2016' },
  { id: 'k7-3', name: 'Кольцо доборное К7-3 (h=300мм)', type: 'riser', order: 2, h: 0.30, diam: 1.0, socketDiam: 1.0, compatibleDiams: [1.0, 1.5, 2.0], material: 'beton', price: 2800, maxCount: 10, weight: 130, gost: 'ГОСТ 8020-2016' },
  { id: 'k7-3s', name: 'Кольцо доборное КС7.3-С (h=300мм)', type: 'riser', order: 2, h: 0.30, diam: 1.0, socketDiam: 1.0, compatibleDiams: [1.0, 2.0], material: 'beton', price: 2800, maxCount: 10, weight: 130, gost: 'ГОСТ 8020-2016' },
  { id: 'k7-6', name: 'Кольцо доборное К7-6 (h=600мм)', type: 'riser', order: 2, h: 0.60, diam: 2.0, socketDiam: 2.0, compatibleDiams: [2.0], material: 'beton', price: 4500, maxCount: 6, weight: 250, gost: 'ГОСТ 8020-2016' },

  // ==================== Опорные кольца ====================
  { id: 'ko-6', name: 'Опорное кольцо КО-6', type: 'neck', order: 3, h: 0.08, diam: 0.7, socketDiam: 0.7, compatibleDiams: [1.0, 1.5, 2.0], material: 'beton', price: 1800, maxCount: 1, weight: 50, gost: 'ГОСТ 8020-2016' },

  // ==================== Плиты перекрытия ====================
  { id: 'pp10-1', name: 'Плита перекрытия ПП10-1', type: 'frame', order: 4, h: 0.15, diam: 1.0, socketDiam: 0.7, compatibleDiams: [1.0], material: 'beton', price: 4800, maxCount: 1, weight: 250, gost: 'ГОСТ 8020-2016' },
  { id: 'pp10-2', name: 'Плита перекрытия ПП10-2', type: 'frame', order: 4, h: 0.15, diam: 1.0, socketDiam: 0.7, compatibleDiams: [1.0], material: 'beton', price: 4800, maxCount: 1, weight: 250, gost: 'ГОСТ 8020-2016' },
  { id: 'pp15-1', name: 'Плита перекрытия 1ПП15-1', type: 'frame', order: 4, h: 0.18, diam: 1.5, socketDiam: 0.7, compatibleDiams: [1.5], material: 'beton', price: 6200, maxCount: 1, weight: 680, gost: 'ГОСТ 8020-2016' },
  { id: 'pp15-2', name: 'Плита перекрытия 1ПП15-2', type: 'frame', order: 4, h: 0.18, diam: 1.5, socketDiam: 0.7, compatibleDiams: [1.5], material: 'beton', price: 6200, maxCount: 1, weight: 680, gost: 'ГОСТ 8020-2016' },
  { id: 'pp20-1', name: 'Плита перекрытия 1ПП20-1', type: 'frame', order: 4, h: 0.20, diam: 2.0, socketDiam: 0.7, compatibleDiams: [2.0], material: 'beton', price: 12000, maxCount: 1, weight: 1380, gost: 'ГОСТ 8020-2016' },
  { id: 'pd6', name: 'Плита дорожная ПД-6 (проезжая часть)', type: 'frame', order: 4, h: 0.22, diam: 1.0, socketDiam: 0.7, compatibleDiams: [1.0], material: 'beton', price: 18000, maxCount: 1, weight: 2120, gost: 'ГОСТ 8020-2016' },
  { id: 'kcp3-10', name: 'Плита перекрытия КЦП 3-10 (дождеприёмник)', type: 'frame', order: 4, h: 0.12, diam: 1.0, socketDiam: 0.7, compatibleDiams: [1.0], material: 'beton', price: 3500, maxCount: 1, weight: 225, gost: 'ТП 902-09-46.88' },

  // ==================== Люки ====================
  { id: 'lyuk-t-250', name: 'Люк Т (С250) К.1-60', type: 'cover', order: 5, h: 0.05, diam: 0.7, socketDiam: 0.7, compatibleDiams: [1.0, 1.5, 2.0], material: 'chugun', price: 8500, maxCount: 1, weight: 105, gost: 'ГОСТ 3634-2019' },
  { id: 'lyuk-t-250-v1', name: 'Люк Т (С250) В.1-60', type: 'cover', order: 5, h: 0.05, diam: 0.7, socketDiam: 0.7, compatibleDiams: [1.0, 1.5], material: 'chugun', price: 8500, maxCount: 1, weight: 105, gost: 'ГОСТ 3634-2019' },
  { id: 'lyuk-l-15', name: 'Люк Л (А15) К.1-60', type: 'cover', order: 5, h: 0.04, diam: 0.7, socketDiam: 0.7, compatibleDiams: [1.0, 1.5, 2.0], material: 'plastic', price: 2200, maxCount: 1, weight: 45, gost: 'ГОСТ 3634-2019' },
  { id: 'lyuk-l-15-v1', name: 'Люк Л (А15) В.1-60', type: 'cover', order: 5, h: 0.04, diam: 0.7, socketDiam: 0.7, compatibleDiams: [1.0, 1.5], material: 'plastic', price: 2200, maxCount: 1, weight: 45, gost: 'ГОСТ 3634-2019' },
  { id: 'dozhd-priemnik-db', name: 'Дождеприёмник ДБ', type: 'cover', order: 5, h: 0.25, diam: 0.4, socketDiam: 0.4, compatibleDiams: [1.0], material: 'beton', price: 3200, maxCount: 1, weight: 90, gost: 'ГОСТ 3634-2019' },

  // ==================== Стремянки ====================
  { id: 'strem-s1-00', name: 'Стремянка С1-00', type: 'ladder', order: 6, h: 0.0, diam: 0.0, socketDiam: 0.0, compatibleDiams: [1.0, 1.5, 2.0], material: 'metal', price: 800, maxCount: 1, weight: 6.6, gost: 'ТПР 902-09-22.84-КЖИ' },
  { id: 'strem-s1-01', name: 'Стремянка С1-01', type: 'ladder', order: 6, h: 0.0, diam: 0.0, socketDiam: 0.0, compatibleDiams: [1.0, 1.5, 2.0], material: 'metal', price: 900, maxCount: 1, weight: 9.7, gost: 'ТПР 902-09-22.84-КЖИ' },
  { id: 'strem-s1-02', name: 'Стремянка С1-02', type: 'ladder', order: 6, h: 0.0, diam: 0.0, socketDiam: 0.0, compatibleDiams: [1.0, 1.5, 2.0], material: 'metal', price: 1000, maxCount: 1, weight: 12.9, gost: 'ТПР 902-09-22.84-КЖИ' },
  { id: 'strem-s1-03', name: 'Стремянка С1-03', type: 'ladder', order: 6, h: 0.0, diam: 0.0, socketDiam: 0.0, compatibleDiams: [1.0, 1.5, 2.0], material: 'metal', price: 1100, maxCount: 1, weight: 16.2, gost: 'ТПР 902-09-22.84-КЖИ' },
  { id: 'strem-s1-04', name: 'Стремянка С1-04', type: 'ladder', order: 6, h: 0.0, diam: 0.0, socketDiam: 0.0, compatibleDiams: [1.0, 1.5, 2.0], material: 'metal', price: 1200, maxCount: 1, weight: 19.5, gost: 'ТПР 902-09-22.84-КЖИ' },
  { id: 'strem-s1-05', name: 'Стремянка С1-05', type: 'ladder', order: 6, h: 0.0, diam: 0.0, socketDiam: 0.0, compatibleDiams: [1.0, 1.5, 2.0], material: 'metal', price: 1300, maxCount: 1, weight: 22.7, gost: 'ТПР 902-09-22.84-КЖИ' },
  { id: 'strem-s1-06', name: 'Стремянка С1-06', type: 'ladder', order: 6, h: 0.0, diam: 0.0, socketDiam: 0.0, compatibleDiams: [1.0, 1.5, 2.0], material: 'metal', price: 1400, maxCount: 1, weight: 25.9, gost: 'ТПР 902-09-22.84-КЖИ' },
  { id: 'strem-s1-07', name: 'Стремянка С1-07', type: 'ladder', order: 6, h: 0.0, diam: 0.0, socketDiam: 0.0, compatibleDiams: [1.0, 1.5, 2.0], material: 'metal', price: 1500, maxCount: 1, weight: 29.2, gost: 'ТПР 902-09-22.84-КЖИ' },
  { id: 'strem-s1-08', name: 'Стремянка С1-08', type: 'ladder', order: 6, h: 0.0, diam: 0.0, socketDiam: 0.0, compatibleDiams: [1.0, 1.5, 2.0], material: 'metal', price: 1600, maxCount: 1, weight: 32.4, gost: 'ТПР 902-09-22.84-КЖИ' },

  // ==================== Скобы ====================
  { id: 'skoba-gs1', name: 'Скобы ГС-1 (Ø20 А-I)', type: 'accessory', order: 7, h: 0.0, diam: 0.0, socketDiam: 0.0, compatibleDiams: [1.0, 1.5, 2.0], material: 'metal', price: 150, maxCount: 30, weight: 0, gost: '' },
  { id: 'skoba-gs2', name: 'Скобы ГС-2 (Ø20 А-I)', type: 'accessory', order: 7, h: 0.0, diam: 0.0, socketDiam: 0.0, compatibleDiams: [1.0, 1.5, 2.0], material: 'metal', price: 150, maxCount: 30, weight: 0, gost: '' },
  { id: 'skoba-gs3', name: 'Скобы ГС-3 (Ø22 А-I)', type: 'accessory', order: 7, h: 0.0, diam: 0.0, socketDiam: 0.0, compatibleDiams: [1.5, 2.0], material: 'metal', price: 180, maxCount: 30, weight: 0, gost: '' },
  { id: 'skoba-gs4', name: 'Скобы ГС-4 (Ø22 А-I)', type: 'accessory', order: 7, h: 0.0, diam: 0.0, socketDiam: 0.0, compatibleDiams: [2.0], material: 'metal', price: 180, maxCount: 30, weight: 0, gost: '' },
]

// Порядок типов элементов при сборке (снизу вверх)
export const ASSEMBLY_ORDER = ['base', 'shaft', 'riser', 'neck', 'frame', 'ladder', 'accessory', 'cover']

// Совместимость: какой тип элемента может лежать поверх какого
export const COMPATIBILITY = {
  base:    { above: ['shaft', 'riser', 'frame'], below: [] },
  shaft:   { above: ['shaft', 'riser', 'neck', 'frame'], below: ['base'] },
  riser:   { above: ['riser', 'neck', 'frame'], below: ['base', 'shaft', 'riser'] },
  neck:    { above: ['frame', 'cover'], below: ['shaft', 'riser'] },
  frame:   { above: ['cover'], below: ['shaft', 'riser', 'neck'] },
  ladder:  { above: ['accessory', 'cover'], below: ['neck', 'shaft', 'riser'] },
  accessory: { above: ['cover', 'accessory'], below: ['neck', 'shaft', 'riser', 'ladder'] },
  cover:   { above: [], below: ['neck', 'frame', 'ladder', 'accessory'] },
}

// Типы колодцев определяют какие типы элементов допустимы
export const WELL_TYPE_RULES = {
  kanal:  { allowedTypes: ['base', 'shaft', 'riser', 'neck', 'frame', 'ladder', 'accessory', 'cover'] },
  vodo:   { allowedTypes: ['base', 'shaft', 'riser', 'neck', 'frame', 'ladder', 'accessory', 'cover'] },
  drenazh:{ allowedTypes: ['base', 'shaft', 'riser', 'neck', 'frame', 'ladder', 'accessory', 'cover'] },
  kabel:  { allowedTypes: ['base', 'shaft', 'riser', 'neck', 'frame', 'ladder', 'accessory', 'cover'] },
}

export const SURFACE_TYPES = [
  { id: 'road', name: 'Проезжая часть', color: '#555' },
  { id: 'sidewalk', name: 'Тротуар', color: '#999' },
  { id: 'lawn', name: 'Газон', color: '#4a7' },
  { id: 'parking', name: 'Парковка', color: '#886' },
  { id: 'water', name: 'Водоём', color: '#48f' },
]

export const WELL_TYPES = [
  { id: 'kanal', name: 'Канализационный', color: '#d44', icon: '🚰', key: '1' },
  { id: 'vodo', name: 'Водопроводный', color: '#48f', icon: '💧', key: '2' },
  { id: 'drenazh', name: 'Дренажный', color: '#4a7', icon: '🌊', key: '3' },
  { id: 'kabel', name: 'Кабельный', color: '#da4', icon: '⚡', key: '4' },
]
