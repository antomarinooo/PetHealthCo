// ============================================================================
// 14. INFORMES VETERINARIOS Y PDF DESDE CERO
// ============================================================================
function getFilteredReportRecords(pet) {
  return getPetRecords(pet.id).filter(r => {
    if (ui.repFrom && r.d < ui.repFrom) return false;
    if (ui.repTo && r.d > ui.repTo) return false;
    if (ui.repType === 'vomits') return r.k === 'v';
    if (ui.repType === 'respiratory') return r.k === 't';
    if (ui.repType === 'digestive') return r.k === 'd';
    if (ui.repType === 'meds') return r.k === 'm';
    return true;
  });
}

function renderReportsView(pet) {
  const isEn = getPrefs().lang === 'en';
  const filtered = getFilteredReportRecords(pet);
  const formats = [
    { id: 'general', label: isEn ? 'General clinical summary' : 'Resumen clínico general' },
    { id: 'vomits', label: isEn ? 'Vomiting log' : 'Informe de vómitos' },
    { id: 'respiratory', label: isEn ? 'Respiratory log' : 'Informe respiratorio' },
    { id: 'digestive', label: isEn ? 'Digestive log' : 'Informe digestivo' },
    { id: 'meds', label: isEn ? 'Medication history' : 'Historial de medicamentos' }
  ];

  return `
    <div class="space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p class="text-xs text-[var(--muted)]">${esc(pet.name)}</p>
          <h1 class="title-tight text-2xl font-semibold">${t('reportGenTitle')}</h1>
        </div>
        <div class="flex gap-2">
          <button data-export-pet-csv="1" class="btn text-xs">${ICONS.download} ${t('exportCsvShort')}</button>
          <button data-print-clean-pdf="1" class="btn btn-primary text-xs">${ICONS.printer} ${t('printPdfBtn')}</button>
        </div>
      </div>

      <div class="ui-card p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label class="block text-xs text-[var(--muted)] mb-1">${t('reportFormat')}</label>
          <select id="sel-rep-type" class="input-field">
            ${formats.map(f => `<option value="${f.id}" ${ui.repType === f.id ? 'selected' : ''}>${esc(f.label)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block text-xs text-[var(--muted)] mb-1">${t('fromDate')}</label>
          <input id="inp-rep-from" type="date" value="${esc(ui.repFrom)}" class="input-field">
        </div>
        <div>
          <label class="block text-xs text-[var(--muted)] mb-1">${t('toDate')}</label>
          <input id="inp-rep-to" type="date" value="${esc(ui.repTo)}" class="input-field">
        </div>
        <div class="sm:col-span-3">
          <label class="block text-xs text-[var(--muted)] mb-1">${t('tutorNotesLabel')}</label>
          <textarea id="inp-rep-notes" rows="2" placeholder="${t('tutorNotesPlaceholder')}" class="input-field">${esc(ui.repNotes)}</textarea>
        </div>
      </div>

      <div class="ui-card p-6 space-y-5">
        <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[var(--border)]">
          <div>
            <div class="text-xs text-[var(--muted)]">PetHealth & Co · ${t('reportScopeNote')} ${esc(pet.name)}</div>
            <h2 class="text-xl font-semibold mt-1">${esc(pet.name)} — ${esc(formats.find(x => x.id === ui.repType)?.label || '')}</h2>
          </div>
          <div class="text-xs text-[var(--muted)]">${t('issuedDate')}: ${fmtDate(todayISO())}</div>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div><span class="text-[var(--muted)] block">${t('speciesBreed')}</span><span class="font-medium">${esc(getSpeciesLabel(pet))} ${pet.breed ? `· ${esc(pet.breed)}` : ''}</span></div>
          <div><span class="text-[var(--muted)] block">${t('sexStatus')}</span><span class="font-medium">${esc(sexLabel(pet.sex) || '—')} · ${esc(neuteredLabel(pet.neutered) || '—')}</span></div>
          <div><span class="text-[var(--muted)] block">${t('ageBirth')}</span><span class="font-medium">${calculatePetAge(pet.birthDate)}</span></div>
          <div><span class="text-[var(--muted)] block">${t('recentWeight')}</span><span class="font-medium">${getPetWeights(pet.id).at(-1)?.kg || '—'} ${getPrefs().weightUnit || 'kg'}</span></div>
        </div>

        ${pet.allergies ? `<div class="ui-card-subtle p-3 text-xs"><strong>${t('allergiesLabel')}:</strong> ${esc(pet.allergies)}</div>` : ''}
        ${ui.repNotes ? `<div class="ui-card-subtle p-3 text-xs"><strong>${t('tutorNotesLabel')}:</strong> ${esc(ui.repNotes)}</div>` : ''}

        <div class="space-y-2">
          <h3 class="text-xs font-semibold text-[var(--muted)]">${t('includedRecords')} (${filtered.length})</h3>
          <div class="divide-y divide-[var(--border)]">
            ${filtered.map(r => renderRecordCompactRow(r, false)).join('') || `<p class="text-xs text-[var(--muted)] py-3">${t('noRecord')}</p>`}
          </div>
        </div>
      </div>
    </div>
  `;
}

function generateFormattedVeterinaryPDF(pet) {
  const isEn = getPrefs().lang === 'en';
  const filtered = getFilteredReportRecords(pet);
  const weights = getPetWeights(pet.id);
  const meds = store.medications.filter(m => m.petId === pet.id);
  const vacs = store.vaccines.filter(v => v.petId === pet.id);
  const unit = getPrefs().weightUnit || 'kg';

  const win = window.open('', '_blank', 'width=900,height=800');
  if (!win) {
    ui.statusMsg = isEn ? 'Please allow popups to generate the formatted PDF.' : 'Permite ventanas emergentes para generar el PDF.';
    renderApp();
    return;
  }

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>PetHealth & Co — ${esc(pet.name)}</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, 'Inter', sans-serif; color: #18181b; margin: 36px; line-height: 1.45; font-size: 12px; }
  h1 { font-size: 22px; margin: 0 0 4px; letter-spacing: -0.02em; }
  h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.04em; color: #52525b; border-bottom: 1px solid #e4e4e7; padding-bottom: 5px; margin: 22px 0 10px; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #18181b; padding-bottom: 14px; margin-bottom: 16px; }
  .meta-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; background: #f8f8f7; padding: 12px; border-radius: 6px; border: 1px solid #e4e4e7; }
  .meta-grid span { display: block; color: #71717a; font-size: 10px; }
  .meta-grid strong { font-size: 12px; }
  .box { border: 1px solid #e4e4e7; padding: 10px 12px; border-radius: 6px; margin: 10px 0; background: #fafafa; }
  table { width: 100%; border-collapse: collapse; margin-top: 6px; }
  th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid #e4e4e7; vertical-align: top; }
  th { background: #f4f4f5; font-size: 11px; color: #3f3f46; }
  .footer { margin-top: 28px; padding-top: 10px; border-top: 1px solid #e4e4e7; color: #71717a; font-size: 10px; }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div style="font-size:11px;color:#71717a;font-weight:600;">PETHEALTH &amp; CO · VETERINARY CLINICAL SUMMARY</div>
      <h1>${esc(pet.name)}</h1>
      <div>${esc(getSpeciesLabel(pet))}${pet.breed ? ` · ${esc(pet.breed)}` : ''}</div>
    </div>
    <div style="text-align:right;font-size:11px;color:#52525b;">
      <div><strong>${t('issuedDate')}:</strong> ${fmtDate(todayISO())}</div>
      ${pet.vetClinic ? `<div>${esc(pet.vetClinic)}</div>` : ''}
      ${pet.vetDoctor ? `<div>${esc(pet.vetDoctor)}</div>` : ''}
    </div>
  </div>

  <div class="meta-grid">
    <div><span>${t('ageBirth')}</span><strong>${calculatePetAge(pet.birthDate)}</strong></div>
    <div><span>${t('sexStatus')}</span><strong>${esc(sexLabel(pet.sex) || '—')} · ${esc(neuteredLabel(pet.neutered) || '—')}</strong></div>
    <div><span>${t('recentWeight')}</span><strong>${weights.at(-1)?.kg || '—'} ${unit}</strong></div>
    <div><span>Microchip</span><strong>${esc(pet.microchip || '—')}</strong></div>
  </div>

  ${pet.allergies ? `<div class="box"><strong>${t('allergiesLabel')}:</strong> ${esc(pet.allergies)}</div>` : ''}
  ${pet.conditions ? `<div class="box"><strong>${t('conditionsLabel')}:</strong> ${esc(pet.conditions)}</div>` : ''}
  ${ui.repNotes ? `<div class="box"><strong>${t('tutorNotesLabel')}:</strong> ${esc(ui.repNotes)}</div>` : ''}

  ${meds.length ? `
    <h2>${t('sec_meds')}</h2>
    <table>
      <thead><tr>${(isEn ? ['Medication','Dose / Regimen','Start','Notes'] : ['Medicamento','Dosis / pauta','Inicio','Notas']).map(h => `<th>${h}</th>`).join('')}</tr></thead>
      <tbody>
        ${meds.map(m => `<tr><td><strong>${esc(m.name)}</strong></td><td>${esc(m.dose || '')} · ${esc(m.frequency || '')}</td><td>${fmtDate(m.startDate)}</td><td>${esc(m.notes || '')}</td></tr>`).join('')}
      </tbody>
    </table>
  ` : ''}

  ${vacs.length ? `
    <h2>${t('sec_vaccines')}</h2>
    <table>
      <thead><tr>${(isEn ? ['Type','Name / Brand','Date','Next due'] : ['Tipo','Nombre / marca','Fecha','Próxima']).map(h => `<th>${h}</th>`).join('')}</tr></thead>
      <tbody>
        ${vacs.map(v => `<tr><td>${esc(v.kind)}</td><td>${esc(v.name)} ${v.brand ? `(${esc(v.brand)})` : ''}</td><td>${fmtDate(v.date)}</td><td>${v.nextDate ? fmtDate(v.nextDate) : '—'}</td></tr>`).join('')}
      </tbody>
    </table>
  ` : ''}

  <h2>${t('includedRecords')} (${filtered.length})</h2>
  <table>
    <thead><tr><th style="width:110px;">${isEn ? 'Date' : 'Fecha'}</th><th style="width:140px;">${isEn ? 'Category' : 'Categoría'}</th><th>${isEn ? 'Clinical Description' : 'Descripción clínica'}</th></tr></thead>
    <tbody>
      ${filtered.map(r => `<tr><td>${fmtDate(r)}${r.h ? `<br><span style="color:#71717a;font-size:10px;">${esc(r.h)}</span>` : ''}</td><td>${esc(getCatLabel(r.k))}</td><td>${esc(buildRecordSummaryText(r))}</td></tr>`).join('')}
    </tbody>
  </table>

  <div class="footer">${t('reportDisclaimer')}</div>
  <script>window.onload = function() { window.print(); };<\/script>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
}
