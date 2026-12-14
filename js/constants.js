// ============================================================================
// 2. ICONOGRAFÍA SVG MINIMALISTA
// ============================================================================
const ICONS = {
  brandMark: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 5v14M5 12h14"/><circle cx="12" cy="12" r="9" stroke-opacity="0.3"/></svg>',
  search: '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
  plus: '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 5v14M5 12h14"/></svg>',
  home: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V9.5z"/></svg>',
  history: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>',
  activity: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
  pill: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>',
  fileText: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
  barChart: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
  stethoscope: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/></svg>',
  user: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 5-6 8-6s6.5 2 8 6"/></svg>',
  pets: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z"/></svg>',
  calendar: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  settings: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  chevronDown: '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>',
  menu: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>',
  star: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  starFill: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  paperclip: '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>',
  printer: '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
  download: '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  upload: '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
  archive: '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/></svg>'
};

// ============================================================================
// 3. CATEGORÍAS, ESPECIES Y MÓDULOS CONFIGURABLES
// ============================================================================
const CATEGORIES = {
  s: { color: 'var(--c-s)' },
  v: { color: 'var(--c-v)' },
  t: { color: 'var(--c-t)' },
  d: { color: 'var(--c-d)' },
  m: { color: 'var(--c-m)' },
  c: { color: 'var(--c-c)' },
  p: { color: 'var(--c-p)' },
  e: { color: 'var(--c-e)' },
  q: { color: 'var(--c-q)' },
  a: { color: 'var(--c-a)' },
  w: { color: 'var(--c-w)' },
  b: { color: 'var(--c-b)' },
  h: { color: 'var(--c-h)' },
  o: { color: 'var(--c-o)' }
};

const SPECIES_PRESETS = {
  gato: { modules: { vomits: true, respiratory: true, digestive: true, meds: true, nutrition: true, weight: true, vaccines: true, activity: false, hygiene: true, habitat: false } },
  perro: { modules: { vomits: false, respiratory: false, digestive: true, meds: true, nutrition: true, weight: true, vaccines: true, activity: true, hygiene: true, habitat: false } },
  ave: { modules: { vomits: false, respiratory: true, digestive: true, meds: true, nutrition: true, weight: true, vaccines: false, activity: false, hygiene: false, habitat: true } },
  otro: { modules: { vomits: false, respiratory: false, digestive: true, meds: true, nutrition: true, weight: true, vaccines: true, activity: false, hygiene: false, habitat: true } }
};

const MODULE_META = {
  vomits: { labelEs: 'Vómitos y bolas de pelo', descEs: 'Seguimiento detallado de contenido, frecuencia e intervalos.', labelEn: 'Vomiting & hairballs', descEn: 'Detailed tracking of content, frequency, and intervals.' },
  respiratory: { labelEs: 'Seguimiento respiratorio (tos)', descEs: 'Episodios de tos, duración, contexto y desencadenantes.', labelEn: 'Respiratory tracking (cough)', descEn: 'Cough episodes, duration, context, and triggers.' },
  digestive: { labelEs: 'Seguimiento digestivo y deposiciones', descEs: 'Consistencia fecal, diarrea y frecuencia de arenero.', labelEn: 'Digestive & stool tracking', descEn: 'Fecal consistency, diarrhea, and litterbox frequency.' },
  meds: { labelEs: 'Medicamentos y tratamientos', descEs: 'Pautas activas, inhaladores y reacciones adversas.', labelEn: 'Medications & treatments', descEn: 'Active regimens, inhalers, and adverse reactions.' },
  nutrition: { labelEs: 'Alimentación y nutrición', descEs: 'Marcas de alimento, proteínas y tolerancia digestiva.', labelEn: 'Nutrition & diet', descEn: 'Food brands, proteins, and digestive tolerance.' },
  weight: { labelEs: 'Peso y mediciones físicas', descEs: 'Curva evolutiva de peso corporal y variaciones.', labelEn: 'Weight & body measurements', descEn: 'Body weight evolution curve and changes.' },
  vaccines: { labelEs: 'Vacunas y antiparasitarios', descEs: 'Calendario preventivo y próximas dosis.', labelEn: 'Vaccines & antiparasitics', descEn: 'Preventive schedule and upcoming doses.' },
  activity: { labelEs: 'Paseos y actividad física', descEs: 'Duración de paseos, ejercicio y nivel de energía.', labelEn: 'Walks & physical activity', descEn: 'Walk duration, exercise, and energy levels.' },
  hygiene: { labelEs: 'Higiene, pelaje, oídos y dental', descEs: 'Cuidado de pelaje, uñas, oídos y limpieza dental.', labelEn: 'Hygiene, coat, ears & dental', descEn: 'Coat grooming, nails, ears, and dental care.' },
  habitat: { labelEs: 'Hábitat y parámetros ambientales', descEs: 'Temperatura, humedad, sustrato y enriquecimiento.', labelEn: 'Habitat & environmental metrics', descEn: 'Temperature, humidity, substrate, and enrichment.' }
};
