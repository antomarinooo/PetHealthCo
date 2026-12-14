// ============================================================================
// 13. ANÁLISIS Y VISUALIZACIONES SVG CON TOOLTIPS
// ============================================================================
function renderWeightSvgChart(wList, unit = 'kg') {
  if (!wList.length) return `<p class="text-xs text-[var(--muted)] py-4">${t('noWeightYet')}</p>`;
  const W = 720, H = 190, padL = 44, padR = 24, padT = 24, padB = 32;
  const minW = Math.min(...wList.map(p => p.kg)) * 0.94;
  const maxW = Math.max(...wList.map(p => p.kg)) * 1.06 || 1;
  const t0 = dateNum(wList[0].d);
  const tSpan = Math.max(1, dateNum(wList.at(-1).d) - t0);

  const pts = wList.map(p => {
    const x = padL + ((dateNum(p.d) - t0) / tSpan) * (W - padL - padR);
    const y = padT + (1 - (p.kg - minW) / Math.max(0.1, maxW - minW)) * (H - padT - padB);
    return { ...p, x: x.toFixed(1), y: y.toFixed(1) };
  });

  return `
    <svg viewBox="0 0 ${W} ${H}" class="w-full h-auto overflow-visible">
      <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="var(--border)" />
      <text x="4" y="${padT + 4}" fill="var(--muted)" font-size="11">${maxW.toFixed(1)} ${unit}</text>
      <text x="4" y="${H - padB}" fill="var(--muted)" font-size="11">${minW.toFixed(1)} ${unit}</text>
      <polyline fill="none" stroke="var(--c-w)" stroke-width="2.2" points="${pts.map(p => `${p.x},${p.y}`).join(' ')}" />
      ${pts.map(p => `
        <g data-tip="${esc(`${fmtDate(p.d)}: ${p.kg} ${unit}`)}" class="cursor-pointer">
          <circle cx="${p.x}" cy="${p.y}" r="4.5" fill="var(--c-w)" />
          <text x="${p.x}" y="${Number(p.y) - 9}" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="600">${p.kg}</text>
        </g>
      `).join('')}
      <text x="${padL}" y="${H - 8}" fill="var(--muted)" font-size="11">${fmtDate(wList[0].d)}</text>
      <text x="${W - padR}" y="${H - 8}" text-anchor="end" fill="var(--muted)" font-size="11">${fmtDate(wList.at(-1).d)}</text>
    </svg>
  `;
}

function renderAnnualHeatmap(pet, catKey) {
  const isEn = getPrefs().lang === 'en';
  const recs = getPetRecords(pet.id).filter(r => r.k === catKey);
  const years = [...new Set(recs.map(r => r.d.slice(0, 4)))].sort();
  if (!years.length) years.push(todayISO().slice(0, 4));
  const months = isEn ? ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'] : ['E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  const col = CATEGORIES[catKey]?.color || 'var(--c-v)';

  return `
    <div class="overflow-x-auto">
      <div class="heat-grid items-center">
        <div></div>
        ${months.map(m => `<div class="text-[11px] font-medium text-[var(--muted)] text-center">${m}</div>`).join('')}
        ${years.map(y => `
          <div class="text-xs font-semibold text-[var(--muted)]">${y}</div>
          ${Array.from({ length: 12 }, (_, idx) => {
            const ym = `${y}-${String(idx + 1).padStart(2, '0')}`;
            const count = countUniqueEpisodes(recs.filter(r => r.d.startsWith(ym)));
            const alpha = Math.min(85, count * 22);
            const bg = count > 0 ? `color-mix(in srgb, ${col} ${alpha}%, var(--surface-2))` : 'var(--surface-2)';
            return `<button data-heat-ym="${ym}" data-tip="${esc(`${ym}: ${count} ${t('episodesLabel')}`)}" class="heat-cell" style="background:${bg}">${count || ''}</button>`;
          }).join('')}
        `).join('')}
      </div>
    </div>
  `;
}

function renderPetAnalysisView(pet) {
  const isEn = getPrefs().lang === 'en';
  const mods = pet.modules || {};
  const heatCats = [];
  if (mods.vomits) heatCats.push('v');
  if (mods.respiratory) heatCats.push('t');
  if (mods.digestive) heatCats.push('d');
  if (!heatCats.length) heatCats.push('s');
  const activeHeat = heatCats.includes(ui.anHeatCat) ? ui.anHeatCat : heatCats[0];

  const recs = getPetRecords(pet.id).filter(r => r.k === activeHeat);
  const uniqueDates = [...new Set(recs.map(r => r.d))].sort();
  const intervals = [];
  for (let i = 1; i < uniqueDates.length; i++) {
    intervals.push({ from: uniqueDates[i - 1], to: uniqueDates[i], days: Math.max(0, daysBetween(uniqueDates[i - 1], uniqueDates[i])) });
  }
  const avgInterval = intervals.length ? Math.round(intervals.reduce((a, b) => a + b.days, 0) / intervals.length) : null;

  return `
    <div class="space-y-6">
      <div>
        <p class="text-xs text-[var(--muted)]">${esc(pet.name)}</p>
        <h1 class="title-tight text-2xl font-semibold">${t('sec_analysis')}</h1>
      </div>

      <div class="ui-card p-5 space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 class="text-sm font-semibold">${t('heatmapTitle')}</h2>
            <p class="text-xs text-[var(--muted)]">${t('heatmapSub')}</p>
          </div>
          <div class="seg-group">
            ${heatCats.map(k => `<button data-an-heat="${k}" class="seg-btn" aria-pressed="${activeHeat === k}">${esc(getCatLabel(k))}</button>`).join('')}
          </div>
        </div>
        ${renderAnnualHeatmap(pet, activeHeat)}
      </div>

      <div class="ui-card p-5 space-y-3">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-sm font-semibold">${t('intervalChartTitle')}</h2>
            <p class="text-xs text-[var(--muted)]">${t('intervalChartSub')}</p>
          </div>
          ${avgInterval !== null ? `<span class="px-2.5 py-1 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-xs font-semibold">${isEn ? `Avg: ${avgInterval} days` : `Promedio: ${avgInterval} días`}</span>` : ''}
        </div>
        ${intervals.length ? (() => {
          const slice = intervals.slice(-18);
          const maxD = Math.max(1, ...slice.map(x => x.days));
          const W = 720, H = 160, bw = (W - 40) / slice.length;
          return `
            <svg viewBox="0 0 ${W} ${H}" class="w-full h-auto">
              <line x1="20" y1="130" x2="${W - 20}" y2="130" stroke="var(--border)" />
              ${slice.map((iv, i) => {
                const bh = Math.max(4, (iv.days / maxD) * 105);
                const x = 22 + i * bw;
                const y = 130 - bh;
                return `
                  <g data-tip="${esc(`${fmtDate(iv.from)} → ${fmtDate(iv.to)}: ${iv.days} days`)}" class="cursor-pointer">
                    <rect x="${x}" y="${y}" width="${Math.max(4, bw - 6)}" height="${bh}" rx="3" fill="${CATEGORIES[activeHeat]?.color || 'var(--ink)'}" opacity="0.85" />
                    <text x="${x + Math.max(2, (bw - 6) / 2)}" y="${y - 4}" text-anchor="middle" fill="var(--muted)" font-size="10">${iv.days}</text>
                  </g>
                `;
              }).join('')}
            </svg>
          `;
        })() : `<p class="text-xs text-[var(--muted)] py-4">${isEn ? 'At least 2 episodes are required to compute intervals.' : 'Se requieren al menos 2 episodios para calcular intervalos.'}</p>`}
      </div>

      <div class="ui-card p-5 space-y-3">
        <h2 class="text-sm font-semibold">${t('sec_weight')}</h2>
        ${renderWeightSvgChart(getPetWeights(pet.id), getPrefs().weightUnit || 'kg')}
      </div>
    </div>
  `;
}
