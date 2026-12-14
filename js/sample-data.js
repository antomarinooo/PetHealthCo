// ============================================================================
// 5. DATOS DE PRUEBA EN INGLÉS CON ARCHIVOS CLÍNICOS REALES
// ============================================================================
function buildEnglishSampleDataset() {
  const demoCatId = 'pet_demo_oliver';
  const demoDogId = 'pet_demo_milo';
  const today = todayISO();
  const dAgo = n => numToISO(dateNum(today) - n);
  const dAhead = n => numToISO(dateNum(today) + n);

  const makeSvgBlob = (svgContent) => new Blob([svgContent.trim()], { type: 'image/svg+xml;charset=utf-8' });

  const labReportSvg = makeSvgBlob(`
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="820" viewBox="0 0 800 820">
      <rect width="800" height="820" fill="#ffffff"/>
      <rect x="36" y="36" width="728" height="748" rx="8" fill="#ffffff" stroke="#e4e4e7" stroke-width="2"/>
      <rect x="36" y="36" width="728" height="84" rx="8" fill="#f4f4f5"/>
      <text x="68" y="74" font-family="Inter, Arial, sans-serif" font-size="20" font-weight="700" fill="#18181b">OAKRIDGE VETERINARY DIAGNOSTICS</text>
      <text x="68" y="98" font-family="Inter, Arial, sans-serif" font-size="12" fill="#71717a">Hematology &amp; Serum Chemistry Reference Panel · Accession #OVD-84920</text>
      <text x="68" y="152" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="600" fill="#18181b">Patient: Milo (Canine · Golden Retriever · 5y)</text>
      <text x="68" y="172" font-family="Inter, Arial, sans-serif" font-size="12" fill="#52525b">Attending DVM: Dr. Marcus Vance · Sample Type: Whole Blood / Serum</text>
      <line x1="68" y1="192" x2="732" y2="192" stroke="#e4e4e7" stroke-width="1.5"/>
      <text x="68" y="220" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#52525b">ANALYTE</text>
      <text x="360" y="220" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#52525b">RESULT</text>
      <text x="480" y="220" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#52525b">REF. INTERVAL</text>
      <text x="645" y="220" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#52525b">STATUS</text>
      <line x1="68" y1="232" x2="732" y2="232" stroke="#e4e4e7"/>
      <g font-family="Inter, Arial, sans-serif" font-size="13" fill="#18181b">
        <text x="68" y="264">RBC (Red Blood Cells)</text><text x="360" y="264" font-weight="600">7.12 M/uL</text><text x="480" y="264" fill="#71717a">5.50 - 8.50</text><text x="645" y="264" fill="#059669" font-weight="600">NORMAL</text>
        <text x="68" y="300">HCT (Hematocrit)</text><text x="360" y="300" font-weight="600">46.4 %</text><text x="480" y="300" fill="#71717a">37.0 - 55.0</text><text x="645" y="300" fill="#059669" font-weight="600">NORMAL</text>
        <text x="68" y="336">WBC (White Blood Cells)</text><text x="360" y="336" font-weight="600">9.40 K/uL</text><text x="480" y="336" fill="#71717a">5.50 - 16.90</text><text x="645" y="336" fill="#059669" font-weight="600">NORMAL</text>
        <text x="68" y="372">PLT (Platelets)</text><text x="360" y="372" font-weight="600">284 K/uL</text><text x="480" y="372" fill="#71717a">175 - 500</text><text x="645" y="372" fill="#059669" font-weight="600">NORMAL</text>
        <text x="68" y="408">ALT (Alanine Aminotransferase)</text><text x="360" y="408" font-weight="600">44 U/L</text><text x="480" y="408" fill="#71717a">10 - 125</text><text x="645" y="408" fill="#059669" font-weight="600">NORMAL</text>
        <text x="68" y="444">ALP (Alkaline Phosphatase)</text><text x="360" y="444" font-weight="600">68 U/L</text><text x="480" y="444" fill="#71717a">23 - 212</text><text x="645" y="444" fill="#059669" font-weight="600">NORMAL</text>
        <text x="68" y="480">BUN (Blood Urea Nitrogen)</text><text x="360" y="480" font-weight="600">17 mg/dL</text><text x="480" y="480" fill="#71717a">7 - 27</text><text x="645" y="480" fill="#059669" font-weight="600">NORMAL</text>
        <text x="68" y="516">Creatinine</text><text x="360" y="516" font-weight="600">1.1 mg/dL</text><text x="480" y="516" fill="#71717a">0.5 - 1.8</text><text x="645" y="516" fill="#059669" font-weight="600">NORMAL</text>
        <text x="68" y="552">SDMA</text><text x="360" y="552" font-weight="600">10 ug/dL</text><text x="480" y="552" fill="#71717a">0 - 14</text><text x="645" y="552" fill="#059669" font-weight="600">NORMAL</text>
        <text x="68" y="588">Glucose</text><text x="360" y="588" font-weight="600">96 mg/dL</text><text x="480" y="588" fill="#71717a">74 - 143</text><text x="645" y="588" fill="#059669" font-weight="600">NORMAL</text>
      </g>
      <rect x="68" y="630" width="664" height="90" rx="6" fill="#f9fafb" stroke="#e4e4e7"/>
      <text x="86" y="658" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#18181b">CLINICAL INTERPRETATION</text>
      <text x="86" y="680" font-family="Inter, Arial, sans-serif" font-size="12" fill="#52525b">Complete blood count and organ chemistry parameters are unremarkable. Renal and hepatic</text>
      <text x="86" y="698" font-family="Inter, Arial, sans-serif" font-size="12" fill="#52525b">markers remain stable compared to prior baseline. Cleared for routine preventive care.</text>
    </svg>
  `);

  const ultrasoundSvg = makeSvgBlob(`
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="540" viewBox="0 0 800 540">
      <rect width="800" height="540" fill="#09090b"/>
      <path d="M 400 70 L 140 455 Q 400 510 660 455 Z" fill="#18181b" stroke="#3f3f46" stroke-width="2"/>
      <ellipse cx="400" cy="285" rx="115" ry="62" fill="#27272a" stroke="#71717a" stroke-width="1.5" stroke-dasharray="5 4"/>
      <ellipse cx="385" cy="285" rx="68" ry="34" fill="#3f3f46"/>
      <line x1="330" y1="285" x2="470" y2="285" stroke="#60a5fa" stroke-width="1.5"/>
      <line x1="400" y1="245" x2="400" y2="325" stroke="#60a5fa" stroke-width="1.5"/>
      <text x="28" y="38" font-family="monospace" font-size="13" fill="#e4e4e7">NORTHSIDE FELINE IMAGING · ULTRASOUND</text>
      <text x="28" y="58" font-family="monospace" font-size="12" fill="#a1a1aa">PATIENT: OLIVER (FELINE) · PROBE: 12MHz LINEAR</text>
      <text x="540" y="38" font-family="monospace" font-size="12" fill="#60a5fa">GASTRIC WALL: 2.3 mm</text>
      <text x="540" y="58" font-family="monospace" font-size="12" fill="#a1a1aa">MOTILITY: NORMAL</text>
      <text x="28" y="514" font-family="monospace" font-size="11" fill="#71717a">No focal masses or obstructive trichobezoar identified. Normal layered wall architecture.</text>
    </svg>
  `);

  const urinalysisSvg = makeSvgBlob(`
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="420" viewBox="0 0 800 420">
      <rect width="800" height="420" fill="#ffffff"/>
      <rect x="36" y="36" width="728" height="348" rx="8" fill="#ffffff" stroke="#e4e4e7" stroke-width="2"/>
      <text x="64" y="80" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="700" fill="#18181b">FELINE URINALYSIS &amp; SEDIMENT SUMMARY</text>
      <text x="64" y="102" font-family="Inter, Arial, sans-serif" font-size="12" fill="#71717a">Patient: Oliver · Collection: Cystocentesis · Northside Feline Clinic</text>
      <line x1="64" y1="120" x2="736" y2="120" stroke="#e4e4e7"/>
      <g font-family="Inter, Arial, sans-serif" font-size="13" fill="#18181b">
        <text x="64" y="160">Color / Appearance</text><text x="380" y="160" font-weight="600">Pale Yellow / Clear</text>
        <text x="64" y="196">Specific Gravity (USG)</text><text x="380" y="196" font-weight="600">1.044 (Adequate concentration)</text>
        <text x="64" y="232">pH</text><text x="380" y="232" font-weight="600">6.5</text>
        <text x="64" y="268">Protein / Glucose / Ketones</text><text x="380" y="268" font-weight="600">Negative</text>
        <text x="64" y="304">Crystals / Casts</text><text x="380" y="304" font-weight="600">None observed</text>
      </g>
    </svg>
  `);

  const attachments = [
    { id: 'att_demo_ultrasound', petId: demoCatId, recordId: 'rec_demo_7', name: 'oliver-abdominal-ultrasound.svg', type: 'image/svg+xml', size: 1420, category: 'e', date: dAgo(54), blob: ultrasoundSvg, createdAt: new Date().toISOString() },
    { id: 'att_demo_urinalysis', petId: demoCatId, recordId: 'rec_demo_10', name: 'oliver-urinalysis-panel.svg', type: 'image/svg+xml', size: 1180, category: 'e', date: dAgo(125), blob: urinalysisSvg, createdAt: new Date().toISOString() },
    { id: 'att_demo_lab_milo', petId: demoDogId, recordId: 'rec_demo_13', name: 'milo-cbc-biochemistry-report.svg', type: 'image/svg+xml', size: 2890, category: 'e', date: dAgo(32), blob: labReportSvg, createdAt: new Date().toISOString() }
  ];

  const pets = [
    {
      id: demoCatId,
      name: 'Oliver',
      species: 'gato',
      speciesCustom: '',
      breed: 'British Shorthair',
      sex: 'Macho',
      birthDate: '2022-05-14',
      adoptionDate: '2022-08-20',
      color: 'Blue / Grey solid',
      neutered: 'Neutered',
      microchip: '985112004928174',
      vetDoctor: 'Dr. Sarah Jenkins',
      vetClinic: 'Northside Feline & Small Animal Clinic',
      vetContact: '+1 (555) 234-8890',
      allergies: 'Chicken by-product meal (mild GI sensitivity)',
      conditions: 'Occasional hairball vomiting; mild seasonal airway sensitivity.',
      notes: 'Indoor cat. Calm temperament, weighed monthly.',
      photoId: '',
      favorite: true,
      archived: false,
      modules: { ...SPECIES_PRESETS.gato.modules },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: demoDogId,
      name: 'Milo',
      species: 'perro',
      speciesCustom: '',
      breed: 'Golden Retriever',
      sex: 'Macho',
      birthDate: '2021-09-10',
      adoptionDate: '2021-11-18',
      color: 'Light Golden',
      neutered: 'Neutered',
      microchip: '985112008831205',
      vetDoctor: 'Dr. Marcus Vance',
      vetClinic: 'Oakridge Veterinary Hospital',
      vetContact: '+1 (555) 891-4420',
      allergies: 'None documented',
      conditions: 'Seasonal environmental paw pruritus in spring.',
      notes: 'Active swimmer and runner; joint supplement with breakfast.',
      photoId: '',
      favorite: false,
      archived: false,
      modules: { ...SPECIES_PRESETS.perro.modules },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  const records = [
    { id: 'rec_demo_1', petId: demoCatId, d: dAgo(2), h: '08:15', k: 'v', ti: 'Morning hairball', x: 'Compact hairball with small amount of clear gastric fluid before breakfast.', cont: 'Bola de pelo', color: 'Brown / clear', int: 'Leve', sourceFlags: ['Observado directamente'], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 'rec_demo_2', petId: demoCatId, d: dAgo(6), h: '15:40', k: 't', ti: 'Brief cough during nap', x: 'Crouched neck posture for ~20 seconds while sleeping on sofa; resolved spontaneously.', respContext: 'Durante la siesta', dur: '~20 s', int: 'Leve', sourceFlags: ['Observado directamente'], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 'rec_demo_3', petId: demoCatId, d: dAgo(12), h: '10:00', k: 'w', ti: 'Monthly weigh-in', x: 'Routine home scale check: 5.2 kg', kg: 5.2, sourceFlags: ['Observado directamente'], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 'rec_demo_4', petId: demoCatId, d: dAgo(19), h: '19:20', k: 'v', ti: 'Undigested kibble', x: 'Regurgitated whole kibble 25 min after eating quickly.', cont: 'Pellet / alimento', meal: '25', int: 'Leve', sourceFlags: ['Observado directamente'], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 'rec_demo_5', petId: demoCatId, d: dAgo(28), h: '14:10', k: 't', ti: 'Cough after dust exposure', x: 'Three dry coughs after vacuuming living room.', respContext: 'Exposición a polvo/aerosoles', dur: '15 s', int: 'Leve', sourceFlags: ['Observado directamente'], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 'rec_demo_6', petId: demoCatId, d: dAgo(41), h: '07:50', k: 'v', ti: 'Hairball episode', x: 'Found medium hairball on rug in the morning.', cont: 'Bola de pelo', sourceFlags: ['Hallazgo posterior'], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 'rec_demo_7', petId: demoCatId, d: dAgo(54), h: '11:30', k: 'q', ti: 'Annual wellness & abdominal ultrasound', x: 'Physical exam unremarkable, teeth clean, gastric wall 2.3 mm on ultrasound, weight 5.15 kg.', kg: 5.15, attachments: [{ id: 'att_demo_ultrasound', name: 'oliver-abdominal-ultrasound.svg', type: 'image/svg+xml' }], sourceFlags: ['Observado directamente'], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 'rec_demo_8', petId: demoCatId, d: dAgo(72), h: '16:00', k: 'd', ti: 'Soft stool', x: 'Slightly soft stool after introducing new treat; returned to normal next day.', digConsistency: 'Muy blanda', sourceFlags: ['Observado directamente'], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 'rec_demo_9', petId: demoCatId, d: dAgo(95), h: '09:00', k: 'w', ti: 'Weight log', x: 'Home scale check: 5.1 kg', kg: 5.1, sourceFlags: ['Observado directamente'], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 'rec_demo_10', petId: demoCatId, d: dAgo(125), h: '10:15', k: 'e', ti: 'Routine Urinalysis', x: 'USG 1.044, pH 6.5, negative protein and crystals.', attachments: [{ id: 'att_demo_urinalysis', name: 'oliver-urinalysis-panel.svg', type: 'image/svg+xml' }], sourceFlags: ['Observado directamente'], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 'rec_demo_11', petId: demoCatId, d: dAgo(148), h: '21:10', k: 'v', ti: 'Yellowish gastric fluid', x: 'Small amount of yellow bile late evening before dinner.', cont: 'Líquido amarillento', color: 'Yellow', int: 'Leve', sourceFlags: ['Observado directamente'], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 'rec_demo_12', petId: demoCatId, d: dAgo(185), h: '13:30', k: 't', ti: 'Dry cough on waking', x: 'Two short coughs upon waking from afternoon nap.', respContext: 'Al despertar', dur: '10 s', int: 'Leve', sourceFlags: ['Observado directamente'], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },

    { id: 'rec_demo_13', petId: demoDogId, d: dAgo(32), h: '10:30', k: 'e', ti: 'Annual CBC & Biochemistry panel', x: 'All hematology and organ values within normal reference intervals.', attachments: [{ id: 'att_demo_lab_milo', name: 'milo-cbc-biochemistry-report.svg', type: 'image/svg+xml' }], sourceFlags: ['Observado directamente'], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 'rec_demo_14', petId: demoDogId, d: dAgo(1), h: '18:00', k: 'b', ti: 'Evening trail walk', x: '55-minute brisk walk at park; normal gait and high energy.', dur: '55 min', sourceFlags: ['Observado directamente'], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 'rec_demo_15', petId: demoDogId, d: dAgo(5), h: '09:30', k: 'w', ti: 'Weight check', x: 'Clinic scale check: 31.4 kg', kg: 31.4, sourceFlags: ['Observado directamente'], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 'rec_demo_16', petId: demoDogId, d: dAgo(14), h: '12:15', k: 'd', ti: 'Normal digestive check', x: 'Firm, well-formed stool during morning walk.', digConsistency: 'Normal / firme', sourceFlags: ['Observado directamente'], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 'rec_demo_17', petId: demoDogId, d: dAgo(65), h: '09:00', k: 'w', ti: 'Weight check', x: 'Weight recorded at 31.8 kg.', kg: 31.8, sourceFlags: ['Observado directamente'], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 'rec_demo_18', petId: demoDogId, d: dAgo(110), h: '17:20', k: 'h', ti: 'Ear cleaning & coat brushing', x: 'Routine post-swim ear drying with veterinary cleanser.', sourceFlags: ['Observado directamente'], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
  ];

  const medications = [
    { id: 'med_demo_1', petId: demoCatId, name: 'Laxatone Malt Gel', activeIngredient: 'White petrolatum / Malt syrup', dose: '1/2 tsp', route: 'Oral', frequency: 'Twice weekly', startDate: dAgo(60), endDate: '', active: true, reason: 'Hairball transit support', adverseReactions: 'None', notes: 'Well accepted as a treat.' },
    { id: 'med_demo_2', petId: demoDogId, name: 'Dasuquin Joint Chews', activeIngredient: 'Glucosamine / Chondroitin / ASU', dose: '1 chew', route: 'Oral', frequency: 'Once daily with breakfast', startDate: dAgo(120), endDate: '', active: true, reason: 'Preventive joint mobility support', adverseReactions: 'None', notes: 'Maintenance regimen.' }
  ];

  const nutrition = [
    { id: 'nut_demo_1', petId: demoCatId, brand: 'Farmina N&D', product: 'Prime Lamb & Blueberry Adult Cat', protein: 'Lamb', foodType: 'Dry food (kibble)', startDate: dAgo(150), endDate: '', reactions: 'Excellent coat quality and digestive tolerance.' },
    { id: 'nut_demo_2', petId: demoDogId, brand: 'Orijen', product: 'Original Dry Dog Food', protein: 'Free-run poultry & wild fish', foodType: 'Dry food (kibble)', startDate: dAgo(200), endDate: '', reactions: 'Maintains lean muscle mass and steady energy.' }
  ];

  const vaccines = [
    { id: 'vac_demo_1', petId: demoCatId, kind: 'Vacuna', name: 'FVRCP Booster', brand: 'PureVax', date: dAgo(54), nextDate: dAhead(311), notes: 'Annual core feline booster.' },
    { id: 'vac_demo_2', petId: demoCatId, kind: 'Antiparasitario', name: 'Revolution Plus', brand: 'Zoetis', date: dAgo(18), nextDate: dAhead(12), notes: 'Monthly topical prevention.' },
    { id: 'vac_demo_3', petId: demoDogId, kind: 'Vacuna', name: 'DHPP + Rabies', brand: 'Nobivac', date: dAgo(32), nextDate: dAhead(333), notes: 'Core immunization up to date.' },
    { id: 'vac_demo_4', petId: demoDogId, kind: 'Antiparasitario', name: 'Simparica Trio', brand: 'Zoetis', date: dAgo(10), nextDate: dAhead(20), notes: 'Monthly chewable tablet.' }
  ];

  const reminders = [
    { id: 'rem_demo_1', petId: demoCatId, title: 'Next topical antiparasitic dose', date: dAhead(12), notes: 'Apply Revolution Plus in the evening.' },
    { id: 'rem_demo_2', petId: demoDogId, title: 'Dental & wellness recheck', date: dAhead(18), notes: 'Routine 6-month checkup with Dr. Vance.' }
  ];

  return { pets, records, medications, nutrition, vaccines, reminders, attachments };
}
