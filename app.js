const state = {
  group: "All",
  cancer: "All",
  line: "All",
  evidence: "All",
  subtype: "All",
  search: "",
  view: "cards",
  compare: new Set()
};

const cancerFilters = document.querySelector("#cancerFilters");
const groupFilters = document.querySelector("#groupFilters");
const lineFilters = document.querySelector("#lineFilters");
const evidenceFilters = document.querySelector("#evidenceFilters");
const subtypeSelect = document.querySelector("#subtypeSelect");
const searchInput = document.querySelector("#searchInput");
const clearFilters = document.querySelector("#clearFilters");
const cardsView = document.querySelector("#cardsView");
const tableView = document.querySelector("#tableView");
const coverageView = document.querySelector("#coverageView");
const evidenceTable = document.querySelector("#evidenceTable");
const coverageMap = document.querySelector("#coverageMap");
const referenceList = document.querySelector("#referenceList");
const compareTray = document.querySelector("#compareTray");
const compareCount = document.querySelector("#compareCount");
const compareItems = document.querySelector("#compareItems");
const clearCompare = document.querySelector("#clearCompare");

const viewButtons = {
  cards: document.querySelector("#cardViewButton"),
  table: document.querySelector("#tableViewButton"),
  coverage: document.querySelector("#coverageViewButton")
};

const maxMetric = {
  pfs: Math.max(...EVIDENCE.filter((item) => item.pfsUnit !== "%").map((item) => item.pfs || 0), 1),
  os: Math.max(...EVIDENCE.filter((item) => item.osUnit !== "%").map((item) => item.os || 0), 1),
  dor: Math.max(...EVIDENCE.filter((item) => item.dorUnit !== "%").map((item) => item.dor || 0), 1)
};

let activeMaxMetric = { ...maxMetric };

function unique(values) {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
}

function escapeAttr(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function regulatoryStatus(item) {
  if (typeof getRegulatoryStatus === "function") return getRegulatoryStatus(item);
  return {
    agencies: [],
    checkedLabel: "not checked",
    note: "Regulatory layer is not loaded.",
    sources: {}
  };
}

function renderRegulatoryBadges(item) {
  const status = regulatoryStatus(item);
  const title = escapeAttr(`${status.note} Checked ${status.checkedLabel}.`);
  if (!status.agencies.length) {
    return `<span class="reg-none" title="${title}">Checked: no FDA/EMA/NICE</span>`;
  }

  return `
    <span class="reg-badges" aria-label="Regulatory badges">
      ${status.agencies
        .map((agency) => {
          const url = status.sources[agency] || "#";
          return `<a class="reg-badge ${agency.toLowerCase()}" href="${url}" target="_blank" rel="noreferrer" title="${title}">${agency}</a>`;
        })
        .join("")}
    </span>
  `;
}

function makeChip(label, value, active, onClick) {
  const button = document.createElement("button");
  button.className = `chip${active ? " active" : ""}`;
  button.type = "button";
  button.textContent = label;
  button.addEventListener("click", () => onClick(value));
  return button;
}

function initializeFilters() {
  renderChipGroup(groupFilters, ["All", ...unique(EVIDENCE.map((item) => tumorGroup(item)))], state.group, (value) => {
    state.group = value;
    state.cancer = "All";
    state.subtype = "All";
    syncSubtypeOptions();
    render();
  });

  const cancerSource = state.group === "All" ? EVIDENCE : EVIDENCE.filter((item) => tumorGroup(item) === state.group);
  renderChipGroup(cancerFilters, ["All", ...unique(cancerSource.map((item) => item.cancer))], state.cancer, (value) => {
    state.cancer = value;
    state.subtype = "All";
    syncSubtypeOptions();
    render();
  });

  const lineValues = ["All", ...unique(EVIDENCE.map((item) => item.line)).sort((a, b) => lineRank(a) - lineRank(b))];
  renderChipGroup(lineFilters, lineValues, state.line, (value) => {
    state.line = value;
    render();
  });

  renderChipGroup(evidenceFilters, ["All", ...unique(EVIDENCE.map((item) => item.evidence))], state.evidence, (value) => {
    state.evidence = value;
    render();
  });

  syncSubtypeOptions();
}

function renderChipGroup(target, values, active, onClick) {
  target.replaceChildren();
  values.forEach((value) => {
    target.appendChild(makeChip(value, value, value === active, onClick));
  });
}

function syncSubtypeOptions() {
  const source = EVIDENCE.filter((item) => {
    return (state.group === "All" || tumorGroup(item) === state.group) && (state.cancer === "All" || item.cancer === state.cancer);
  });
  const subtypes = ["All", ...unique(source.map((item) => item.subtype))];
  subtypeSelect.replaceChildren();
  subtypes.forEach((subtype) => {
    const option = document.createElement("option");
    option.value = subtype;
    option.textContent = subtype;
    subtypeSelect.appendChild(option);
  });
  subtypeSelect.value = subtypes.includes(state.subtype) ? state.subtype : "All";
  state.subtype = subtypeSelect.value;
}

function filteredRecords() {
  const search = state.search.trim().toLowerCase();
  return EVIDENCE.filter((item) => {
    const regulatory = regulatoryStatus(item);
    const haystack = [
      item.cancer,
      item.disease,
      item.subtype,
      item.biomarker,
      item.line,
      item.regimen,
      item.trial,
      item.population,
      item.note,
      regulatory.agencies.join(" "),
      regulatory.note,
      REFERENCES[item.ref]?.label || ""
    ]
      .join(" ")
      .toLowerCase();

    return (
      (state.cancer === "All" || item.cancer === state.cancer) &&
      (state.group === "All" || tumorGroup(item) === state.group) &&
      (state.line === "All" || item.line === state.line) &&
      (state.evidence === "All" || item.evidence === state.evidence) &&
      (state.subtype === "All" || item.subtype === state.subtype) &&
      (!search || haystack.includes(search))
    );
  }).sort((a, b) => {
    const cancer = a.cancer.localeCompare(b.cancer);
    if (cancer) return cancer;
    const subtype = a.subtype.localeCompare(b.subtype);
    if (subtype) return subtype;
    return lineRank(a.line) - lineRank(b.line);
  });
}

function lineRank(line) {
  const ranks = {
    "1L": 1,
    "1L/2L": 1.5,
    "1L/any": 1.6,
    "2L": 2,
    "2L/3L+": 2.5,
    "2L+": 3,
    "3L+": 4,
    Maintenance: 4.5,
    Consolidation: 5,
    "Post-CRT": 5.5,
    Adjuvant: 6,
    Neoadjuvant: 6.5
  };
  return ranks[line] || 99;
}

function cancerClass(cancer) {
  return cancer.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

function tumorGroup(item) {
  if (item.group) return item.group;
  const cancer = item.cancer;
  const groups = {
    Lung: "Thoracic",
    Mesothelioma: "Thoracic",
    Melanoma: "Skin",
    "Non-melanoma skin": "Skin",
    Kidney: "Genitourinary",
    Urothelial: "Genitourinary",
    Prostate: "Genitourinary",
    "Germ cell": "Genitourinary",
    Breast: "Breast/GYN",
    Ovarian: "Breast/GYN",
    Endometrial: "Breast/GYN",
    Cervical: "Breast/GYN",
    Colorectal: "GI",
    Gastric: "GI",
    Esophageal: "GI",
    Pancreatic: "GI",
    Biliary: "GI",
    Liver: "GI",
    "Head and neck": "Head/Neck",
    Thyroid: "Endocrine/NET",
    Neuroendocrine: "Endocrine/NET",
    GIST: "Sarcoma/GIST",
    Sarcoma: "Sarcoma/GIST",
    CNS: "CNS",
    "Tumor-agnostic": "Tumor-agnostic"
  };
  return groups[cancer] || "Other";
}

function groupColor(item) {
  const colors = {
    Thoracic: "#2563eb",
    Skin: "#be123c",
    Genitourinary: "#15803d",
    "Breast/GYN": "#c026d3",
    GI: "#b45309",
    "Head/Neck": "#0f766e",
    "Endocrine/NET": "#7c3aed",
    "Sarcoma/GIST": "#a16207",
    CNS: "#475569",
    "Tumor-agnostic": "#0891b2",
    Other: "#64748b"
  };
  return colors[tumorGroup(item)] || colors.Other;
}

function metricWidth(value, metric, unit) {
  if (value === null || value === undefined) return 0;
  if (metric === "orr" || unit === "%") return Math.max(3, Math.min(100, value));
  return Math.max(3, Math.min(100, (value / activeMaxMetric[metric]) * 100));
}

function updateActiveScales(records) {
  activeMaxMetric = {
    pfs: Math.max(...records.filter((item) => item.pfsUnit !== "%").map((item) => item.pfs || 0), 1),
    os: Math.max(...records.filter((item) => item.osUnit !== "%").map((item) => item.os || 0), 1),
    dor: Math.max(...records.filter((item) => item.dorUnit !== "%").map((item) => item.dor || 0), 1)
  };
}

function metricBlock(label, valueText, value, metric, unit) {
  const block = document.createElement("div");
  block.className = `metric ${metric === "orr" ? "response-metric" : "duration-metric"}`;
  const width = metricWidth(value, metric, unit);
  if (metric === "orr") {
    const degree = Math.round((width / 100) * 360);
    block.innerHTML = `
      <div class="metric-label"><span>${label}</span><span>${unit || "%"}</span></div>
      <div class="response-ring" style="--degree:${degree}deg">
        <span>${valueText}</span>
      </div>
    `;
  } else {
    block.innerHTML = `
      <div class="metric-label"><span>${label}</span><span>${unit || "mo"}</span></div>
      <span class="metric-value">${valueText}</span>
      <div class="duration-rail"><div class="duration-fill ${metric}" style="width:${width}%"></div></div>
    `;
  }
  return block;
}

function renderCards(records) {
  cardsView.replaceChildren();

  if (!records.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "No records match those filters yet. Clear filters or add more evidence rows in data.js.";
    cardsView.appendChild(empty);
    return;
  }

  records.forEach((item) => {
    const ref = REFERENCES[item.ref];
    const card = document.createElement("article");
    card.className = `evidence-card ${cancerClass(item.cancer)}`;
    card.style.setProperty("--accent", groupColor(item));
    card.innerHTML = `
      <div class="card-topline">
        <span class="tag">${item.cancer}</span>
        <span class="tag soft">${item.disease}</span>
        <span class="tag soft">${item.line}</span>
        <span class="tag soft">${item.evidence}</span>
        ${item.status ? `<span class="tag status">${item.status}</span>` : ""}
        ${renderRegulatoryBadges(item)}
      </div>
      <div class="card-title">
        <h3>${item.regimen}</h3>
        <p>${item.subtype} - ${item.biomarker}</p>
      </div>
    `;

    const metrics = document.createElement("div");
    metrics.className = "metric-grid";
    metrics.append(
      metricBlock(item.orrLabel || "ORR", item.orrText, item.orr, "orr", item.orrUnit),
      metricBlock(item.pfsLabel || "PFS", item.pfsText, item.pfs, "pfs", item.pfsUnit),
      metricBlock(item.osLabel || "OS", item.osText, item.os, "os", item.osUnit)
    );
    if (item.dorText) metrics.appendChild(metricBlock(item.dorLabel || "DOR", item.dorText, item.dor, "dor", item.dorUnit));
    card.appendChild(metrics);

    const context = document.createElement("div");
    context.className = "context-line";
    context.innerHTML = `
      <span><strong>${item.trial}</strong> - ${item.phase}; n=${item.n}</span>
      <span>${item.population}</span>
      <span>${item.note}</span>
    `;
    card.appendChild(context);

    const actions = document.createElement("div");
    actions.className = "card-actions";
    actions.innerHTML = `<a class="ref-link" href="${ref.url}" target="_blank" rel="noreferrer">${ref.label}</a>`;
    const compare = document.createElement("button");
    compare.type = "button";
    compare.className = `compare-button${state.compare.has(item.id) ? " selected" : ""}`;
    compare.textContent = state.compare.has(item.id) ? "Selected" : "Compare";
    compare.addEventListener("click", () => toggleCompare(item.id));
    actions.appendChild(compare);
    card.appendChild(actions);

    cardsView.appendChild(card);
  });
}

function renderTable(records) {
  evidenceTable.replaceChildren();
  records.forEach((item) => {
    const ref = REFERENCES[item.ref];
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${item.cancer}<br><span class="muted">${item.disease}</span></td>
      <td><strong>${item.subtype}</strong><br>${item.biomarker}</td>
      <td>${item.line}</td>
      <td>${item.regimen}</td>
      <td>${item.trial}<br><span class="muted">${item.phase}; n=${item.n}</span></td>
      <td>${item.orrText}</td>
      <td>${item.pfsLabel || "PFS"}: ${item.pfsText}</td>
      <td>${item.osLabel || "OS"}: ${item.osText}</td>
      <td>${item.dorText ? `${item.dorLabel || "DOR"}: ${item.dorText}` : "NA"}</td>
      <td>${renderRegulatoryBadges(item)}</td>
      <td><a href="${ref.url}" target="_blank" rel="noreferrer">${ref.label}</a></td>
    `;
    evidenceTable.appendChild(row);
  });
}

function renderCoverage(records) {
  coverageMap.replaceChildren();
  const lines = unique(records.map((item) => item.line)).sort((a, b) => lineRank(a) - lineRank(b));
  const groups = unique(records.map((item) => `${item.cancer} - ${item.subtype}`));

  const header = document.createElement("div");
  header.className = "coverage-row";
  header.style.setProperty("--line-count", lines.length);
  header.innerHTML = `<div class="coverage-name">Subtype</div>${lines.map((line) => `<div class="coverage-name">${line}</div>`).join("")}`;
  coverageMap.appendChild(header);

  groups.forEach((group) => {
    const row = document.createElement("div");
    row.className = "coverage-row";
    row.style.setProperty("--line-count", lines.length);
    const [cancer, ...subtypeParts] = group.split(" - ");
    const subtype = subtypeParts.join(" - ");
    const counts = lines.map((line) => {
      const count = records.filter((item) => item.cancer === cancer && item.subtype === subtype && item.line === line).length;
      return `<div class="coverage-cell${count ? " has-data" : ""}">${count || "-"}</div>`;
    });
    row.innerHTML = `<div class="coverage-name">${group}</div>${counts.join("")}`;
    coverageMap.appendChild(row);
  });
}

function renderReferences(records) {
  const refs = unique(records.map((item) => item.ref));
  referenceList.replaceChildren();
  refs.forEach((key) => {
    const ref = REFERENCES[key];
    const card = document.createElement("article");
    card.className = "reference-card";
    const linkedCount = records.filter((item) => item.ref === key).length;
    card.innerHTML = `
      <strong><a href="${ref.url}" target="_blank" rel="noreferrer">${ref.label}</a></strong>
      <span>${ref.type} - PMID ${ref.pmid || "pending"} - ${linkedCount} visible record${linkedCount === 1 ? "" : "s"}</span>
      <span>${ref.note}</span>
    `;
    referenceList.appendChild(card);
  });
}

function updateStats(records) {
  const subtypes = unique(records.map((item) => `${item.cancer}:${item.subtype}`));
  const refs = unique(records.map((item) => item.ref));
  const pfsValues = records.map((item) => item.pfs).filter((value) => typeof value === "number");
  const bestPfs = pfsValues.length ? `${Math.max(...pfsValues).toFixed(1)} mo` : "-";

  document.querySelector("#entryCount").textContent = records.length;
  document.querySelector("#subtypeCount").textContent = subtypes.length;
  document.querySelector("#referenceCount").textContent = refs.length;
  document.querySelector("#bestPfs").textContent = bestPfs;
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
  const selected = EVIDENCE.filter((item) => state.compare.has(item.id));
  compareTray.hidden = selected.length === 0;
  compareCount.textContent = `${selected.length} selected`;
  compareItems.replaceChildren();
  selected.forEach((item) => {
    const mini = document.createElement("div");
    mini.className = "compare-mini";
    mini.innerHTML = `
      <strong>${item.regimen}</strong>
      <span>${item.subtype} | ${item.line}</span>
      <span>${item.orrLabel || "ORR"} ${item.orrText} | ${item.pfsLabel || "PFS"} ${item.pfsText} | ${item.osLabel || "OS"} ${item.osText}${item.dorText ? ` | ${item.dorLabel || "DOR"} ${item.dorText}` : ""}</span>
    `;
    compareItems.appendChild(mini);
  });
}

function setView(view) {
  state.view = view;
  cardsView.classList.toggle("hidden", view !== "cards");
  tableView.classList.toggle("hidden", view !== "table");
  coverageView.classList.toggle("hidden", view !== "coverage");
  Object.entries(viewButtons).forEach(([key, button]) => {
    button.classList.toggle("active", key === view);
  });
}

function render() {
  const records = filteredRecords();
  updateActiveScales(records);
  initializeFilters();
  updateStats(records);
  renderCards(records);
  renderTable(records);
  renderCoverage(records);
  renderReferences(records);
  renderCompareTray();
  setView(state.view);
}

searchInput.addEventListener("input", (event) => {
  state.search = event.target.value;
  render();
});

subtypeSelect.addEventListener("change", (event) => {
  state.subtype = event.target.value;
  render();
});

clearFilters.addEventListener("click", () => {
  state.group = "All";
  state.cancer = "All";
  state.line = "All";
  state.evidence = "All";
  state.subtype = "All";
  state.search = "";
  searchInput.value = "";
  render();
});

clearCompare.addEventListener("click", () => {
  state.compare.clear();
  render();
});

Object.entries(viewButtons).forEach(([view, button]) => {
  button.addEventListener("click", () => {
    setView(view);
  });
});

initializeFilters();
render();
