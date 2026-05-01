(function (global) {
  const CHECKED_ISO = "2026-05-01";
  const CHECKED_LABEL = "1 May 2026";
  const ORDER = ["FDA", "EMA", "NICE"];

  const SOURCE_URLS = {
    FDA_ONCOLOGY:
      "https://www.fda.gov/drugs/resources-information-approved-drugs/oncology-cancerhematologic-malignancies-approval-notifications",
    FDA_WITHDRAWN:
      "https://www.fda.gov/drugs/resources-information-approved-drugs/withdrawn-cancer-accelerated-approvals",
    EMA_CANCER: "https://www.ema.europa.eu/en/disease-area/cancer",
    NICE_DATA:
      "https://www.nice.org.uk/what-nice-does/our-guidance/about-technology-appraisal-guidance/technology-appraisal-data-appraisal-recommendations"
  };

  function niceUrl(ta) {
    return `https://www.nice.org.uk/guidance/${String(ta).toLowerCase()}`;
  }

  function emaUrl(slug) {
    if (!slug || slug === "cancer") return SOURCE_URLS.EMA_CANCER;
    return `https://www.ema.europa.eu/en/medicines/human/EPAR/${slug}`;
  }

  function sourceUrl(agency, options) {
    if (agency === "FDA") {
      const value = options.fda;
      if (value && SOURCE_URLS[value]) return SOURCE_URLS[value];
      if (value && /^https?:\/\//.test(value)) return value;
      return SOURCE_URLS.FDA_ONCOLOGY;
    }
    if (agency === "EMA") return emaUrl(options.ema);
    if (agency === "NICE") {
      if (options.nice) return niceUrl(options.nice);
      return SOURCE_URLS.NICE_DATA;
    }
    return "#";
  }

  function agenciesFrom(value) {
    const items = Array.isArray(value) ? value : String(value || "").split(/\s+/);
    return ORDER.filter((agency) => items.includes(agency));
  }

  function makeStatus(value, options = {}) {
    const agencies = agenciesFrom(value);
    const sources = {};
    agencies.forEach((agency) => {
      sources[agency] = sourceUrl(agency, options);
    });
    if (!agencies.length && options.fda) sources.FDA = sourceUrl("FDA", options);
    if (!agencies.length && options.nice) sources.NICE = sourceUrl("NICE", options);
    return {
      agencies,
      checked: CHECKED_ISO,
      checkedLabel: CHECKED_LABEL,
      note:
        options.note ||
        (agencies.length
          ? `${agencies.join(", ")} badge assigned for this regimen-setting in the current curation.`
          : "No active FDA, EMA, or NICE regimen-setting badge assigned in the current curation."),
      sources
    };
  }

  const REGULATORY_BY_ID = {};
  function add(id, agencies, options) {
    REGULATORY_BY_ID[id] = makeStatus(agencies, options);
  }

  [
    ["lung-egfr-common-1l-osi", "FDA EMA NICE", { ema: "tagrisso", nice: "ta1060" }],
    ["lung-egfr-common-1l-osi-chemo", "FDA EMA", { ema: "tagrisso" }],
    ["lung-egfr-common-2l-ami-cp", "FDA EMA", { ema: "rybrevant" }],
    ["lung-egfr-ex20-1l-ami-cp", "FDA EMA", { ema: "rybrevant" }],
    ["lung-egfr-ex20-2l-ami", "FDA EMA", { ema: "rybrevant" }],
    ["lung-alk-1l-alectinib", "FDA EMA NICE", { ema: "alecensa", nice: "ta536" }],
    ["lung-alk-1l-lorlatinib", "FDA EMA NICE", { ema: "lorviqua", nice: "ta1103" }],
    ["lung-ros1-1l-crizotinib", "FDA EMA NICE", { ema: "xalkori", nice: "ta1021" }],
    ["lung-ros1-1l-repotrectinib", "FDA EMA", { ema: "augtyro" }],
    ["lung-ros1-2l-repotrectinib", "FDA EMA", { ema: "augtyro" }],
    ["lung-braf-1l-dt", "FDA EMA NICE", { ema: "tafinlar", nice: "ta898" }],
    ["lung-braf-2l-dt", "FDA EMA NICE", { ema: "tafinlar", nice: "ta898" }],
    ["lung-met-1l-capmatinib", "FDA", { ema: "tabrecta" }],
    ["lung-met-2l-capmatinib", "FDA EMA", { ema: "tabrecta" }],
    ["lung-ret-1l-selpercatinib", "FDA EMA NICE", { ema: "retsevmo", nice: "ta911" }],
    ["lung-krasg12c-2l-sotorasib", "FDA EMA NICE", { ema: "lumykras", nice: "ta781" }],
    ["lung-krasg12c-2l-adagrasib", "FDA EMA", { ema: "krazati" }],
    ["lung-her2-2l-tdxd", "FDA EMA", { ema: "enhertu" }],
    ["lung-nsclc-pdl1high-1l-pembro", "FDA EMA NICE", { ema: "keytruda", nice: "ta531" }],
    ["lung-nonsq-1l-kn189", "FDA EMA NICE", { ema: "keytruda", nice: "ta683" }],
    ["lung-sq-1l-kn407", "FDA EMA NICE", { ema: "keytruda", nice: "ta770" }],
    ["lung-nsclc-2l-ram-doc", "FDA EMA", { ema: "cyramza" }],
    ["lung-sclc-es-1l-atezo", "FDA EMA NICE", { ema: "tecentriq", nice: "ta638" }],
    ["lung-sclc-es-1l-durva", "FDA EMA NICE", { ema: "imfinzi", nice: "ta1041" }],
    ["lung-sclc-ls-cons-durva", "FDA EMA NICE", { ema: "imfinzi", nice: "ta1099" }],
    ["lung-sclc-2l-lurbi", "FDA", {}],
    ["lung-nsclc-stageiii-postcrt-durva", "FDA EMA NICE", { ema: "imfinzi", nice: "ta798" }],
    ["lung-egfr-stageiii-postcrt-osi", "FDA EMA", { ema: "tagrisso" }],
    ["lung-egfr-adj-osi", "FDA EMA NICE", { ema: "tagrisso", nice: "ta1043" }],
    ["lung-alk-adj-alectinib", "FDA EMA NICE", { ema: "alecensa", nice: "ta1014" }],
    ["lung-nsclc-adj-atezo", "FDA EMA NICE", { ema: "tecentriq", nice: "ta1071" }],
    ["lung-nsclc-periop-pembro", "FDA EMA NICE", { ema: "keytruda", nice: "ta1017" }],
    ["lung-egfr-common-1l-ami-laz", "FDA EMA NICE", { ema: "lazcluze", nice: "ta1122" }],
    ["lung-egfr-t790m-2l-osi", "FDA EMA NICE", { ema: "tagrisso", nice: "ta653" }],
    ["lung-alk-1l-brigatinib", "FDA EMA", { ema: "alunbrig" }],
    ["lung-met-1l-tepotinib", "FDA EMA NICE", { ema: "tepmetko", nice: "ta789" }],
    ["lung-ret-1l-selpercatinib-rct", "FDA EMA NICE", { ema: "retsevmo", nice: "ta911" }],
    [
      "lung-ret-1l-pralsetinib",
      "FDA",
      {
        ema: "gavreto",
        note:
          "FDA badge retained; EMA marketing authorisation for pralsetinib was withdrawn in the EU in October 2024."
      }
    ],
    ["lung-ros1-1l-entrectinib", "FDA EMA NICE", { ema: "rozlytrek", nice: "ta643" }],
    ["lung-ntrk-any-entrectinib", "FDA EMA", { ema: "rozlytrek" }],
    ["lung-ntrk-any-larotrectinib", "FDA EMA NICE", { ema: "vitrakvi", nice: "ta630" }],
    ["lung-egfr-ex20-2l-sunvozertinib", "FDA", {}],
    ["lung-her2-1l-zongertinib", "FDA", {}],
    ["lung-her2-2l-zongertinib", "FDA", {}],
    ["lung-her2-2l-sevabertinib", "FDA", {}],
    ["lung-nrg1-2l-zenocutuzumab", "FDA", {}],
    ["lung-nsclc-unselected-1l-9la", "FDA EMA", { ema: "opdivo" }],
    ["lung-nonsq-1l-impower150", "FDA EMA NICE", { ema: "tecentriq", nice: "ta584" }],
    ["lung-nsclc-2l-atezo", "FDA EMA NICE", { ema: "tecentriq", nice: "ta520" }],
    ["lung-sclc-3l-tarlatamab", "FDA", { note: "FDA badge assigned; EMA was at positive-opinion stage and NICE TA1091 was negative at this check." }],
    ["lung-sclc-2l-topotecan", "FDA EMA NICE", { ema: "cancer", nice: "ta184" }],

    ["mel-cutaneous-1l-nivo-ipi", "FDA EMA NICE", { ema: "opdivo", nice: "ta400" }],
    ["mel-cutaneous-1l-nivo", "FDA EMA NICE", { ema: "opdivo", nice: "ta384" }],
    ["mel-cutaneous-1l-pembro", "FDA EMA NICE", { ema: "keytruda", nice: "ta366" }],
    ["mel-cutaneous-1l-nivo-rela", "FDA EMA NICE", { ema: "opdualag", nice: "ta950" }],
    ["mel-braf-1l-dt", "FDA EMA NICE", { ema: "tafinlar", nice: "ta396" }],
    ["mel-braf-1l-enco-bini", "FDA EMA NICE", { ema: "braftovi", nice: "ta562" }],
    ["mel-braf-1l-cobi-vem", "FDA EMA NICE", { ema: "cotellic", nice: "ta414" }],
    ["mel-postpd1-2l-nivo-ipi", "FDA EMA NICE", { ema: "opdivo", nice: "ta400" }],
    ["mel-uveal-1l-tebe", "FDA EMA NICE", { ema: "kimmtrak", nice: "ta1027" }],
    ["mel-mucosal-1l-nivo-ipi", "FDA EMA NICE", { ema: "opdivo", nice: "ta400" }],
    ["mel-braf-1l-dreamseq-nivo-ipi", "FDA EMA NICE", { ema: "opdivo", nice: "ta400" }],
    ["mel-braf-1l-dreamseq-dt", "FDA EMA NICE", { ema: "tafinlar", nice: "ta396" }],
    ["mel-stageiibc-adj-pembro", "FDA EMA NICE", { ema: "keytruda", nice: "ta837" }],
    ["mel-stageiii-adj-pembro", "FDA EMA NICE", { ema: "keytruda", nice: "ta766" }],
    ["mel-stageiiibiv-adj-nivo", "FDA EMA NICE", { ema: "opdivo", nice: "ta558" }],
    ["mel-braf-adj-dt", "FDA EMA NICE", { ema: "tafinlar", nice: "ta544" }],
    ["mel-postpd1-til-lifileucel", "FDA", {}],

    ["rcc-cc-1l-pembro-axi", "FDA EMA", { ema: "keytruda" }],
    ["rcc-cc-1l-len-pembro", "FDA EMA NICE", { ema: "lenvima", nice: "ta858" }],
    ["rcc-cc-1l-nivo-cabo", "FDA EMA NICE", { ema: "opdivo", nice: "ta964" }],
    ["rcc-cc-ip-1l-nivo-ipi", "FDA EMA NICE", { ema: "opdivo", nice: "ta780" }],
    ["rcc-cc-2l-cabo", "FDA EMA NICE", { ema: "cabometyx", nice: "ta463" }],
    ["rcc-cc-2l-nivo", "FDA EMA NICE", { ema: "opdivo", nice: "ta417" }],
    ["rcc-cc-2l-len-ever", "FDA EMA NICE", { ema: "lenvima", nice: "ta498" }],
    ["rcc-cc-3l-belzutifan", "FDA EMA", { ema: "welireg" }],
    ["rcc-papillary-1l-cabo", "FDA EMA", { ema: "cabometyx" }],
    ["rcc-ncc-1l-len-pembro", "FDA EMA", { ema: "lenvima" }],
    ["rcc-cc-1l-avel-axi", "FDA EMA NICE", { ema: "bavencio", nice: "ta1120" }],
    ["rcc-cc-ip-1l-cabozantinib", "FDA EMA NICE", { ema: "cabometyx", nice: "ta542" }],
    ["rcc-cc-2l-axitinib", "FDA EMA NICE", { ema: "inlyta", nice: "ta333" }],
    ["rcc-cc-3l-tivozanib", "FDA EMA NICE", { ema: "fotivda", nice: "ta512" }],
    ["rcc-cc-adj-pembro", "FDA EMA NICE", { ema: "keytruda", nice: "ta830" }],
    ["rcc-cc-adj-sunitinib", "FDA EMA", { ema: "sutent" }],
    ["rcc-ncc-1l-nivo-ipi", "FDA EMA", { ema: "opdivo" }],

    ["breast-hr-her2neg-1l-ribociclib-ai", "FDA EMA NICE", { ema: "kisqali", nice: "ta496" }],
    ["breast-hr-her2neg-pik3ca-2l-alpelisib", "FDA EMA NICE", { ema: "piqray", nice: "ta816" }],
    ["breast-hr-her2neg-akt-2l-capivasertib", "FDA EMA NICE", { ema: "truqap", nice: "ta1063" }],
    ["breast-hr-her2neg-esr1-2l-elacestrant", "FDA EMA NICE", { ema: "orserdu", nice: "ta1036" }],
    ["breast-gbrca-her2neg-met-olaparib", "FDA EMA NICE", { ema: "lynparza", nice: "ta1040" }],
    ["breast-her2pos-1l-cleopatra", "FDA EMA NICE", { ema: "perjeta", nice: "ta509" }],
    ["breast-her2pos-2l-tdxd", "FDA EMA NICE", { ema: "enhertu", nice: "ta862" }],
    ["breast-her2pos-brain-her2climb", "FDA EMA NICE", { ema: "tukysa", nice: "ta786" }],
    ["breast-her2pos-2l-tdm1", "FDA EMA NICE", { ema: "kadcyla", nice: "ta458" }],
    ["breast-tnbc-pdl1-1l-pembro-chemo", "FDA EMA NICE", { ema: "keytruda", nice: "ta801" }],
    ["breast-tnbc-2l-sacituzumab", "FDA EMA NICE", { ema: "trodelvy", nice: "ta819" }],
    ["breast-hr-her2neg-late-sacituzumab", "FDA EMA", { ema: "trodelvy" }],
    ["breast-tnbc-neoadj-pembro", "FDA EMA NICE", { ema: "keytruda", nice: "ta851" }],
    ["breast-her2pos-adj-katherine", "FDA EMA NICE", { ema: "kadcyla", nice: "ta632" }],
    ["breast-gbrca-adj-olaparib", "FDA EMA NICE", { ema: "lynparza", nice: "ta886" }],

    ["hn-rm-1l-pembro-chemo", "FDA EMA NICE", { ema: "keytruda", nice: "ta661" }],
    ["hn-rm-1l-pembro-mono", "FDA EMA NICE", { ema: "keytruda", nice: "ta661" }],
    ["hn-rm-1l-extreme", "FDA EMA NICE", { ema: "erbitux", nice: "ta172" }],
    ["hn-rm-2l-nivolumab", "FDA EMA NICE", { ema: "opdivo", nice: "ta736" }],
    ["hn-rm-2l-pembrolizumab", "FDA EMA", { ema: "keytruda" }],
    ["hn-npc-1l-toripalimab-gp", "FDA", {}],
    ["skin-cscc-advanced-cemiplimab", "FDA EMA NICE", { ema: "libtayo", nice: "ta802" }],
    ["skin-bcc-advanced-vismodegib", "FDA EMA", { ema: "erivedge" }],

    ["thyroid-dtc-rrai-1l-lenvatinib", "FDA EMA NICE", { ema: "lenvima", nice: "ta535" }],
    ["thyroid-dtc-rrai-sorafenib", "FDA EMA NICE", { ema: "nexavar", nice: "ta535" }],
    ["thyroid-dtc-rrai-2l-cabozantinib", "FDA EMA", { ema: "cabometyx" }],
    ["thyroid-mtc-vandetanib", "FDA EMA", { ema: "caprelsa" }],
    ["thyroid-mtc-cabozantinib", "FDA EMA NICE", { ema: "cometriq", nice: "ta516" }],
    ["thyroid-ret-selpercatinib", "FDA EMA NICE", { ema: "retsevmo", nice: "ta1039" }],
    ["thyroid-atc-braf-dab-tram", "FDA", {}],

    ["gist-1l-imatinib", "FDA EMA NICE", { ema: "glivec", nice: "ta086" }],
    ["gist-2l-sunitinib", "FDA EMA NICE", { ema: "sutent", nice: "ta179" }],
    ["gist-3l-regorafenib", "FDA EMA NICE", { ema: "stivarga", nice: "ta488" }],
    ["gist-4l-ripretinib", "FDA EMA", { ema: "qinlock" }],
    ["gist-pdgfra-d842v-avapritinib", "FDA EMA", { ema: "ayvakyt" }],
    ["sarcoma-sts-2l-pazopanib", "FDA EMA", { ema: "votrient" }],
    ["sarcoma-lsarcoma-lms-trabectedin", "FDA EMA NICE", { ema: "yondelis", nice: "ta185" }],
    ["sarcoma-liposarcoma-eribulin", "FDA EMA", { ema: "halaven" }],
    ["cns-gbm-stupp", "FDA EMA NICE", { ema: "temodal", nice: "ta121" }],
    ["cns-gbm-ttfields", "FDA", {}],
    ["cns-idh-lowgrade-vorasidenib", "FDA EMA", { ema: "voranigo" }],
    ["cns-gbm-recurrent-bev", "FDA", {}],
    ["net-gep-1l-lanreotide", "FDA EMA", { ema: "cancer" }],
    ["net-lung-gi-everolimus", "FDA EMA NICE", { ema: "afinitor", nice: "ta449" }],
    ["net-pnet-everolimus", "FDA EMA NICE", { ema: "afinitor", nice: "ta449" }],
    ["net-pnet-sunitinib", "FDA EMA NICE", { ema: "sutent", nice: "ta449" }],
    ["net-midgut-prrt", "FDA EMA NICE", { ema: "lutathera", nice: "ta539" }],
    ["net-advanced-cabozantinib", "FDA", {}],
    ["meso-1l-nivo-ipi", "FDA EMA NICE", { ema: "opdivo", nice: "ta818" }],
    ["meso-1l-pem-cis", "FDA EMA NICE", { ema: "alimta", nice: "ta135" }],
    ["agnostic-msih-pembrolizumab", "FDA EMA NICE", { ema: "keytruda", nice: "ta914" }],
    ["agnostic-her2-tdxd", "FDA", { ema: "enhertu" }],
    ["agnostic-brafv600e-dab-tram", "FDA", {}],

    ["ovarian-brca-1l-maint-olaparib", "FDA EMA NICE", { ema: "lynparza", nice: "ta962" }],
    ["ovarian-1l-maint-niraparib", "FDA EMA NICE", { ema: "zejula", nice: "ta1129" }],
    ["ovarian-hrd-1l-maint-olaparib-bev", "FDA EMA NICE", { ema: "lynparza", nice: "ta946" }],
    ["ovarian-1l-bev-chemo-maint", "FDA EMA", { ema: "avastin" }],
    ["ovarian-brca-recurrent-maint-olaparib", "FDA EMA NICE", { ema: "lynparza", nice: "ta908" }],
    ["ovarian-recurrent-maint-rucaparib", "FDA EMA NICE", { ema: "rubraca", nice: "ta1007" }],
    ["ovarian-fralpha-pr-mirvetuximab", "FDA EMA", { ema: "elahere" }],
    ["ovarian-pr-bev-chemo", "FDA EMA", { ema: "avastin" }],
    ["endometrial-1l-dostarlimab-chemo", "FDA EMA NICE", { ema: "jemperli", nice: "ta1117" }],
    ["endometrial-1l-pembro-chemo", "FDA EMA NICE", { ema: "keytruda", nice: "ta1092" }],
    ["endometrial-pmmr-2l-len-pembro", "FDA EMA NICE", { ema: "lenvima", nice: "ta904" }],
    ["endometrial-dmmr-2l-dostarlimab", "FDA EMA NICE", { ema: "jemperli", nice: "ta779" }],
    ["cervical-1l-pembro-chemo-bev", "FDA EMA NICE", { ema: "keytruda", nice: "ta939" }],
    ["cervical-1l-chemo-bev", "FDA EMA", { ema: "avastin" }],
    ["cervical-2l-cemiplimab", "EMA", { ema: "libtayo" }],
    ["cervical-2l-tisotumab", "FDA EMA", { ema: "tivdak" }],
    ["cervical-locally-advanced-pembro-crt", "FDA EMA", { ema: "keytruda" }],

    ["hcc-1l-atezo-bev", "FDA EMA NICE", { ema: "tecentriq", nice: "ta666" }],
    ["hcc-1l-stride", "FDA EMA NICE", { ema: "imjudo", nice: "ta1090" }],
    ["hcc-1l-sorafenib", "FDA EMA NICE", { ema: "nexavar", nice: "ta474" }],
    ["hcc-1l-lenvatinib", "FDA EMA NICE", { ema: "lenvima", nice: "ta551" }],
    ["hcc-2l-regorafenib", "FDA EMA NICE", { ema: "stivarga", nice: "ta555" }],
    ["hcc-2l-cabozantinib", "FDA EMA NICE", { ema: "cabometyx", nice: "ta849" }],
    ["hcc-2l-nivo-ipi", "FDA", {}],
    ["hcc-2l-pembrolizumab", "FDA", {}],

    ["uro-1l-ev-pembro", "FDA EMA NICE", { ema: "padcev", nice: "ta1097" }],
    ["uro-cis-eligible-1l-nivo-gc", "FDA EMA", { ema: "opdivo" }],
    ["uro-maint-avelumab", "FDA EMA NICE", { ema: "bavencio", nice: "ta788" }],
    ["uro-2l-pembrolizumab", "FDA EMA NICE", { ema: "keytruda", nice: "ta692" }],
    ["uro-2l-ev", "FDA EMA", { ema: "padcev" }],
    ["uro-fgfr-2l-erdafitinib-thor", "FDA EMA NICE", { ema: "balversa", nice: "ta1062" }],
    ["uro-fgfr-2l-erdafitinib-blc2001", "FDA EMA NICE", { ema: "balversa", nice: "ta1062" }],
    [
      "uro-3l-sacituzumab",
      "",
      {
        fda: "FDA_WITHDRAWN",
        note:
          "No active badge: FDA lists the metastatic urothelial sacituzumab govitecan indication as withdrawn on 22 November 2024."
      }
    ],

    ["prostate-mhspc-highrisk-abiraterone", "FDA EMA NICE", { ema: "zytiga", nice: "ta1110" }],
    ["prostate-mhspc-apalutamide", "FDA EMA NICE", { ema: "erleada", nice: "ta741" }],
    ["prostate-mhspc-darolutamide-docetaxel", "FDA EMA NICE", { ema: "nubeqa", nice: "ta903" }],
    ["prostate-mhspc-enzalutamide", "FDA EMA NICE", { ema: "xtandi", nice: "ta712" }],
    ["prostate-mcrpc-docetaxel", "FDA EMA NICE", { ema: "cancer", nice: "ta101" }],
    ["prostate-mcrpc-postdoc-cabazitaxel", "FDA EMA NICE", { ema: "jevtana", nice: "ta391" }],
    ["prostate-mcrpc-postdoc-enzalutamide", "FDA EMA NICE", { ema: "xtandi", nice: "ta316" }],
    ["prostate-mcrpc-predoc-enzalutamide", "FDA EMA NICE", { ema: "xtandi", nice: "ta377" }],
    ["prostate-mcrpc-postdoc-abiraterone", "FDA EMA NICE", { ema: "zytiga", nice: "ta259" }],
    ["prostate-mcrpc-hrr-olaparib", "FDA EMA NICE", { ema: "lynparza", nice: "ta887" }],
    ["prostate-mcrpc-psma-lupsma", "FDA EMA NICE", { ema: "pluvicto", nice: "ta971" }],
    ["prostate-mcrpc-talapro2", "FDA EMA NICE", { ema: "talzenna", nice: "ta1130" }],
    ["prostate-mcrpc-brca-niraparib-abi", "FDA EMA", { ema: "akeega" }],

    ["crc-msih-1l-pembrolizumab", "FDA EMA NICE", { ema: "keytruda", nice: "ta914" }],
    ["crc-msih-2l-nivo-ipi", "FDA EMA NICE", { ema: "opdivo", nice: "ta1065" }],
    ["crc-unselected-1l-ifl-bev", "FDA EMA NICE", { ema: "avastin", nice: "ta1136" }],
    ["crc-brafv600e-2l-enco-cetux", "FDA EMA NICE", { ema: "braftovi", nice: "ta668" }],
    ["crc-her2-3l-tuc-trast", "FDA", {}],
    ["crc-refractory-regorafenib", "FDA EMA NICE", { ema: "stivarga", nice: "ta866" }],
    ["crc-refractory-tas102", "FDA EMA NICE", { ema: "lonsurf", nice: "ta405" }],
    ["crc-refractory-tas102-bev", "FDA EMA NICE", { ema: "lonsurf", nice: "ta1008" }],

    ["gastric-her2neg-1l-nivo-chemo", "FDA EMA NICE", { ema: "opdivo", nice: "ta857" }],
    ["gastric-her2neg-1l-pembro-chemo", "FDA EMA NICE", { ema: "keytruda", nice: "ta997" }],
    ["esophageal-1l-pembro-chemo", "FDA EMA NICE", { ema: "keytruda", nice: "ta737" }],
    ["gastric-her2pos-1l-toga", "FDA EMA NICE", { ema: "herceptin", nice: "ta208" }],
    ["gastric-her2pos-1l-pembro-trast-chemo", "FDA EMA", { ema: "keytruda" }],
    ["gastric-cldn18-1l-zolbetuximab-mfolfox", "FDA EMA", { ema: "vyloy" }],
    ["gastric-cldn18-1l-zolbetuximab-capox", "FDA EMA", { ema: "vyloy" }],
    ["gastric-her2pos-2l-tdxd", "FDA EMA", { ema: "enhertu" }],
    ["gastric-2l-ram-paclitaxel", "FDA EMA", { ema: "cyramza" }],
    ["pancreas-1l-gem-nabpac", "FDA EMA NICE", { ema: "cancer", nice: "ta476" }],
    ["pancreas-1l-nalirifox", "FDA EMA", { ema: "onivyde-pegylated-liposomal" }],
    ["pancreas-brca-maint-olaparib", "FDA EMA", { ema: "lynparza" }],
    ["pancreas-2l-naliri-5fu", "FDA EMA", { ema: "onivyde-pegylated-liposomal" }],
    ["biliary-1l-durva-gemcis", "FDA EMA NICE", { ema: "imfinzi", nice: "ta944" }],
    ["biliary-1l-pembro-gemcis", "FDA EMA", { ema: "keytruda" }],
    ["biliary-fgfr2-2l-pemigatinib", "FDA EMA NICE", { ema: "pemazyre", nice: "ta722" }],
    ["biliary-idh1-2l-ivosidenib", "FDA EMA NICE", { ema: "tibsovo", nice: "ta948" }],
    ["biliary-her2-2l-zanidatamab", "FDA", {}],
    ["biliary-brafv600e-2l-dab-tram", "FDA", {}]
  ].forEach(([id, agencies, options]) => add(id, agencies, options || {}));

  const DEFAULT_STATUS = makeStatus("", {
    note:
      "Checked against FDA oncology/Drugs@FDA, EMA EPAR, and NICE TA data; no active agency badge is assigned for this exact regimen-setting."
  });

  function getRegulatoryStatus(item) {
    return REGULATORY_BY_ID[item.id] || DEFAULT_STATUS;
  }

  global.REGULATORY_CHECKED = CHECKED_ISO;
  global.REGULATORY_CHECKED_LABEL = CHECKED_LABEL;
  global.REGULATORY_SOURCE_URLS = SOURCE_URLS;
  global.REGULATORY_BY_ID = REGULATORY_BY_ID;
  global.getRegulatoryStatus = getRegulatoryStatus;
})(typeof window !== "undefined" ? window : globalThis);
