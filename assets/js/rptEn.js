/* English wording for printed reports (UI stays Arabic). Every reference string is written here
   from the same clauses used by the calculation data; nothing numeric is introduced. */
const RE = {
  prof(){ return getProfile().nameEn; },
  trio(method, ref){ return `<div class="rpt-trio"><div><b>Profile:</b> ${esc(getProfile().nameEn)}</div><div><b>Method:</b> ${method}</div><div><b>Reference:</b> ${ref}</div></div>`; },
  sign(first){ return `<div class="rpt-remarks"><b>Remarks:</b><div class="rm-line"></div><div class="rm-line"></div></div><div class="rpt-sig"><div><div class="sg-role">${first}</div><div class="sg-line">Name / Signature / Date</div></div><div><div class="sg-role">Reviewed by</div><div class="sg-line">Name / Signature / Date</div></div><div><div class="sg-role">Approved by</div><div class="sg-line">Name / Signature / Date</div></div></div>`; },
  mixSrc: { mix1: 'ACES report MA.MMO26000385, p. 8 of 11', mix2: 'ACES report MA.MMR26002443, p. 56 of 66 (ASTM D5444-24 + D2172), Base Course Plant Trial sample' },
  mixLimSrc: { mix1: 'project mix limits, item 3.0 of the same report', mix2: 'Project Specification Requirements (approx. p. 52 of the report)' },
  motGrading: { base1: 'Base Course Grading I (NMAS 32 mm)', base2: 'Base Course Grading II (NMAS 22 mm)', base3: 'Base Course Grading III (NMAS 19 mm)', surf1: 'Wearing Course Grading I (NMAS 16 mm)', surf2: 'Wearing Course Grading II (NMAS 12.5 mm)', surf3: 'Wearing Course Grading III (NMAS 9.5 mm)' },
  MOT: 'Saudi MOT Hot Mix Asphalt Design Guide (2020)',
  gradingLabel(c){ // c = current() grading option from design.js
    if (!c) return '-';
    if (c.kind === 'mot') return RE.motGrading[c.k.slice(2)] || '-';
    if (c.kind === 'xmot') return RE.motGrading[c.k.slice(2)] || '-';
    if (c.kind === 'taif') { const pr = (getProfile().projects || {})[c.k.slice(2)]; return pr ? pr.nameEn : '-'; }
    if (c.kind === 'grad') { const it = ((getProfile().gradings || {}).items || {})[c.k.slice(2)]; return it ? (it.nameEn || it.nameAr) : '-'; }
    if (c.kind === 'proj') return 'Project table — ' + ({I:'Grading I',II:'Grading II',III:'Grading III'}[c.k.slice(3)] || c.k);
    if (c.kind === 'utable') { const t = ((window.DESIGN_LIB ? DESIGN_LIB.get().tables : []) || []).find(x => 't:'+x.id === c.k); return t ? (t.name + ' (custom)') : '-'; }
    return 'User-entered limits (no source)';
  },
  gradingSrc(c){
    if (!c) return '-';
    if (c.kind === 'mot' && getProfile().jmfTolerance && getProfile().jmfTolerance.srcLabel) return 'Saudi General Specification of Urban Road Construction, Table 7.3.4 Aggregate gradation requirements for asphaltic concrete mixes (printed p. 241)';
    if (c.kind === 'mot') return RE.MOT + ', Table 13 Aggregate Grading Requirements, PDF p. 99 (printed p. 30)';
    if (c.kind === 'xmot') return RE.MOT + ', Table 13 Aggregate Grading Requirements, PDF p. 99 (printed p. 30)';
    if (c.kind === 'taif') { const k = c.k.slice(2); return (getProfile().projects[k].nameEn) + ' - ' + (RE.mixSrc[k] || ''); }
    if (c.kind === 'grad') { const gr = getProfile().gradings; const it = gr && gr.items[c.k.slice(2)]; return (it && it.srcEn) || (gr && (gr.srcEn || gr.src)) || '-'; }
    if (c.kind === 'utable') { const t = ((window.DESIGN_LIB ? DESIGN_LIB.get().tables : []) || []).find(x => 't:'+x.id === c.k); return 'Custom gradation table "' + (t ? t.name : '') + '" entered by the user (no external source)'; }
    return 'User input, no source';
  },
  gradingAsph(c){
    if (!c || c.kind !== 'grad') return '';
    const gr = getProfile().gradings; const it = gr && gr.items[c.k.slice(2)];
    return it && it.asphaltPct ? ` | Asphalt ${it.asphaltPct[0]}-${it.asphaltPct[1]}% (same table)` : '';
  },
  marshallLimSrc(k, p){
    if (k && k.startsWith('p:') && p.projects && p.projects[k.slice(2)]) { const pk = k.slice(2); return p.projects[pk].nameEn + ' - ' + RE.mixSrc[pk] + '; ' + RE.mixLimSrc[pk]; }
    if (k === 'mot') return RE.MOT + ', Table 12 Marshall Method Design Criteria, PDF p. 100 (printed p. 31)';
    if (k === 'saudi') return 'Saudi General Specifications (Section 8), Table 8-5-2';
    if (k === 'egypt') return 'Egyptian Code for Roads, Part 4, Chapter 3, Table 3-3-1 Marshall design criteria by traffic class, printed p. 156 (PDF p. 162)';
    if (k === 'manual') return 'User input, no source';
    return 'No limits selected: results shown without comparison';
  },
  marshallNotes(k, p, S){
    const n = [];
    if (k && k.startsWith('p:') && p.projects && p.projects[k.slice(2)]) { const x = p.projects[k.slice(2)].mixLimits; if (x.vmaPctAsPrinted) n.push('VMA as printed in the source: "' + x.vmaPctAsPrinted + '" (not checked automatically, needs user confirmation)'); }
    if (k === 'egypt' && p.marshallClassesEgypt) { n.push('Stability in lbf and flow in 0.01 in as printed in Table 3-3-1; converted to kg and mm (1 lbf = 0.4536 kg, 0.01 in = 0.254 mm). Base-course air voids for heavy traffic are printed "15" with no range in Table 3-3-1: shown as printed, not auto-evaluated; the acceptance limit is a project input (Manual limits). Bitumen content tolerance ±0.25% per the text below Table 3-3-1.'); }
    if (k === 'mot' && p.marshallCriteria) {
      const c = p.marshallCriteria;
      if (c.vaNote) n.push('Va in Table 12: ' + c.vaPct + '% with no range; the single value is used for comparison as printed');
      if (S.modified) n.push('Modified Marshall: minimum stability x2.25 and minimum flow x1.5 (Table 12 notes); maximum flow unchanged.');
      n.push('The guide gives no limit for VFA, stability loss, Va range or binder content (in the pages reviewed).');
    }
    if (k === 'saudi' && p.marshallClasses) {
      n.push('Stability retention: Table 8-5-2');
      if (p.minVmaPct && p.minVmaPct.byNmsMm) n.push('Minimum VMA by maximum nominal size: Table 8.5.3 (VMA computed with effective specific gravity Gse).'); else if (p.minVmaPct && p.minVmaPct.value == null) n.push('No minimum VMA limit is set for this profile; enter it manually when required.');
    }
    return n;
  },
  c136Types: { fine: 'Fine aggregate', coarse: 'Coarse aggregate', combined: 'Combined / blended grading' },
  c136LimSrc(m, p, nonConf){
    if (m.limitSrc === 'manual') return 'User input, no source';
    if (m.limitSrc.startsWith('g:')) return p.nameEn + ' (Table 13)';
    return 'Taif project profile (ACES report limits)';
  }
};
