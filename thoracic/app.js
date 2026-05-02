const PARENT_EVIDENCE = typeof EVIDENCE !== "undefined" ? EVIDENCE : [];
const RWE_EVIDENCE = typeof THORACIC_RWE !== "undefined" ? THORACIC_RWE : [];
const BASE_REFERENCES = typeof REFERENCES !== "undefined" ? REFERENCES : {};
const RWE_REFERENCES = typeof THORACIC_REFERENCES !== "undefined" ? THORACIC_REFERENCES : {};
const ALL_REFERENCES = { ...BASE_REFERENCES, ...RWE_REFERENCES };
const CHECKED_DATE = typeof THORACIC_RWE_CHECKED !== "undefined" ? THORACIC_RWE_CHECKED : "2026-05-01";

const state = {
  disease: "All",
  setting: "All",
  line: "All",
  source: "All",
  className: "All",
  subtype: "All",
  biomarker: "All",
  sort: "pathway",
  search: "",
  view: "cards",
  compare: new Set()
};

const els = {
  diseaseFilters: document.querySelector("#diseaseFilters"),
  settingFilters: document.querySelector("#settingFilters"),
  lineFilters: document.querySelector("#lineFilters"),
  sourceFilters: document.querySelector("#sourceFilters"),
  classFilters: document.querySelector("#classFilters"),
  subtypeSelect: document.querySelector("#subtypeSelect"),
  biomarkerSelect: document.querySelector("#biomarkerSelect"),
  sortSelect: document.querySelector("#sortSelect"),
  searchInput: document.querySelector("#searchInput"),
  clearFilters: document.querySelector("#clearFilters"),
  cardsView: document.querySelector("#cardsView"),
  labView: document.querySelector("#labView"),
  sequenceView: document.querySelector("#sequenceView"),
  matrixView: document.querySelector("#matrixView"),
  tableView: document.querySelector("#tableView"),
  evidenceTable: document.querySelector("#evidenceTable"),
  evidenceScatter: document.querySelector("#evidenceScatter"),
  scatterLegend: document.querySelector("#scatterLegend"),
  bridgePanel: document.querySelector("#bridgePanel"),
  signalPanel: document.querySelector("#signalPanel"),
  sequenceBoard: document.querySelector("#sequenceBoard"),
  matrixBoard: document.querySelector("#matrixBoard"),
  referenceList: document.querySelector("#referenceList"),
  compareTray: document.querySelector("#compareTray"),
  compareCount: document.querySelector("#compareCount"),
  compareItems: document.querySelector("#compareItems"),
  compareSummary: document.querySelector("#compareSummary"),
  copyCompare: document.querySelector("#copyCompare"),
  clearCompare: document.querySelector("#clearCompare")
};

const viewButtons = {
  cards: document.querySelector("#cardsViewButton"),
  lab: document.querySelector("#labViewButton"),
  sequence: document.querySelector("#sequenceViewButton"),
  matrix: document.querySelector("#matrixViewButton"),
  table: document.querySelector("#tableViewButton")
};

const SOURCE_COLORS = {
  "Real-world": "#0f766e",
  "Prospective trial": "#2563eb",
  "External-control RWE": "#b45309",
  "Evidence synthesis": "#be123c",
  "Evidence framework": "#6d28d9",
  Trial: "#6d28d9"
};

const DISEASE_ORDER = [
  "NSCLC",
  "SCLC",
  "Mesothelioma",
  "Thymic epithelial tumours",
  "Thoracic NET"
];

const FIXED_METRIC_SCALES = {
  pfs: 48,
  os: 72,
  dor: 48
};

function isThoracicTrial(item) {
  const cancer = String(item.cancer || "").toLowerCase();
  return cancer === "lung" || cancer === "mesothelioma";
}

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeSvg(value) {
  return escapeHtml(value).replace(/'/g, "&apos;");
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function textBlob(item) {
  return [
    item.cancer,
    item.disease,
    item.subtype,
    item.biomarker,
    item.setting,
    item.line,
    item.regimen,
    item.trial,
    item.phase,
    item.design,
    item.population,
    item.note,
    item.geography,
    item.class
  ]
    .join(" ")
    .toLowerCase();
}

function inferDisease(item) {
  const text = textBlob(item);
  if (/\bnsclc\b|non-small cell/.test(text)) return "NSCLC";
  if (/\bsclc\b|small cell lung/.test(text)) return "SCLC";
  if (/mesothelioma/.test(text) || item.cancer === "Mesothelioma") return "Mesothelioma";
  if (/thym/.test(text)) return "Thymic epithelial tumours";
  if (/carcinoid|thoracic net|lung net|bronchial net|bronchopulmonary nen|pulmonary nen|neuroendocrine/.test(text)) return "Thoracic NET";
  return item.cancer || "Thoracic malignancy";
}

function inferSetting(item) {
  const text = textBlob(item);
  if (/neoadjuvant|perioperative/.test(text)) return "Perioperative";
  if (/adjuvant|resected|complete resection/.test(text)) return "Adjuvant";
  if (/post-crt|chemoradiotherapy|unresectable stage iii|consolidation|limited-stage/.test(text)) return "Locally advanced";
  if (/relapsed|refractory|recurrent/.test(text)) return "Relapsed/refractory";
  if (/maintenance/.test(text)) return "Maintenance";
  return "Metastatic/recurrent";
}

function inferClass(item) {
  const text = textBlob(item);
  if (/dotatate|prrt|radioligand|lu-/.test(text)) return "Radioligand therapy";
  if (/osimertinib|alectinib|brigatinib|lorlatinib|crizotinib|entrectinib|repotrectinib|capmatinib|tepotinib|selpercatinib|pralsetinib|sotorasib|adagrasib|dabrafenib|trametinib|mobocertinib|sunvozertinib|zongertinib|sevabertinib|zenocutuzumab|larotrectinib|afatinib|lenvatinib|sunitinib|apatinib|palbociclib|everolimus/.test(text)) return "Targeted therapy";
  if (/pembrolizumab|nivolumab|ipilimumab|atezolizumab|durvalumab|cemiplimab|tremelimumab/.test(text)) {
    return /carboplatin|cisplatin|pemetrexed|etoposide|paclitaxel|nab-paclitaxel/.test(text) ? "Immunotherapy + chemotherapy" : "Immunotherapy";
  }
  if (/tarlatamab|amivantamab|antibody-drug|trastuzumab deruxtecan|datopotamab|sacituzumab/.test(text)) return "Antibody or bispecific";
  if (/lurbinectedin|topotecan|docetaxel|ramucirumab|pemetrexed|carboplatin|cisplatin|etoposide|gemcitabine|temozolomide|capecitabine/.test(text)) return "Chemotherapy";
  return item.class || "Systemic therapy";
}

function normalizeSourceType(item, origin) {
  if (item.sourceType) return item.sourceType;
  if (origin === "rwe") return "Real-world";
  return "Prospective trial";
}

function inferBridge(item) {
  if (item.bridge) return item.bridge;
  const text = textBlob(item);
  const line = String(item.line || "").toLowerCase();

  if (/durvalumab/.test(text) && /stage iii|chemoradiotherapy|post-crt|consolidation|pacific/.test(text)) return "durvalumab-stage3";
  if (/egfr/.test(text) && /osimertinib/.test(text) && (/1l|first-line|untreated/.test(text) || line === "1l")) return "osimertinib-egfr-1l";
  if (/egfr/.test(text) && /osimertinib/.test(text) && (/2l|t790m|resistance|after/.test(text) || line !== "1l")) return "osimertinib-egfr-2l";
  if (/exon 20|ex20/.test(text) && /mobocertinib/.test(text)) return "mobocertinib-ex20";
  if (/exon 20|ex20/.test(text) && /amivantamab/.test(text)) return "amivantamab-ex20";
  if (/alk/.test(text) && /lorlatinib/.test(text)) return /brigatinib/.test(text) ? "lorlatinib-alk-postbrig" : "lorlatinib-alk-later";
  if (/alk/.test(text) && /brigatinib/.test(text)) return "brigatinib-alk-later";
  if (/alk/.test(text) && /alectinib/.test(text)) return "alectinib-alk-2l";
  if (/ros1/.test(text) && /crizotinib/.test(text)) return "crizotinib-ros1";
  if (/ros1/.test(text) && /entrectinib/.test(text)) return "entrectinib-ros1";
  if (/ros1/.test(text) && /lorlatinib/.test(text)) return "lorlatinib-ros1";
  if (/met/.test(text) && /capmatinib/.test(text)) return /brain|intracranial|cns/.test(text) ? "capmatinib-met-cns" : "capmatinib-met";
  if (/ret/.test(text) && /selpercatinib/.test(text)) return "selpercatinib-ret";
  if (/ret/.test(text) && /pralsetinib/.test(text)) return "pralsetinib-ret";
  if (/kras/.test(text) && /sotorasib/.test(text)) return "sotorasib-kras";
  if (/her2/.test(text) && /pemetrexed/.test(text)) return "pemetrexed-her2";
  if (/nrg1/.test(text) && /zenocutuzumab/.test(text)) return "zenocutuzumab-nrg1";
  if (/nrg1/.test(text) && /afatinib/.test(text)) return "afatinib-nrg1";
  if (/ntrk/.test(text) && /larotrectinib/.test(text)) return "larotrectinib-ntrk";
  if (/pdl1|pd-l1/.test(text) && /pembrolizumab/.test(text) && !/carboplatin|pemetrexed|paclitaxel/.test(text)) return "pembrolizumab-pdl1high";
  if (/pembrolizumab/.test(text) && /carboplatin|pemetrexed|paclitaxel/.test(text)) return /squamous/.test(text) ? "pembro-chemo-squamous" : "pembro-chemo-nsclc";
  if (/docetaxel/.test(text) && /ramucirumab/.test(text)) return "docram-postici";
  if (/atezolizumab/.test(text) && /etoposide/.test(text)) return "atezo-ep-sclc";
  if (/rechallenge|carboplatin.*etoposide/.test(text) && /sclc/.test(text)) return "platinum-rechallenge-sclc";
  if (/lurbinectedin/.test(text)) return "lurbinectedin-sclc";
  if (/tarlatamab/.test(text)) return "tarlatamab-sclc";
  if (/nivolumab/.test(text) && /ipilimumab/.test(text) && /mesothelioma/.test(text)) return "nivoipi-meso-1l";
  if (/pembrolizumab/.test(text) && /mesothelioma/.test(text)) return "pembro-meso";
  if (/lenvatinib/.test(text) && /thym/.test(text)) return "lenvatinib-thymic";
  if (/capecitabine|temozolomide|captem/.test(text)) return "captem-pulmonary-carcinoid";
  if (/dotatate|prrt/.test(text) && /carcinoid|net|nen/.test(text)) return "prrt-thoracic-net";

  return slugify(`${item.disease} ${item.subtype} ${item.line} ${item.regimen}`);
}

function formatPercent(value) {
  return typeof value === "number" ? `${value.toFixed(value % 1 ? 1 : 0)}%` : "NR";
}

function normalizeRecord(item, origin, index) {
  const record = { ...item };
  record.id = record.id || `${origin}-${index}`;
  record.disease = inferDisease(record);
  record.setting = record.setting || inferSetting(record);
  record.sourceType = normalizeSourceType(record, origin);
  record.evidence = record.evidence || (record.sourceType.includes("Real-world") ? "Real-world" : "Prospective");
  record.design = record.design || record.phase || record.evidence || record.sourceType;
  record.class = record.class || inferClass(record);
  record.geography = record.geography || (origin === "trial" ? "Trial population" : "Not specified");
  record.n = record.n ?? "NR";
  record.orrText = record.orrText || formatPercent(record.orr);
  record.pfsText = record.pfsText || (typeof record.pfs === "number" ? `${record.pfs} mo` : "NR");
  record.osText = record.osText || (typeof record.os === "number" ? `${record.os} mo` : "NR");
  record.dorText = record.dorText || (typeof record.dor === "number" ? `${record.dor} mo` : "");
  record.pfsLabel = record.pfsLabel || "PFS";
  record.osLabel = record.osLabel || "OS";
  record.dorLabel = record.dorLabel || "DOR";
  record.bridgeKey = inferBridge(record);
  const ref = ALL_REFERENCES[record.ref] || {};
  record.searchBlob = `${textBlob(record)} ${ref.label || ""} ${ref.pmid || ""}`.toLowerCase();
  return record;
}

function deDuplicate(records) {
  const seen = new Set();
  return records.filter((record) => {
    if (seen.has(record.id)) return false;
    seen.add(record.id);
    return true;
  });
}

const TRIAL_RECORDS = PARENT_EVIDENCE.filter(isThoracicTrial).map((item, index) => normalizeRecord(item, "trial", index));
const REAL_WORLD_RECORDS = RWE_EVIDENCE.map((item, index) => normalizeRecord(item, "rwe", index));
const RECORDS = deDuplicate([...REAL_WORLD_RECORDS, ...TRIAL_RECORDS]);

window.THORACIC_ATLAS_RECORDS = RECORDS;
window.THORACIC_ATLAS_REFERENCES = ALL_REFERENCES;

function isRealWorld(item) {
  return /real-world|retrospective|observational|registry|post-marketing|expanded-access|compassionate-use|external[- ]control/i.test(`${item.evidence} ${item.sourceType} ${item.design}`);
}

function sourceBucket(item) {
  if (/external[- ]control/i.test(`${item.evidence} ${item.sourceType} ${item.design}`)) return "External-control RWE";
  if (/systematic|meta-analysis|literature review/i.test(`${item.evidence} ${item.sourceType} ${item.design}`)) return "Evidence synthesis";
  if (/translational|framework|classification/i.test(`${item.evidence} ${item.sourceType} ${item.design}`)) return "Evidence framework";
  if (isRealWorld(item)) return "Real-world";
  return "Prospective trial";
}

function lineRank(line) {
  const value = String(line || "").toLowerCase();
  if (/neo|peri/.test(value)) return 0;
  if (/adjuvant/.test(value)) return 0.2;
  if (/post-crt|after crt|consolidation/.test(value)) return 0.4;
  if (/1l|first/.test(value)) return 1;
  if (/2l|second/.test(value)) return 2;
  if (/3l|third/.test(value)) return 3;
  if (/4l|later|\+|salvage/.test(value)) return 4;
  if (/any/.test(value)) return 8;
  return 6;
}

function settingRank(setting) {
  const value = String(setting || "").toLowerCase();
  if (/peri/.test(value)) return 0;
  if (/adjuvant/.test(value)) return 0.2;
  if (/locally|limited/.test(value)) return 0.4;
  if (/metastatic/.test(value)) return 1;
  if (/relapsed|refractory/.test(value)) return 2;
  if (/maintenance/.test(value)) return 3;
  return 4;
}

function diseaseRank(disease) {
  const idx = DISEASE_ORDER.indexOf(disease);
  return idx === -1 ? 50 : idx;
}

function numberFromN(value) {
  const matches = String(value ?? "").match(/\d+/g);
  if (!matches) return 0;
  return matches.map(Number).reduce((sum, current) => sum + current, 0);
}

function referenceFor(item) {
  return ALL_REFERENCES[item.ref] || {
    label: item.trial || "Reference",
    pmid: "",
    type: item.design || item.sourceType,
    url: "#",
    note: "Reference metadata missing."
  };
}

function sourceClass(item) {
  return slugify(sourceBucket(item));
}

function sourceColor(item) {
  return SOURCE_COLORS[sourceBucket(item)] || "#475569";
}

function compareText(item) {
  const metrics = [
    metricDisplay("ORR", item.orrText || "NR"),
    metricDisplay(item.pfsLabel || "PFS", item.pfsText || "NR"),
    metricDisplay(item.osLabel || "OS", item.osText || "NR")
  ];
  if (item.dorText) metrics.push(metricDisplay(item.dorLabel || "DOR", item.dorText));
  return metrics.join(" | ");
}

function isEffectEstimate(text) {
  return /\b(HR|OR|RR)\b/i.test(String(text || ""));
}

function metricDisplay(label, text) {
  const value = String(text || "NR").trim();
  return value.toLowerCase().startsWith(label.toLowerCase()) ? value : `${label} ${value}`;
}

function cleanedEffectText(text, fallbackLabel) {
  const value = String(text || "").trim();
  if (!value) return "NR";
  return value.replace(new RegExp(`^${fallbackLabel}\\s+`, "i"), "").replace(/^ORR\s+/i, "");
}

function chipSort(values, type = "alpha") {
  const list = [...values];
  if (type === "disease") return list.sort((a, b) => diseaseRank(a) - diseaseRank(b) || a.localeCompare(b));
  if (type === "line") return list.sort((a, b) => lineRank(a) - lineRank(b) || a.localeCompare(b));
  if (type === "setting") return list.sort((a, b) => settingRank(a) - settingRank(b) || a.localeCompare(b));
  return list.sort((a, b) => a.localeCompare(b));
}

function makeChip(label, value, active, onClick) {
  const button = document.createElement("button");
  button.className = `chip${active ? " active" : ""}`;
  button.type = "button";
  button.textContent = label;
  button.addEventListener("click", () => onClick(value));
  return button;
}

function renderChipGroup(target, values, active, onClick) {
  target.replaceChildren();
  values.forEach((value) => {
    target.appendChild(makeChip(value, value, active === value, onClick));
  });
}

function setSelectOptions(select, values, active) {
  select.replaceChildren();
  values.forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    option.selected = value === active;
    select.appendChild(option);
  });
}

function recordsForSubtypeOptions() {
  return RECORDS.filter((item) => {
    return (
      (state.disease === "All" || item.disease === state.disease) &&
      (state.setting === "All" || item.setting === state.setting) &&
      (state.line === "All" || item.line === state.line) &&
      (state.source === "All" || sourceBucket(item) === state.source) &&
      (state.className === "All" || item.class === state.className)
    );
  });
}

function initializeFilters() {
  renderChipGroup(els.diseaseFilters, ["All", ...chipSort(unique(RECORDS.map((item) => item.disease)), "disease")], state.disease, (value) => {
    state.disease = value;
    state.subtype = "All";
    state.biomarker = "All";
    render();
  });

  renderChipGroup(els.settingFilters, ["All", ...chipSort(unique(RECORDS.map((item) => item.setting)), "setting")], state.setting, (value) => {
    state.setting = value;
    state.subtype = "All";
    state.biomarker = "All";
    render();
  });

  renderChipGroup(els.lineFilters, ["All", ...chipSort(unique(RECORDS.map((item) => item.line)), "line")], state.line, (value) => {
    state.line = value;
    state.subtype = "All";
    render();
  });

  renderChipGroup(els.sourceFilters, ["All", ...chipSort(unique(RECORDS.map(sourceBucket)))], state.source, (value) => {
    state.source = value;
    render();
  });

  renderChipGroup(els.classFilters, ["All", ...chipSort(unique(RECORDS.map((item) => item.class)))], state.className, (value) => {
    state.className = value;
    render();
  });

  const optionBase = recordsForSubtypeOptions();
  const subtypes = ["All", ...chipSort(unique(optionBase.map((item) => item.subtype)))];
  if (!subtypes.includes(state.subtype)) state.subtype = "All";
  setSelectOptions(els.subtypeSelect, subtypes, state.subtype);

  const biomarkerBase = state.subtype === "All" ? optionBase : optionBase.filter((item) => item.subtype === state.subtype);
  const biomarkers = ["All", ...chipSort(unique(biomarkerBase.map((item) => item.biomarker).filter((value) => value && value !== "Unselected")))];
  if (!biomarkers.includes(state.biomarker)) state.biomarker = "All";
  setSelectOptions(els.biomarkerSelect, biomarkers, state.biomarker);
}

function filteredRecords() {
  const search = state.search.trim().toLowerCase();
  const records = RECORDS.filter((item) => {
    return (
      (state.disease === "All" || item.disease === state.disease) &&
      (state.setting === "All" || item.setting === state.setting) &&
      (state.line === "All" || item.line === state.line) &&
      (state.source === "All" || sourceBucket(item) === state.source) &&
      (state.className === "All" || item.class === state.className) &&
      (state.subtype === "All" || item.subtype === state.subtype) &&
      (state.biomarker === "All" || item.biomarker === state.biomarker) &&
      (!search || item.searchBlob.includes(search))
    );
  });
  return sortRecords(records);
}

function sortRecords(records) {
  const sorted = [...records];
  if (state.sort === "pfs") {
    return sorted.sort((a, b) => (b.pfs || -1) - (a.pfs || -1) || pathwayCompare(a, b));
  }
  if (state.sort === "orr") {
    return sorted.sort((a, b) => (b.orr || -1) - (a.orr || -1) || pathwayCompare(a, b));
  }
  if (state.sort === "recent") {
    return sorted.sort((a, b) => Number(referenceFor(b).pmid || 0) - Number(referenceFor(a).pmid || 0));
  }
  return sorted.sort(pathwayCompare);
}

function pathwayCompare(a, b) {
  return (
    diseaseRank(a.disease) - diseaseRank(b.disease) ||
    a.subtype.localeCompare(b.subtype) ||
    settingRank(a.setting) - settingRank(b.setting) ||
    lineRank(a.line) - lineRank(b.line) ||
    sourceBucket(a).localeCompare(sourceBucket(b)) ||
    a.regimen.localeCompare(b.regimen)
  );
}

function isMonthMetric(item, metric) {
  const value = item[metric];
  const text = item[`${metric}Text`];
  const unit = item[`${metric}Unit`];
  return typeof value === "number" && unit !== "%" && !String(text || "").includes("%");
}

function isPercentMetric(item, metric) {
  const value = item[metric];
  const text = item[`${metric}Text`];
  const unit = item[`${metric}Unit`];
  return typeof value === "number" && (unit === "%" || String(text || "").includes("%"));
}

function metricWidth(value, text, max) {
  if (typeof value !== "number" || value <= 0) return 0;
  if (String(text || "").includes("%")) return Math.min(100, value);
  return Math.max(4, Math.min(100, (value / Math.max(max, 1)) * 100));
}

function metricScale(item, metric) {
  if (!item || isPercentMetric(item, metric)) return 100;
  return FIXED_METRIC_SCALES[metric] || 24;
}

function metricScaleHint(item, metric) {
  if (!item || isPercentMetric(item, metric)) return "0-100%";
  return `0-${metricScale(item, metric)} mo`;
}

function splitOrrText(text) {
  const raw = String(text || "NR").trim();
  const match = raw.match(/^([<>~]?\d+(?:\.\d+)?%)(?:\s+(.+))?$/i);
  if (!match) return { value: raw, qualifier: "" };
  return { value: match[1], qualifier: match[2] || "" };
}

function renderOrr(item) {
  const text = item.orrText || "NR";
  const endpointLabel = item.orrLabel || "ORR";
  if (isEffectEstimate(text)) {
    return `
      <div class="effect-tile">
        <span>${escapeHtml(cleanedEffectText(text, endpointLabel))}</span>
        <small>${escapeHtml(endpointLabel)} effect</small>
      </div>
    `;
  }

  const value = typeof item.orr === "number" ? Math.max(0, Math.min(100, item.orr)) : null;
  if (value === null && !/^N[ER]$/i.test(text.trim())) {
    return `
      <div class="effect-tile outcome-tile">
        <span>${escapeHtml(text)}</span>
        <small>${escapeHtml(endpointLabel)} endpoint</small>
      </div>
    `;
  }

  const orrParts = splitOrrText(text);
  const style = value === null ? "" : `style="--angle:${value * 3.6}deg;--accent:${sourceColor(item)}"`;
  return `
    <div class="orr-ring${value === null ? " no-value" : ""}${orrParts.qualifier ? " has-note" : ""}" ${style}>
      <span>${escapeHtml(orrParts.value)}</span>
      ${orrParts.qualifier ? `<em title="${escapeHtml(text)}">${escapeHtml(orrParts.qualifier)}</em>` : ""}
      <small>${escapeHtml(endpointLabel)}</small>
    </div>
  `;
}

function metricRail(label, text, value, max, tone, scaleHint) {
  if (isEffectEstimate(text)) {
    return `
      <div class="metric-rail ${tone} effect-rail">
        <div class="metric-line">
          <span>${escapeHtml(label)}<small>effect</small></span>
          <strong>${escapeHtml(cleanedEffectText(text, label))}</strong>
        </div>
        <div class="effect-track">comparative estimate</div>
      </div>
    `;
  }

  const width = metricWidth(value, text, max);
  return `
    <div class="metric-rail ${tone}">
      <div class="metric-line">
        <span>${escapeHtml(label)}<small>${escapeHtml(scaleHint || "")}</small></span>
        <strong>${escapeHtml(text || "NR")}</strong>
      </div>
      <div class="rail-track"><i style="width:${width}%"></i></div>
    </div>
  `;
}

function renderCards(records) {
  els.cardsView.replaceChildren();
  if (!records.length) {
    els.cardsView.innerHTML = `<div class="empty-state">No records match these filters.</div>`;
    return;
  }

  records.forEach((item) => {
    const ref = referenceFor(item);
    const article = document.createElement("article");
    article.className = `evidence-card ${sourceClass(item)}`;
    const selected = state.compare.has(item.id);
    article.innerHTML = `
      <div class="card-head">
        <div>
          <div class="tag-row">
            <span class="source-badge">${escapeHtml(sourceBucket(item))}</span>
            <span>${escapeHtml(item.disease)}</span>
            <span>${escapeHtml(item.line)}</span>
          </div>
          <h3>${escapeHtml(item.regimen)}</h3>
          <p>${escapeHtml(item.subtype)}</p>
        </div>
        ${renderOrr(item)}
      </div>

      <div class="metric-stack">
        ${metricRail(item.pfsLabel || "PFS", item.pfsText, item.pfs, metricScale(item, "pfs"), "pfs", metricScaleHint(item, "pfs"))}
        ${metricRail(item.osLabel || "OS", item.osText, item.os, metricScale(item, "os"), "os", metricScaleHint(item, "os"))}
        ${item.dorText ? metricRail(item.dorLabel || "DOR", item.dorText, item.dor, metricScale(item, "dor"), "dor", metricScaleHint(item, "dor")) : ""}
      </div>

      <dl class="study-meta">
        <div><dt>Source</dt><dd>${escapeHtml(item.trial || ref.label)}</dd></div>
        <div><dt>Design</dt><dd>${escapeHtml(item.design || item.phase || item.sourceType)}</dd></div>
        <div><dt>Setting</dt><dd>${escapeHtml(item.setting)}</dd></div>
        <div><dt>N</dt><dd>${escapeHtml(item.n)}</dd></div>
        <div><dt>Class</dt><dd>${escapeHtml(item.class)}</dd></div>
        <div><dt>Geo</dt><dd>${escapeHtml(item.geography)}</dd></div>
      </dl>

      <p class="population">${escapeHtml(item.population || "Population details not reported in this seed record.")}</p>
      <p class="note">${escapeHtml(item.note || "")}</p>

      <div class="card-actions">
        <a href="${escapeHtml(ref.url)}" target="_blank" rel="noreferrer">PubMed ${escapeHtml(ref.pmid || "")}</a>
        <button class="compare-button${selected ? " active" : ""}" type="button" data-id="${escapeHtml(item.id)}">${selected ? "Selected" : "Compare"}</button>
      </div>
    `;
    article.querySelector(".compare-button").addEventListener("click", () => toggleCompare(item.id));
    els.cardsView.appendChild(article);
  });
}

function renderTable(records) {
  els.evidenceTable.replaceChildren();
  records.forEach((item) => {
    const ref = referenceFor(item);
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${escapeHtml(item.disease)}</td>
      <td>${escapeHtml(item.subtype)}</td>
      <td>${escapeHtml(item.setting)}</td>
      <td>${escapeHtml(item.line)}</td>
      <td>${escapeHtml(item.regimen)}</td>
      <td>${escapeHtml(item.trial || ref.label)}<br><span>${escapeHtml(item.sourceType)}</span></td>
      <td>${escapeHtml(item.n)}</td>
      <td>${escapeHtml(item.orrText || "NR")}</td>
      <td>${escapeHtml(item.pfsText || "NR")}</td>
      <td>${escapeHtml(item.osText || "NR")}</td>
      <td>${escapeHtml(item.dorText || "NR")}</td>
      <td><a href="${escapeHtml(ref.url)}" target="_blank" rel="noreferrer">PMID ${escapeHtml(ref.pmid || "")}</a></td>
    `;
    els.evidenceTable.appendChild(row);
  });
}

function renderScatter(records) {
  const points = records.filter((item) => typeof item.orr === "number" && isMonthMetric(item, "pfs"));
  const width = 780;
  const height = 430;
  const pad = 58;
  const plotW = width - pad * 2;
  const plotH = height - pad * 2;
  const pfsMax = Math.max(12, ...points.map((item) => item.pfs || 0));
  const xFor = (orr) => pad + (Math.max(0, Math.min(100, orr)) / 100) * plotW;
  const yFor = (pfs) => height - pad - (Math.max(0, Math.min(pfsMax, pfs)) / pfsMax) * plotH;

  const grid = [0, 25, 50, 75, 100]
    .map((tick) => {
      const x = xFor(tick);
      return `<line x1="${x}" y1="${pad}" x2="${x}" y2="${height - pad}" class="grid-line"></line><text x="${x}" y="${height - 22}" text-anchor="middle">${tick}%</text>`;
    })
    .join("");
  const yTicks = [0, 0.25, 0.5, 0.75, 1]
    .map((fraction) => {
      const value = pfsMax * fraction;
      const y = yFor(value);
      return `<line x1="${pad}" y1="${y}" x2="${width - pad}" y2="${y}" class="grid-line"></line><text x="${pad - 12}" y="${y + 4}" text-anchor="end">${value.toFixed(0)}</text>`;
    })
    .join("");
  const circles = points
    .map((item) => {
      const n = numberFromN(item.n);
      const radius = Math.max(5, Math.min(18, Math.sqrt(Math.max(n, 1)) / 2.4));
      return `
        <circle cx="${xFor(item.orr)}" cy="${yFor(item.pfs)}" r="${radius}" fill="${sourceColor(item)}" opacity="0.78" stroke="#ffffff" stroke-width="1.5">
          <title>${escapeSvg(`${item.regimen} | ${item.subtype} | ORR ${item.orrText} | ${item.pfsLabel || "PFS"} ${item.pfsText} | ${sourceBucket(item)}`)}</title>
        </circle>
      `;
    })
    .join("");

  els.evidenceScatter.setAttribute("viewBox", `0 0 ${width} ${height}`);
  els.evidenceScatter.innerHTML = `
    <rect x="0" y="0" width="${width}" height="${height}" rx="0" class="plot-bg"></rect>
    ${grid}
    ${yTicks}
    <line x1="${pad}" y1="${height - pad}" x2="${width - pad}" y2="${height - pad}" class="axis-line"></line>
    <line x1="${pad}" y1="${pad}" x2="${pad}" y2="${height - pad}" class="axis-line"></line>
    ${circles}
    <text x="${width / 2}" y="${height - 2}" text-anchor="middle" class="axis-label">ORR</text>
    <text x="18" y="${height / 2}" transform="rotate(-90 18 ${height / 2})" text-anchor="middle" class="axis-label">Median PFS, months</text>
  `;

  const sources = unique(records.map(sourceBucket));
  els.scatterLegend.innerHTML = sources
    .map((source) => `<span><i style="background:${SOURCE_COLORS[source] || "#475569"}"></i>${escapeHtml(source)}</span>`)
    .join("");
}

function metricRange(records, metric, label) {
  const values = records
    .filter((item) => metric === "orr" || isMonthMetric(item, metric))
    .map((item) => item[metric])
    .filter((value) => typeof value === "number");
  if (!values.length) return `${label} NR`;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const text = min === max ? min.toFixed(1) : `${min.toFixed(1)}-${max.toFixed(1)}`;
  return `${label} ${text}${metric === "orr" ? "%" : " mo"}`;
}

function groupedByBridge(records) {
  const groups = new Map();
  records.forEach((item) => {
    if (!groups.has(item.bridgeKey)) groups.set(item.bridgeKey, []);
    groups.get(item.bridgeKey).push(item);
  });
  return [...groups.entries()].map(([key, items]) => ({ key, items }));
}

function renderBridgePanel(records) {
  const bridges = groupedByBridge(records)
    .filter((group) => group.items.some(isRealWorld) && group.items.some((item) => !isRealWorld(item)))
    .sort((a, b) => b.items.length - a.items.length || a.key.localeCompare(b.key));

  if (!bridges.length) {
    els.bridgePanel.innerHTML = `<div class="empty-state compact">No RWE-trial bridge is visible with these filters.</div>`;
    return;
  }

  els.bridgePanel.innerHTML = bridges
    .map((group) => {
      const first = group.items[0];
      const rwe = group.items.filter(isRealWorld);
      const trials = group.items.filter((item) => !isRealWorld(item));
      return `
        <div class="bridge-card">
          <strong>${escapeHtml(first.subtype)}</strong>
          <span>${escapeHtml(first.regimen)} family | ${escapeHtml(first.line)}</span>
          <div class="bridge-metrics">
            <span>RWE ${rwe.length}: ${metricRange(rwe, "pfs", "PFS")}; ${metricRange(rwe, "orr", "ORR")}</span>
            <span>Trial ${trials.length}: ${metricRange(trials, "pfs", "PFS")}; ${metricRange(trials, "orr", "ORR")}</span>
          </div>
        </div>
      `;
    })
    .join("");
}

function signalItems(records, predicate) {
  return records.filter(predicate).slice(0, 4);
}

function renderSignalPanel(records) {
  const bridgeGroups = groupedByBridge(records);
  const rweOnly = bridgeGroups.filter((group) => group.items.some(isRealWorld) && !group.items.some((item) => !isRealWorld(item)));
  const signals = [
    {
      title: "Post-IO or salvage",
      count: records.filter((item) => /post[- ]?io|after.*pd|after.*ici|rechallenge|lurbinectedin|tarlatamab|salvage/i.test(textBlob(item))).length,
      items: signalItems(records, (item) => /post[- ]?io|after.*pd|after.*ici|rechallenge|lurbinectedin|tarlatamab|salvage/i.test(textBlob(item)))
    },
    {
      title: "CNS-specific evidence",
      count: records.filter((item) => /brain|intracranial|cns/i.test(textBlob(item))).length,
      items: signalItems(records, (item) => /brain|intracranial|cns/i.test(textBlob(item)))
    },
    {
      title: "Rare thoracic disease",
      count: records.filter((item) => !/NSCLC|SCLC/i.test(item.disease)).length,
      items: signalItems(records, (item) => !/NSCLC|SCLC/i.test(item.disease))
    },
    {
      title: "RWE-only groups",
      count: rweOnly.length,
      items: rweOnly.slice(0, 4).map((group) => group.items[0])
    }
  ];

  els.signalPanel.innerHTML = signals
    .map((signal) => {
      return `
        <article class="signal-card">
          <span>${signal.count}</span>
          <strong>${escapeHtml(signal.title)}</strong>
          <div>
            ${signal.items
              .map((item) => {
                const ref = referenceFor(item);
                return `<a href="${escapeHtml(ref.url)}" target="_blank" rel="noreferrer">${escapeHtml(item.regimen)} <small>${escapeHtml(item.subtype)}</small></a>`;
              })
              .join("")}
          </div>
        </article>
      `;
    })
    .join("");
}

function renderLab(records) {
  renderScatter(records);
  renderBridgePanel(records);
  renderSignalPanel(records);
}

function groupKey(item) {
  return `${item.disease}||${item.subtype}||${item.setting}`;
}

function renderSequence(records) {
  const groups = new Map();
  records.forEach((item) => {
    const key = groupKey(item);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  });

  const entries = [...groups.entries()].sort(([, a], [, b]) => pathwayCompare(a[0], b[0]));
  if (!entries.length) {
    els.sequenceBoard.innerHTML = `<div class="empty-state">No sequence records match these filters.</div>`;
    return;
  }

  els.sequenceBoard.innerHTML = entries
    .map(([key, items]) => {
      const [disease, subtype, setting] = key.split("||");
      const sorted = items.sort((a, b) => lineRank(a.line) - lineRank(b.line) || a.regimen.localeCompare(b.regimen));
      return `
        <article class="sequence-group">
          <header>
            <span>${escapeHtml(disease)}</span>
            <strong>${escapeHtml(subtype)}</strong>
            <small>${escapeHtml(setting)}</small>
          </header>
          <div class="sequence-lanes">
            ${sorted
              .map((item) => {
                const ref = referenceFor(item);
                return `
                  <div class="sequence-item ${sourceClass(item)}">
                    <span>${escapeHtml(item.line)}</span>
                    <strong>${escapeHtml(item.regimen)}</strong>
                    <small>${escapeHtml(compareText(item))}</small>
                    <a href="${escapeHtml(ref.url)}" target="_blank" rel="noreferrer">PMID ${escapeHtml(ref.pmid || "")}</a>
                  </div>
                `;
              })
              .join("")}
          </div>
        </article>
      `;
    })
    .join("");
}

function matrixColumn(item) {
  const setting = item.setting.replace("Metastatic/recurrent", "Metastatic").replace("Relapsed/refractory", "Relapsed");
  return `${setting} / ${item.line}`;
}

function renderMatrix(records) {
  const columns = chipSort(unique(records.map(matrixColumn)), "line");
  const rowKeys = chipSort(unique(records.map((item) => `${item.disease}||${item.subtype}`)), "disease");

  if (!columns.length || !rowKeys.length) {
    els.matrixBoard.innerHTML = `<div class="empty-state">No matrix cells match these filters.</div>`;
    return;
  }

  const header = document.createElement("div");
  header.className = "matrix-row header";
  header.style.setProperty("--cols", columns.length);
  header.innerHTML = `<div class="matrix-name">Subgroup</div>${columns.map((column) => `<div>${escapeHtml(column)}</div>`).join("")}`;
  els.matrixBoard.replaceChildren(header);

  rowKeys.forEach((key) => {
    const [disease, subtype] = key.split("||");
    const row = document.createElement("div");
    row.className = "matrix-row";
    row.style.setProperty("--cols", columns.length);
    const cells = columns
      .map((column) => {
        const cellRecords = records.filter((item) => item.disease === disease && item.subtype === subtype && matrixColumn(item) === column);
        if (!cellRecords.length) return `<div class="matrix-cell empty">-</div>`;
        const rwe = cellRecords.filter(isRealWorld).length;
        const trials = cellRecords.length - rwe;
        const regimens = unique(cellRecords.map((item) => item.regimen)).slice(0, 3);
        return `
          <div class="matrix-cell has-data">
            <strong>${cellRecords.length}</strong>
            <span>${trials} trial / ${rwe} RWE</span>
            <small>${escapeHtml(regimens.join("; "))}</small>
          </div>
        `;
      })
      .join("");
    row.innerHTML = `<div class="matrix-name"><strong>${escapeHtml(disease)}</strong><span>${escapeHtml(subtype)}</span></div>${cells}`;
    els.matrixBoard.appendChild(row);
  });
}

function renderReferences(records) {
  const refKeys = chipSort(unique(records.map((item) => item.ref).filter((key) => ALL_REFERENCES[key])));
  if (!refKeys.length) {
    els.referenceList.innerHTML = `<div class="empty-state compact">No references are visible.</div>`;
    return;
  }
  els.referenceList.innerHTML = refKeys
    .map((key) => {
      const ref = ALL_REFERENCES[key];
      const linked = records.filter((item) => item.ref === key).length;
      return `
        <article class="reference-card">
          <strong><a href="${escapeHtml(ref.url)}" target="_blank" rel="noreferrer">${escapeHtml(ref.label)}</a></strong>
          <span>${escapeHtml(ref.type || "Publication")} | PMID ${escapeHtml(ref.pmid || "")} | ${linked} visible record${linked === 1 ? "" : "s"}</span>
          <p>${escapeHtml(ref.note || "")}</p>
        </article>
      `;
    })
    .join("");
}

function updateStats(records) {
  const rweCount = records.filter(isRealWorld).length;
  const subtypes = unique(records.map((item) => `${item.disease}:${item.subtype}`)).length;
  const refs = unique(records.map((item) => item.ref).filter(Boolean)).length;
  const pfsValues = records.filter((item) => isMonthMetric(item, "pfs")).map((item) => item.pfs);
  const bestPfs = pfsValues.length ? `${Math.max(...pfsValues).toFixed(1)} mo` : "-";

  document.querySelector("#entryCount").textContent = records.length;
  document.querySelector("#rweCount").textContent = rweCount;
  document.querySelector("#subtypeCount").textContent = subtypes;
  document.querySelector("#referenceCount").textContent = refs;
  document.querySelector("#bestPfs").textContent = bestPfs;
  document.querySelector("#checkedDate").textContent = `Checked ${CHECKED_DATE}`;
}

function toggleCompare(id) {
  if (state.compare.has(id)) {
    state.compare.delete(id);
  } else {
    state.compare.add(id);
  }
  render();
}

function renderCompareTray() {
  const selected = RECORDS.filter((item) => state.compare.has(item.id));
  els.compareTray.hidden = selected.length === 0;
  els.compareCount.textContent = `${selected.length} selected`;
  renderCompareSummary(selected);
  renderCompareTable(selected);
}

function bestMetric(selected, metric, label) {
  const candidates = selected.filter((item) => (metric === "orr" ? typeof item.orr === "number" : isMonthMetric(item, metric)));
  if (!candidates.length) return `<span><strong>-</strong>${label}</span>`;
  const best = candidates.reduce((winner, item) => (item[metric] > winner[metric] ? item : winner), candidates[0]);
  const unit = metric === "orr" ? "%" : " mo";
  const value = metric === "orr" ? best.orrText : best[`${metric}Text`];
  return `<span><strong>${escapeHtml(value || `${best[metric]}${unit}`)}</strong>${escapeHtml(label)}: ${escapeHtml(best.regimen)}</span>`;
}

function renderCompareSummary(selected) {
  if (!selected.length) {
    els.compareSummary.innerHTML = "";
    return;
  }
  const rwe = selected.filter(isRealWorld).length;
  const trials = selected.length - rwe;
  els.compareSummary.innerHTML = `
    ${bestMetric(selected, "orr", "highest ORR")}
    ${bestMetric(selected, "pfs", "longest PFS")}
    ${bestMetric(selected, "os", "longest OS")}
    <span><strong>${trials}/${rwe}</strong>trial/RWE mix</span>
  `;
}

function compareMetricCell(item, metric, label) {
  const text = metric === "orr" ? item.orrText : item[`${metric}Text`];
  const value = item[metric];
  const max = metric === "orr" ? 100 : metricScale(item, metric);
  const width = metric === "orr" && typeof value === "number" ? value : metricWidth(value, text, max);
  const isScaled = !isEffectEstimate(text) && typeof value === "number" && (metric === "orr" || isMonthMetric(item, metric) || isPercentMetric(item, metric));
  return `
    <td>
      <strong>${escapeHtml(text || "NR")}</strong>
      ${isScaled ? `<div class="compare-bar"><i style="width:${Math.max(4, Math.min(100, width))}%"></i></div>` : `<span class="compare-effect">${escapeHtml(isEffectEstimate(text) ? cleanedEffectText(text, label) : "NR")}</span>`}
    </td>
  `;
}

function renderCompareTable(selected) {
  if (!selected.length) {
    els.compareItems.innerHTML = "";
    return;
  }

  els.compareItems.innerHTML = `
    <table class="compare-table">
      <thead>
        <tr>
          <th>Regimen</th>
          <th>Context</th>
          <th>Evidence</th>
          <th>N</th>
          <th>ORR</th>
          <th>PFS</th>
          <th>OS</th>
          <th>DOR</th>
          <th>Ref</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        ${selected
          .map((item) => {
            const ref = referenceFor(item);
            return `
              <tr>
                <td><strong>${escapeHtml(item.regimen)}</strong><span>${escapeHtml(item.trial || ref.label)}</span></td>
                <td>${escapeHtml(item.disease)}<span>${escapeHtml(item.subtype)} | ${escapeHtml(item.line)}</span></td>
                <td>${escapeHtml(sourceBucket(item))}<span>${escapeHtml(item.design || item.sourceType)}</span></td>
                <td>${escapeHtml(item.n)}</td>
                ${compareMetricCell(item, "orr", "ORR")}
                ${compareMetricCell(item, "pfs", item.pfsLabel || "PFS")}
                ${compareMetricCell(item, "os", item.osLabel || "OS")}
                ${compareMetricCell(item, "dor", item.dorLabel || "DOR")}
                <td><a href="${escapeHtml(ref.url)}" target="_blank" rel="noreferrer">PMID ${escapeHtml(ref.pmid || "")}</a></td>
                <td><button class="remove-compare" type="button" data-id="${escapeHtml(item.id)}">Remove</button></td>
              </tr>
            `;
          })
          .join("")}
      </tbody>
    </table>
  `;

  els.compareItems.querySelectorAll(".remove-compare").forEach((button) => {
    button.addEventListener("click", () => toggleCompare(button.dataset.id));
  });
}

function compareClipboardText() {
  const selected = RECORDS.filter((item) => state.compare.has(item.id));
  return selected
    .map((item) => {
      const ref = referenceFor(item);
      return [
        item.regimen,
        item.disease,
        item.subtype,
        item.line,
        sourceBucket(item),
        `N=${item.n}`,
        compareText(item),
        `PMID ${ref.pmid}`
      ].join("\t");
    })
    .join("\n");
}

function setView(view) {
  state.view = view;
  els.cardsView.classList.toggle("hidden", view !== "cards");
  els.labView.classList.toggle("hidden", view !== "lab");
  els.sequenceView.classList.toggle("hidden", view !== "sequence");
  els.matrixView.classList.toggle("hidden", view !== "matrix");
  els.tableView.classList.toggle("hidden", view !== "table");
  Object.entries(viewButtons).forEach(([key, button]) => {
    button.classList.toggle("active", key === view);
  });
}

function render() {
  initializeFilters();
  const records = filteredRecords();
  updateStats(records);
  renderCards(records);
  renderTable(records);
  renderLab(records);
  renderSequence(records);
  renderMatrix(records);
  renderReferences(records);
  renderCompareTray();
  setView(state.view);
}

els.searchInput.addEventListener("input", (event) => {
  state.search = event.target.value;
  render();
});

els.subtypeSelect.addEventListener("change", (event) => {
  state.subtype = event.target.value;
  state.biomarker = "All";
  render();
});

els.biomarkerSelect.addEventListener("change", (event) => {
  state.biomarker = event.target.value;
  render();
});

els.sortSelect.addEventListener("change", (event) => {
  state.sort = event.target.value;
  render();
});

els.clearFilters.addEventListener("click", () => {
  state.disease = "All";
  state.setting = "All";
  state.line = "All";
  state.source = "All";
  state.className = "All";
  state.subtype = "All";
  state.biomarker = "All";
  state.sort = "pathway";
  state.search = "";
  els.searchInput.value = "";
  els.sortSelect.value = "pathway";
  render();
});

els.clearCompare.addEventListener("click", () => {
  state.compare.clear();
  render();
});

if (els.copyCompare) {
  els.copyCompare.addEventListener("click", async () => {
    const text = compareClipboardText();
    try {
      await navigator.clipboard.writeText(text);
      els.copyCompare.textContent = "Copied";
      window.setTimeout(() => {
        els.copyCompare.textContent = "Copy";
      }, 1200);
    } catch {
      els.copyCompare.textContent = "Copy failed";
      window.setTimeout(() => {
        els.copyCompare.textContent = "Copy";
      }, 1200);
    }
  });
}

Object.entries(viewButtons).forEach(([view, button]) => {
  button.addEventListener("click", () => {
    setView(view);
  });
});

initializeFilters();
render();
