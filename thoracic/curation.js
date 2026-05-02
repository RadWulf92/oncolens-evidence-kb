const parentEvidence = typeof EVIDENCE !== "undefined" ? EVIDENCE : [];
const rweEvidence = typeof THORACIC_RWE !== "undefined" ? THORACIC_RWE : [];
const baseReferences = typeof REFERENCES !== "undefined" ? REFERENCES : {};
const rweReferences = typeof THORACIC_REFERENCES !== "undefined" ? THORACIC_REFERENCES : {};
const referenceAdditions = typeof THORACIC_REFERENCE_ADDITIONS !== "undefined" ? THORACIC_REFERENCE_ADDITIONS : {};
const referencePatches = typeof THORACIC_REFERENCE_PATCHES !== "undefined" ? THORACIC_REFERENCE_PATCHES : {};
const recordPatches = typeof THORACIC_RECORD_PATCHES !== "undefined" ? THORACIC_RECORD_PATCHES : {};
const recordAdditions = typeof THORACIC_RECORD_ADDITIONS !== "undefined" ? THORACIC_RECORD_ADDITIONS : [];

const references = { ...baseReferences, ...rweReferences, ...referenceAdditions };
Object.entries(referencePatches).forEach(([key, patch]) => {
  references[key] = { ...(references[key] || {}), ...patch };
});

const els = {
  recordSearch: document.querySelector("#recordSearch"),
  recordSelect: document.querySelector("#recordSelect"),
  loadSelected: document.querySelector("#loadSelected"),
  buildPatch: document.querySelector("#buildPatch"),
  copyPatch: document.querySelector("#copyPatch"),
  currentRecord: document.querySelector("#currentRecord"),
  patchOutput: document.querySelector("#patchOutput"),
  pubmedLink: document.querySelector("#pubmedLink"),
  fields: {
    recordId: document.querySelector("#recordId"),
    refKey: document.querySelector("#refKey"),
    refs: document.querySelector("#refs"),
    pmid: document.querySelector("#pmid"),
    refLabel: document.querySelector("#refLabel"),
    refType: document.querySelector("#refType"),
    orr: document.querySelector("#orr"),
    orrText: document.querySelector("#orrText"),
    pfs: document.querySelector("#pfs"),
    pfsText: document.querySelector("#pfsText"),
    pfsLabel: document.querySelector("#pfsLabel"),
    pfsUnit: document.querySelector("#pfsUnit"),
    os: document.querySelector("#os"),
    osText: document.querySelector("#osText"),
    dor: document.querySelector("#dor"),
    dorText: document.querySelector("#dorText"),
    dorLabel: document.querySelector("#dorLabel"),
    dorUnit: document.querySelector("#dorUnit"),
    recordNote: document.querySelector("#recordNote"),
    refNote: document.querySelector("#refNote")
  }
};

function textBlob(item) {
  return [
    item.id,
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
    item.class,
    item.ref,
    ...(Array.isArray(item.refs) ? item.refs : [])
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function isThoracicRecord(item) {
  const text = textBlob(item);
  const cancer = String(item.cancer || "").toLowerCase();
  return cancer === "lung" || cancer === "mesothelioma" || /nsclc|sclc|mesothelioma|thym|thoracic|pulmonary|lung net/.test(text);
}

function inferDisease(item) {
  const text = textBlob(item);
  if (/\bnsclc\b|non-small cell/.test(text)) return "NSCLC";
  if (/\bsclc\b|small cell lung/.test(text)) return "SCLC";
  if (/mesothelioma/.test(text)) return "Mesothelioma";
  if (/thym/.test(text)) return "Thymic epithelial tumours";
  if (/carcinoid|thoracic net|lung net|bronchial net|pulmonary nen|neuroendocrine/.test(text)) return "Thoracic NET";
  return item.cancer || "Thoracic malignancy";
}

function normalizeSourceType(item, origin) {
  if (item.sourceType) return item.sourceType;
  return origin === "trial" ? "Prospective trial" : "Real-world";
}

function recordId(item, origin, index) {
  return item.id || `${origin}-${index}`;
}

function normalizeRecord(item, origin, index) {
  const id = recordId(item, origin, index);
  const patch = recordPatches[id] || {};
  const record = { ...item, id, ...patch };
  record.disease = record.disease || inferDisease(record);
  record.sourceType = normalizeSourceType(record, origin);
  record.display = [
    record.regimen || "Unnamed regimen",
    record.trial || references[record.ref]?.label || "No source label",
    record.disease,
    record.subtype,
    record.line
  ]
    .filter(Boolean)
    .join(" | ");
  record.searchBlob = `${textBlob(record)} ${record.display}`.toLowerCase();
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

const records = deDuplicate([
  ...rweEvidence.map((item, index) => normalizeRecord(item, "rwe", index)),
  ...recordAdditions.map((item, index) => normalizeRecord(item, "curated", index)),
  ...parentEvidence.filter(isThoracicRecord).map((item, index) => normalizeRecord(item, "trial", index))
]).sort((a, b) => a.display.localeCompare(b.display));

function selectedRecord() {
  return records.find((record) => record.id === els.recordSelect.value) || records[0];
}

function displayReference(record) {
  const keys = Array.isArray(record.refs) ? record.refs : [record.ref].filter(Boolean);
  return keys
    .map((key) => {
      const ref = references[key];
      if (!ref) return `${key}: missing metadata`;
      return `${key}: ${ref.label || "Reference"} | PMID ${ref.pmid || ""}`;
    })
    .join("\n");
}

function value(field) {
  return els.fields[field].value.trim();
}

function numberValue(field) {
  const raw = value(field);
  if (!raw) return undefined;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function quote(valueToQuote) {
  return JSON.stringify(valueToQuote);
}

function patchLine(key, valueToWrite) {
  if (valueToWrite === undefined || valueToWrite === "") return "";
  if (valueToWrite === null) return `    ${key}: null,`;
  return typeof valueToWrite === "number"
    ? `    ${key}: ${valueToWrite},`
    : `    ${key}: ${quote(valueToWrite)},`;
}

function refKeyFromLabel(label, pmid) {
  const base = label || `pubmed ${pmid || "reference"}`;
  return base
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(" ")
    .slice(0, 5)
    .map((word, index) => (index === 0 ? word : word.charAt(0).toUpperCase() + word.slice(1)))
    .join("") || `pubmed${pmid}`;
}

function pmidUrl(pmid) {
  return pmid ? `https://pubmed.ncbi.nlm.nih.gov/${pmid}/` : "https://pubmed.ncbi.nlm.nih.gov/";
}

function renderRecordList() {
  const search = els.recordSearch.value.trim().toLowerCase();
  const filtered = records.filter((record) => !search || record.searchBlob.includes(search));
  const current = els.recordSelect.value;
  els.recordSelect.replaceChildren();
  filtered.forEach((record) => {
    const option = document.createElement("option");
    option.value = record.id;
    option.textContent = record.display;
    option.selected = record.id === current;
    els.recordSelect.appendChild(option);
  });
  if (!els.recordSelect.value && filtered[0]) {
    els.recordSelect.value = filtered[0].id;
  }
  loadRecord();
}

function loadRecord() {
  const record = selectedRecord();
  if (!record) return;
  els.fields.recordId.value = record.id || "";
  els.fields.refKey.value = record.ref || "";
  els.fields.refs.value = Array.isArray(record.refs) ? record.refs.join(", ") : record.ref || "";
  els.fields.orr.value = typeof record.orr === "number" ? record.orr : "";
  els.fields.orrText.value = record.orrText || "";
  els.fields.pfs.value = typeof record.pfs === "number" ? record.pfs : "";
  els.fields.pfsText.value = record.pfsText || "";
  els.fields.pfsLabel.value = record.pfsLabel || "PFS";
  els.fields.pfsUnit.value = record.pfsUnit || "mo";
  els.fields.os.value = typeof record.os === "number" ? record.os : "";
  els.fields.osText.value = record.osText || "";
  els.fields.dor.value = typeof record.dor === "number" ? record.dor : "";
  els.fields.dorText.value = record.dorText || "";
  els.fields.dorLabel.value = record.dorLabel || "DOR";
  els.fields.dorUnit.value = record.dorUnit || "mo";
  els.fields.recordNote.value = record.note || "";
  const ref = references[record.ref] || {};
  els.fields.pmid.value = ref.pmid || "";
  els.fields.refLabel.value = ref.label || "";
  els.fields.refType.value = ref.type || "";
  els.fields.refNote.value = ref.note || "";
  els.pubmedLink.href = pmidUrl(ref.pmid);
  els.currentRecord.textContent = JSON.stringify(
    {
      id: record.id,
      display: record.display,
      context: {
        disease: record.disease,
        subtype: record.subtype,
        biomarker: record.biomarker,
        setting: record.setting,
        line: record.line
      },
      endpoints: {
        orr: record.orrText || record.orr,
        pfs: record.pfsText || record.pfs,
        os: record.osText || record.os,
        dor: record.dorText || record.dor
      },
      references: displayReference(record),
      note: record.note
    },
    null,
    2
  );
}

function buildReferenceSnippet(refKey) {
  const pmid = value("pmid");
  const label = value("refLabel");
  if (!pmid && !label) return "";
  const key = refKey || refKeyFromLabel(label, pmid);
  return `  ${key}: {\n`
    + `    label: ${quote(label || `PubMed ${pmid}`)},\n`
    + `    pmid: ${quote(pmid)},\n`
    + `    type: ${quote(value("refType") || "Publication")},\n`
    + `    url: ${quote(pmidUrl(pmid))},\n`
    + `    note: ${quote(value("refNote"))}\n`
    + "  }";
}

function buildRecordPatchSnippet(primaryRefKey) {
  const refs = value("refs")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  const lines = [
    `  ${quote(value("recordId"))}: {`,
    patchLine("ref", primaryRefKey || value("refKey")),
    refs.length ? `    refs: [${refs.map(quote).join(", ")}],` : "",
    patchLine("orr", numberValue("orr")),
    patchLine("orrText", value("orrText")),
    patchLine("pfs", numberValue("pfs")),
    patchLine("pfsText", value("pfsText")),
    patchLine("pfsLabel", value("pfsLabel")),
    patchLine("pfsUnit", value("pfsUnit")),
    patchLine("os", numberValue("os")),
    patchLine("osText", value("osText")),
    patchLine("dor", numberValue("dor")),
    patchLine("dorText", value("dorText")),
    patchLine("dorLabel", value("dorLabel")),
    patchLine("dorUnit", value("dorUnit")),
    patchLine("note", value("recordNote")),
    "  }"
  ].filter(Boolean);
  return lines.join("\n");
}

function buildPatch() {
  const requestedReferenceKey = value("refKey") || (value("pmid") || value("refLabel")
    ? refKeyFromLabel(value("refLabel"), value("pmid"))
    : "");
  const shouldAddReference = requestedReferenceKey && !references[requestedReferenceKey] && (value("pmid") || value("refLabel"));
  const referenceSnippet = shouldAddReference ? buildReferenceSnippet(requestedReferenceKey) : "";
  const recordSnippet = buildRecordPatchSnippet(requestedReferenceKey);
  const parts = [];
  if (referenceSnippet) {
    parts.push(`// Add inside THORACIC_REFERENCE_ADDITIONS\n${referenceSnippet},`);
  }
  parts.push(`// Add or replace inside THORACIC_RECORD_PATCHES\n${recordSnippet},`);
  els.patchOutput.value = parts.join("\n\n");
  if (value("pmid")) els.pubmedLink.href = pmidUrl(value("pmid"));
}

els.recordSearch.addEventListener("input", renderRecordList);
els.recordSelect.addEventListener("change", loadRecord);
els.loadSelected.addEventListener("click", loadRecord);
els.buildPatch.addEventListener("click", buildPatch);
els.copyPatch.addEventListener("click", async () => {
  if (!els.patchOutput.value) buildPatch();
  try {
    await navigator.clipboard.writeText(els.patchOutput.value);
    els.copyPatch.textContent = "Copied";
  } catch {
    els.patchOutput.focus();
    els.patchOutput.select();
    els.copyPatch.textContent = "Text selected";
  }
  window.setTimeout(() => {
    els.copyPatch.textContent = "Copy";
  }, 1200);
});

renderRecordList();
