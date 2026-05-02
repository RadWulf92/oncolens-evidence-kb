// Thoracic atlas curation overlay.
// Edit this file when a trial needs endpoint updates or additional PubMed-linked publications.

const THORACIC_CURATION_CHECKED = "2026-05-02";

const THORACIC_REFERENCE_ADDITIONS = {
  impower110Updated: {
    label: "IMpower110 updated OS analysis",
    pmid: "34265434",
    type: "Phase III update",
    url: "https://pubmed.ncbi.nlm.nih.gov/34265434/",
    note: "Updated OS analysis of atezolizumab versus platinum chemotherapy in treatment-naive PD-L1-selected metastatic NSCLC."
  },
  checkmate227Primary: {
    label: "CheckMate 227 primary OS analysis",
    pmid: "31562796",
    type: "Phase III primary analysis",
    url: "https://pubmed.ncbi.nlm.nih.gov/31562796/",
    note: "Primary publication for nivolumab plus ipilimumab versus chemotherapy in first-line advanced NSCLC."
  },
  empowerLung1FiveYear: {
    label: "EMPOWER-Lung 1 five-year outcomes",
    pmid: "40118215",
    type: "Phase III five-year update",
    url: "https://pubmed.ncbi.nlm.nih.gov/40118215/",
    note: "Five-year cemiplimab monotherapy outcomes in advanced NSCLC with PD-L1 expression of 50% or higher."
  },
  keynote042FiveYear: {
    label: "KEYNOTE-042 five-year update",
    pmid: "36306479",
    type: "Phase III five-year update",
    url: "https://pubmed.ncbi.nlm.nih.gov/36306479/",
    note: "Five-year pembrolizumab monotherapy update in first-line PD-L1 TPS >=1% advanced NSCLC."
  },
  poseidonFiveYear: {
    label: "POSEIDON five-year OS update",
    pmid: "39243945",
    type: "Phase III five-year update",
    url: "https://pubmed.ncbi.nlm.nih.gov/39243945/",
    note: "Five-year OS update for tremelimumab plus durvalumab and chemotherapy in metastatic NSCLC."
  },
  remoraLongTerm: {
    label: "REMORA long-term follow-up",
    pmid: "38626709",
    type: "Phase II long-term update",
    url: "https://pubmed.ncbi.nlm.nih.gov/38626709/",
    note: "Updated OS and exploratory dose-intensity analysis of lenvatinib in metastatic or recurrent thymic carcinoma."
  },
  checkmate017057FiveYear: {
    label: "CheckMate 017/057 five-year update",
    pmid: "33449799",
    type: "Phase III five-year pooled update",
    url: "https://pubmed.ncbi.nlm.nih.gov/33449799/",
    note: "Five-year pooled outcomes for nivolumab versus docetaxel in previously treated advanced NSCLC."
  }
};

const THORACIC_REFERENCE_PATCHES = {};

const THORACIC_RECORD_PATCHES = {
  "trial-nsclc-1l-atezolizumab-impower110": {
    ref: "impower110Updated",
    refs: ["impower110Updated", "impower110"],
    orr: 40.2,
    orrText: "40.2% vs 28.6%",
    pfs: 7.3,
    pfsText: "7.3 vs 5.5 mo",
    os: 20.2,
    osText: "20.2 vs 14.7 mo",
    dor: 38.9,
    dorText: "38.9 vs 8.3 mo",
    note: "High PD-L1 EGFR/ALK-wild-type subgroup. Updated OS analysis is shown; primary approval analysis reported OS 20.2 vs 13.1 mo and PFS 8.1 vs 5.0 mo."
  },
  "trial-nsclc-1l-nivo-ipi-checkmate227": {
    ref: "checkmate227FiveYear",
    refs: ["checkmate227FiveYear", "checkmate227Primary"],
    orr: 36,
    orrText: "36% vs 30%",
    pfs: 5.1,
    pfsText: "5.1 vs 5.6 mo",
    os: 17.1,
    osText: "17.1 vs 14.9 mo",
    dor: 24.5,
    dorText: "24.5 vs 6.7 mo",
    note: "PD-L1 >=1% population: median OS/PFS/ORR from primary analysis; DOR and 5-year OS context from the 5-year update (5-year OS 24% vs 14%)."
  },
  "trial-nsclc-1l-cemiplimab-empowerlung1": {
    ref: "empowerLung1FiveYear",
    refs: ["empowerLung1FiveYear", "empowerLung1"],
    orr: 46.5,
    orrText: "46.5% vs 20.6%",
    pfs: 8.1,
    pfsText: "8.1 vs 5.3 mo",
    os: 26.1,
    osText: "26.1 vs 13.3 mo",
    dor: 24.1,
    dorText: "24.1 vs 5.9 mo",
    note: "Verified PD-L1 >=50% population at five-year follow-up; five-year OS probability was 29.0% vs 15.0%."
  },
  "trial-nsclc-1l-durva-treme-chemo-poseidon": {
    ref: "poseidonFiveYear",
    refs: ["poseidonFiveYear", "poseidon"],
    orr: 39,
    orrText: "39% vs 24%",
    pfs: 6.2,
    pfsText: "6.2 vs 4.8 mo",
    os: 14.0,
    osText: "14.0 vs 11.6 mo",
    dor: null,
    dorText: null,
    note: "Tremelimumab-durvalumab-chemotherapy versus chemotherapy. Five-year update preserved OS benefit; 24-month OS was 32.9% vs 22.1%."
  },
  "trial-nsclc-1l-pembrolizumab-keynote042": {
    ref: "keynote042FiveYear",
    refs: ["keynote042FiveYear", "keynote042"],
    orr: 27.3,
    orrText: "27.3% vs 26.5%",
    pfs: 5.4,
    pfsText: "5.4 vs 6.5 mo",
    os: 16.4,
    osText: "16.4 vs 12.1 mo",
    dor: null,
    dorText: null,
    note: "TPS >=1% population. Five-year OS update shown; PFS and ORR are from the protocol-specified analysis and were not significantly different."
  },
  "trial-nsclc-2l-pembrolizumab-keynote010": {
    orr: 18,
    orrText: "18% vs 9%",
    pfs: 3.9,
    pfsText: "3.9 vs 4.0 mo",
    os: 10.4,
    osText: "10.4 vs 8.5 mo",
    dor: null,
    dorText: "NR vs 6.2 mo",
    note: "TPS >=1% total population, pembrolizumab 2 mg/kg arm versus docetaxel; higher TPS subgroup had larger OS/PFS effect."
  },
  "trial-nsclc-2l-nivolumab-checkmate017057": {
    ref: "checkmate017057FiveYear",
    refs: ["checkmate017057FiveYear", "checkmate017057"],
    orr: 19.7,
    orrText: "19.7% vs 11.2%",
    pfs: 8.0,
    pfsText: "8.0% vs 0%",
    pfsLabel: "5y PFS",
    pfsUnit: "%",
    os: 13.4,
    osText: "13.4% vs 2.6%",
    osLabel: "5y OS",
    osUnit: "%",
    note: "Five-year pooled CheckMate 017/057 update: ORR 19.7% vs 11.2%, 5-year PFS 8.0% vs 0%, and 5-year OS 13.4% vs 2.6%."
  },
  "trial-nsclc-kras-g12c-2l-sotorasib-codebreak200": {
    orr: 28.1,
    orrText: "28.1% vs 13.2%",
    pfs: 5.6,
    pfsText: "5.6 vs 4.5 mo",
    os: 10.6,
    osText: "10.6 vs 11.3 mo",
    dor: 8.6,
    dorText: "8.6 vs 6.8 mo",
    note: "CodeBreaK 200 improved PFS and ORR versus docetaxel; OS was not improved, with crossover and subsequent therapy as relevant context."
  },
  "trial-nsclc-alk-1l-ceritinib-ascend4": {
    orr: 72.5,
    orrText: "72.5% vs 26.7%",
    pfs: 16.6,
    pfsText: "16.6 vs 8.1 mo",
    dor: 23.9,
    dorText: "23.9 vs 11.1 mo",
    note: "BICR-assessed ASCEND-4 endpoints; OS data were immature at the primary publication."
  },
  "lung-alk-1l-alectinib": {
    os: 62.5,
    osText: "62.5% vs 45.5%",
    osLabel: "5y OS",
    osUnit: "%",
    note: "ALEX final update: median PFS 34.8 vs 10.9 mo; median OS was not reached with alectinib and 5-year OS was 62.5% versus 45.5%."
  },
  "lung-alk-1l-lorlatinib": {
    pfs: 60,
    pfsText: "60% vs 8%",
    pfsLabel: "5y PFS",
    pfsUnit: "%",
    os: null,
    osText: "NR/immature",
    note: "CROWN 5-year update: median PFS remained not reached with lorlatinib; 5-year PFS was 60% versus 8% with crizotinib."
  },
  "lung-egfr-common-1l-ami-laz": {
    os: 60,
    osText: "60% vs 51%",
    osLabel: "3y OS",
    osUnit: "%",
    note: "MARIPOSA final OS analysis showed OS HR 0.75 with 3-year OS 60% for amivantamab-lazertinib versus 51% for osimertinib."
  },
  "trial-nsclc-resectable-neoadj-nivolumab-pilot": {
    orr: 45,
    orrText: "45%",
    orrLabel: "MPR",
    pfsText: "NR",
    osText: "NR",
    dor: null,
    dorText: null,
    note: "Pilot preoperative nivolumab study: major pathologic response occurred in 9 of 20 resected tumors; survival endpoints were immature."
  },
  "trial-nsclc-operable-neostar-nivo-chemo": {
    orr: 41.2,
    orrText: "41.2%",
    orrLabel: "MPR",
    pfsText: "NR",
    osText: "NR",
    dor: null,
    dorText: null,
    note: "NEOSTAR chemotherapy-immunotherapy arm: MPR 41.2% in patients without known EGFR/ALK alterations; survival endpoints were immature."
  },
  "trial-nsclc-operable-neostar-ipi-nivo-chemo": {
    orr: 62.5,
    orrText: "62.5%",
    orrLabel: "MPR",
    pfsText: "NR",
    osText: "NR",
    dor: null,
    dorText: null,
    note: "NEOSTAR ipilimumab-nivolumab-chemotherapy arm: MPR 62.5% in patients without known EGFR/ALK alterations; survival endpoints were immature."
  },
  "trial-nsclc-resectable-neocoast2-durva-oleclumab-chemo": {
    orr: 20.3,
    orrText: "20.3%",
    orrLabel: "pCR",
    pfsText: "NR",
    osText: "NR",
    dor: 41.9,
    dorText: "41.9%",
    dorLabel: "MPR",
    dorUnit: "%",
    note: "NeoCOAST-2 arm 1: pCR 20.3% and MPR 41.9%; survival endpoints are not mature."
  },
  "trial-nsclc-resectable-neocoast2-durva-monalizumab-chemo": {
    orr: 25.7,
    orrText: "25.7%",
    orrLabel: "pCR",
    pfsText: "NR",
    osText: "NR",
    dor: 50.0,
    dorText: "50.0%",
    dorLabel: "MPR",
    dorUnit: "%",
    note: "NeoCOAST-2 arm 2: pCR 25.7% and MPR 50.0%; survival endpoints are not mature."
  },
  "trial-nsclc-resectable-neocoast2-durva-datodxd-platinum": {
    orr: 35.2,
    orrText: "35.2%",
    orrLabel: "pCR",
    pfsText: "NR",
    osText: "NR",
    dor: 63.0,
    dorText: "63.0%",
    dorLabel: "MPR",
    dorUnit: "%",
    note: "NeoCOAST-2 datopotamab deruxtecan arm: pCR 35.2% and MPR 63.0%; survival endpoints are not mature."
  },
  "trial-nsclc-neoadj-nivo-chemo-checkmate816": {
    orr: 24.0,
    orrText: "24.0% vs 2.2%",
    orrLabel: "pCR",
    dor: 36.9,
    dorText: "36.9% vs 8.9%",
    dorLabel: "MPR",
    dorUnit: "%",
    note: "CheckMate 816: pCR 24.0% versus 2.2%, MPR 36.9% versus 8.9%, EFS 31.6 vs 20.8 mo, and OS HR 0.57."
  },
  "trial-nsclc-periop-durva-chemo-aegean": {
    orr: 17.2,
    orrText: "17.2% vs 4.3%",
    orrLabel: "pCR",
    pfsText: "EFS HR 0.68",
    osText: "NR/immature",
    dor: null,
    dorText: null,
    note: "AEGEAN: pCR 17.2% versus 4.3%; 12-month EFS 73.4% versus 64.5%, with OS still immature."
  },
  "trial-nsclc-periop-nivo-chemo-checkmate77t": {
    orr: 25.3,
    orrText: "25.3% vs 4.7%",
    orrLabel: "pCR",
    dor: 35.4,
    dorText: "35.4% vs 12.1%",
    dorLabel: "MPR",
    dorUnit: "%",
    note: "CheckMate 77T: pCR 25.3% versus 4.7%, MPR 35.4% versus 12.1%, and EFS HR 0.58; OS was immature."
  },
  "lung-nsclc-periop-pembro": {
    orr: 18.1,
    orrText: "18.1% vs 4.0%",
    orrLabel: "pCR",
    note: "KEYNOTE-671 second interim analysis: pCR 18.1% versus 4.0%, EFS HR 0.59, and OS HR 0.72."
  },
  "trial-nsclc-periop-toripalimab-chemo-neotorch": {
    orr: 24.8,
    orrText: "24.8% vs 1.0%",
    orrLabel: "pCR",
    dor: 48.5,
    dorText: "48.5% vs 8.4%",
    dorLabel: "MPR",
    dorUnit: "%",
    note: "Neotorch: pCR 24.8% versus 1.0%, MPR 48.5% versus 8.4%, and EFS HR 0.40."
  },
  "trial-nsclc-periop-tislelizumab-chemo-rationale315": {
    orr: 40.7,
    orrText: "40.7% vs 5.7%",
    orrLabel: "pCR",
    dor: 56.2,
    dorText: "56.2% vs 15.0%",
    dorLabel: "MPR",
    dorUnit: "%",
    note: "RATIONALE-315 interim analysis: pCR 40.7% versus 5.7%, MPR 56.2% versus 15.0%, and EFS HR 0.56."
  },
  "trial-sclc-1l-serplulimab-astrum005": {
    orr: 80.2,
    orrText: "80.2% vs 70.4%",
    pfs: 5.7,
    pfsText: "5.7 vs 4.3 mo",
    os: 15.4,
    osText: "15.4 vs 10.9 mo",
    note: "ASTRUM-005 first-line ES-SCLC; secondary efficacy endpoints favored serplulimab plus chemotherapy."
  },
  "trial-sclc-1l-adebrelimab-capstone1": {
    orr: 70.4,
    orrText: "70.4% vs 65.9%",
    pfs: 5.8,
    pfsText: "5.8 vs 5.6 mo",
    os: 15.3,
    osText: "15.3 vs 12.8 mo",
    note: "CAPSTONE-1 showed OS and PFS benefit; 12-month PFS was 19.7% vs 5.9%."
  },
  "trial-sclc-1l-pembrolizumab-keynote604": {
    orr: 70.6,
    orrText: "70.6% vs 61.8%",
    pfs: 4.5,
    pfsText: "4.5 vs 4.3 mo",
    os: 10.8,
    osText: "10.8 vs 9.7 mo",
    dor: 19.3,
    dorText: "19.3% vs 3.3%",
    dorLabel: "12-mo DOR",
    dorUnit: "%",
    note: "KEYNOTE-604 met the PFS boundary but not the prespecified OS significance boundary; long-term follow-up kept the same median OS."
  },
  "trial-sclc-2l-lurbinectedin-doxorubicin-atlantis": {
    orr: 31.6,
    orrText: "31.6% vs 29.7%",
    pfs: 4.0,
    pfsText: "4.0 vs 4.0 mo",
    os: 8.6,
    osText: "8.6 vs 7.6 mo",
    dor: 5.7,
    dorText: "5.7 vs 3.8 mo",
    note: "ATLANTIS did not improve OS versus topotecan/CAV; PFS HR favored lurbinectedin-doxorubicin despite similar medians."
  },
  "trial-meso-1l-pembrolizumab-chemo-ind227": {
    orr: 52,
    orrText: "52% vs 29%",
    pfs: 7.1,
    pfsText: "7.1 vs 7.1 mo",
    os: 17.3,
    osText: "17.3 vs 16.1 mo",
    dor: 6.9,
    dorText: "6.9 vs 6.8 mo",
    note: "KEYNOTE-483/IND.227: OS benefit with pembrolizumab plus platinum-pemetrexed; PFS medians were identical but HR favored pembrolizumab."
  },
  "trial-meso-1l-durva-platinum-pemetrexed-pre0505": {
    orr: 56.4,
    orrText: "56.4%",
    pfs: 6.7,
    pfsText: "6.7 mo",
    os: 20.4,
    osText: "20.4 mo",
    note: "Single-arm PrE0505; median PFS and ORR are secondary endpoints, with OS compared against a historical 12.1-month control."
  },
  "trial-meso-1l-durva-cis-pem-dream": {
    orr: 48,
    orrText: "48%",
    pfs: 57,
    pfsText: "57%",
    pfsLabel: "6-mo PFS",
    pfsUnit: "%",
    os: 18.4,
    osText: "18.4 mo",
    dor: 6.5,
    dorText: "6.5 mo",
    note: "DREAM met its primary endpoint with 6-month PFS 57%; reported median OS was 18.4 mo in follow-up summaries."
  },
  "trial-thymic-carcinoma-lenvatinib-remora": {
    ref: "remoraLongTerm",
    refs: ["remoraLongTerm", "remoraLenvatinib"],
    orr: 38,
    orrText: "38%",
    pfs: 9.3,
    pfsText: "9.3 mo",
    os: 28.3,
    osText: "28.3 mo",
    note: "PFS from the primary REMORA phase II report; OS from long-term follow-up."
  },
  "trial-thymic-b3-tc-pecati": {
    orr: 21,
    orrText: "21%",
    pfs: 88.4,
    pfsText: "88.4%",
    pfsLabel: "5-mo PFS",
    pfsUnit: "%",
    os: null,
    osText: "NR",
    note: "Primary endpoint was 5-month PFS; ORR reported in trial summaries, with survival still immature in the PubMed-indexed primary publication."
  }
};

const THORACIC_RECORD_ADDITIONS = [];
