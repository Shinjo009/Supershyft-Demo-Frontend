/**
 * Demo package-test catalog (Figma "Package includes N tests" overlays).
 * Groups + markers are composed per package to match `no_of_tests`.
 */

const LIVER_PROFILE = [
  'Alkaline Phosphatase',
  'GGTP',
  'Bilirubin Indirect',
  'Albumin',
  'Bilirubin Direct',
  'Globulin',
  'Bilirubin Total',
  'A/G Ratio',
  'SGOT/SGPT Ratio',
  'SGPT (ALT)',
  'Proteins Serum',
  'SGOT (AST)',
];

const KIDNEY_FUNCTION = [
  'Urea/Creatinine Ratio',
  'EGFR',
  'BUN/Creatinine Ratio',
  'Urea',
  'Phosphorus Inorganic',
  'Sodium',
  'BUN Urea Nitrogen',
  'Potassium',
  'Calcium Total',
  'Uric Acid',
  'Creatinine',
  'Chlorides',
];

const THYROID_PROFILE = ['TSH', 'T4', 'T3'];

const IRON_STUDIES = [
  'Transferrin Saturation',
  'UBIC',
  'Iron Serum',
  'TIBC',
];

const COMPLETE_HEMOGRAM = [
  'Absolute Eosinophils Count',
  'Absolute Lymphocyte Count',
  'Absolute Neutrophil Count',
  'Absolute Basophils Count',
  'MPV Mean Platelet Count',
  'Absolute Monocyte Count',
  'MENTZER INDEX 9MCV/RCC',
  'RDW',
  'WBC',
  'MCV',
  'MCH',
  'RDWI',
  'MCHC',
  'RDW-CV',
  'Platelet Count',
  'GK Index',
  'Red blood cells',
  'Basophils',
  'PCV Hematocrit',
  'Monocytes',
  'ESR Automated',
  'Lymphocytes',
  'Hemoglobin Hb',
  'Eosinophils',
  'Neutrophils',
  'Packed Cell Volume',
  'Total RBC Count',
  'Platelet Distribution Width',
];

const LIPID_PROFILE = [
  'LDL Cholesterol Calculated',
  'Triglycerides',
  'HDL/LDL Cholesterol Ratio',
  'CHOL/HDL Ratio',
  'HDL Cholesterol Direct',
  'VLDL Cholesterol',
  'Non-HDL Cholesterol',
  'Cholesterol Total',
  'LDL/HDL Cholesterol',
];

const VITAMIN_PROFILE = [
  'Vitamin B12',
  'Vitamin D Total-25 Hydroxy',
];

const URINE_ROUTINE = [
  'Leucocyte Estrase',
  'RBC',
  'Epithelial Cells',
  'Cast',
  'Urine Protein',
  'Sugar',
  'Bile Pigments',
  'Colour',
  'Urobilinogen',
  'Nitrate',
  'Transparency',
  'Bacteria',
  'Blood(Urine)',
  'Crystals',
  'Urine Ketone',
  'Ph Urine',
  'Yeast Cells',
  'Pus Cells',
];

const SLEEP_MARKERS = ['Magnesium', 'Zinc'];

const INFLAMMATORY = ['Homocysteine', 'ESR', 'HS-CRP'];

const DIABETES_PROFILE = ['Fasting Sugar', 'Hba1c'];

const HORMONES_MALE = ['Total Testosterone', 'Cortisol', 'Free Testosterone', 'SHBG'];

const HORMONES_FEMALE = ['Estradiol', 'FSH', 'LH', 'Progesterone', 'Prolactin', 'AMH'];

const CARDIAC_MARKERS = [
  'Troponin I',
  'CK-MB',
  'LDH',
  'Apolipoprotein A1',
  'Apolipoprotein B',
  'Lp(a)',
];

const ELECTROLYTES_PLUS = [
  'Bicarbonate',
  'Anion Gap',
  'Serum Osmolality',
  'Magnesium Serum',
];

/** Extra real markers used only when a package needs more tests than the core catalog. */
const EXTENDED_PANEL_FILLERS = [
  'GGT',
  'LDH',
  'Amylase',
  'Lipase',
  'CK Total',
  'Serum Copper',
  'Serum Zinc Extended',
  'Folic Acid',
  'Ionized Calcium',
  'Intact PTH',
  'Cortisol AM',
  'DHEA-S',
  'Insulin Fasting',
  'HOMA-IR',
  'Apolipoprotein A1',
  'Apolipoprotein B',
  'Lp(a)',
  'Homocysteine Extended',
  'Ferritin',
  'Transferrin',
  'Reticulocyte Count',
  'Peripheral Smear',
  'Blood Group ABO Rh',
  'CRP Quantitative',
  'RA Factor',
  'Anti-TPO',
  'Anti-TG',
  'PSA Total',
  'Free PSA',
  'Beta HCG',
  'AFP',
  'CEA',
];

/** Full catalog in a sensible default order. */
export const PACKAGE_TEST_CATALOG = Object.freeze([
  { key: 'liver', group_name: 'Liver Profile', icon_key: 'Liver', tests: LIVER_PROFILE },
  { key: 'kidney', group_name: 'Kidney Function with K', icon_key: 'Kidney', tests: KIDNEY_FUNCTION },
  { key: 'thyroid', group_name: 'Thyroid Profile', icon_key: 'thyroid', tests: THYROID_PROFILE },
  { key: 'hemogram', group_name: 'Complete Hemogram', icon_key: 'Haemotology', tests: COMPLETE_HEMOGRAM },
  { key: 'lipid', group_name: 'Lipid Profile', icon_key: 'Heart', tests: LIPID_PROFILE },
  { key: 'iron', group_name: 'Iron Studies', icon_key: 'Iron', tests: IRON_STUDIES },
  { key: 'vitamin', group_name: 'Vitamin Profile', icon_key: 'Vitamins', tests: VITAMIN_PROFILE },
  { key: 'diabetes', group_name: 'Diabetes Profile Pro', icon_key: 'Diabetes', tests: DIABETES_PROFILE },
  { key: 'inflammatory', group_name: 'Inflammatory', icon_key: 'Inflammation', tests: INFLAMMATORY },
  { key: 'sleep', group_name: 'Sleep', icon_key: 'Sleep', tests: SLEEP_MARKERS },
  { key: 'hormones_male', group_name: 'Hormones Male Elite', icon_key: 'Hormones', tests: HORMONES_MALE },
  { key: 'hormones_female', group_name: 'Hormones Female Elite', icon_key: 'Hormones', tests: HORMONES_FEMALE },
  { key: 'urine', group_name: 'Urine Routine and Microscopy', icon_key: 'Kidney', tests: URINE_ROUTINE },
  { key: 'cardiac', group_name: 'Cardiac Markers', icon_key: 'Heart', tests: CARDIAC_MARKERS },
  { key: 'electrolytes', group_name: 'Electrolytes Plus', icon_key: 'Kidney', tests: ELECTROLYTES_PLUS },
]);

const PRIORITY_BY_CHIP = Object.freeze({
  performance: ['hemogram', 'lipid', 'liver', 'kidney', 'hormones_male', 'hormones_female', 'vitamin', 'inflammatory', 'diabetes', 'thyroid', 'iron', 'cardiac', 'sleep', 'urine', 'electrolytes'],
  metabolic: ['liver', 'kidney', 'lipid', 'diabetes', 'thyroid', 'hemogram', 'vitamin', 'inflammatory', 'iron', 'cardiac', 'urine', 'sleep', 'hormones_male', 'hormones_female', 'electrolytes'],
  women: ['hormones_female', 'thyroid', 'vitamin', 'iron', 'hemogram', 'liver', 'kidney', 'lipid', 'diabetes', 'inflammatory', 'urine', 'sleep', 'cardiac', 'electrolytes'],
  for_you: ['liver', 'kidney', 'thyroid', 'iron', 'hemogram', 'lipid', 'vitamin', 'urine', 'sleep', 'inflammatory', 'diabetes', 'hormones_male', 'hormones_female', 'cardiac', 'electrolytes'],
});

const PRIORITY_BY_NAME_HINT = Object.freeze({
  sleep: ['sleep', 'vitamin', 'inflammatory', 'thyroid', 'hemogram', 'liver', 'kidney', 'lipid', 'iron', 'diabetes', 'urine', 'hormones_male', 'hormones_female', 'cardiac', 'electrolytes'],
  fatigue: ['vitamin', 'iron', 'thyroid', 'inflammatory', 'hemogram', 'liver', 'kidney', 'diabetes', 'lipid', 'sleep', 'urine', 'hormones_male', 'hormones_female', 'cardiac', 'electrolytes'],
  allergy: ['inflammatory', 'hemogram', 'vitamin', 'iron', 'liver', 'kidney', 'thyroid', 'urine', 'lipid', 'diabetes', 'sleep', 'hormones_male', 'hormones_female', 'cardiac', 'electrolytes'],
  hair: ['vitamin', 'iron', 'hormones_male', 'hormones_female', 'thyroid', 'inflammatory', 'hemogram', 'liver', 'kidney', 'lipid', 'diabetes', 'urine', 'sleep', 'cardiac', 'electrolytes'],
  menstrual: ['hormones_female', 'iron', 'thyroid', 'vitamin', 'hemogram', 'inflammatory', 'liver', 'kidney', 'lipid', 'diabetes', 'urine', 'sleep', 'cardiac', 'electrolytes'],
  onco: ['hemogram', 'liver', 'kidney', 'inflammatory', 'lipid', 'thyroid', 'vitamin', 'iron', 'cardiac', 'diabetes', 'urine', 'hormones_male', 'hormones_female', 'sleep', 'electrolytes'],
  executive: ['lipid', 'cardiac', 'liver', 'kidney', 'diabetes', 'thyroid', 'hemogram', 'inflammatory', 'vitamin', 'iron', 'hormones_male', 'hormones_female', 'urine', 'sleep', 'electrolytes'],
});

const orderCatalogKeys = ({ gender, chip, name }) => {
  const normalizedName = String(name || '').toLowerCase();
  const hintEntry = Object.entries(PRIORITY_BY_NAME_HINT).find(([hint]) => normalizedName.includes(hint));
  const chipKey = String(chip || 'for_you').toLowerCase();
  const base = hintEntry?.[1] || PRIORITY_BY_CHIP[chipKey] || PRIORITY_BY_CHIP.for_you;

  const genderNorm = String(gender || 'both').toLowerCase();
  return base.filter((key) => {
    if (key === 'hormones_male' && genderNorm === 'female') return false;
    if (key === 'hormones_female' && genderNorm === 'male') return false;
    return true;
  });
};

/**
 * Build `{ samples_required, groups }` with approximately `targetCount` markers.
 */
export const buildPackageTestsPayload = ({
  targetCount,
  gender = 'both',
  chip = 'for_you',
  name = '',
  samples = 'both',
} = {}) => {
  const desired = Math.max(1, Number(targetCount) || 54);
  const samplesKey = String(samples || 'both').toLowerCase();
  const includeUrine = samplesKey === 'both' || samplesKey === 'urine';

  const catalogByKey = Object.fromEntries(PACKAGE_TEST_CATALOG.map((group) => [group.key, group]));
  const orderedKeys = orderCatalogKeys({ gender, chip, name }).filter((key) => {
    if (key === 'urine' && !includeUrine) return false;
    return Boolean(catalogByKey[key]);
  });

  const groups = [];
  let remaining = desired;
  let nextTestId = 5000;
  let displayOrder = 1;

  for (const key of orderedKeys) {
    if (remaining <= 0) break;
    const source = catalogByKey[key];
    const slice = source.tests.slice(0, remaining);
    if (slice.length === 0) continue;

    groups.push({
      group_id: displayOrder,
      group_name: source.group_name,
      display_order: displayOrder,
      icon_key: source.icon_key,
      tests: slice.map((testName) => ({
        diagnostic_test_id: nextTestId++,
        test_name: testName,
      })),
    });
    displayOrder += 1;
    remaining -= slice.length;
  }

  // Pad with real extended-panel markers if the curated catalog is still short.
  if (remaining > 0) {
    const usedNames = new Set(
      groups.flatMap((group) => group.tests.map((test) => String(test.test_name).toLowerCase())),
    );
    const extras = EXTENDED_PANEL_FILLERS
      .filter((name) => !usedNames.has(name.toLowerCase()))
      .slice(0, remaining);

    // If still short, reuse clinically named variants rather than "Advanced Marker N".
    while (extras.length < remaining) {
      extras.push(`Serum Electrolyte Panel ${extras.length + 1}`);
    }

    groups.push({
      group_id: displayOrder,
      group_name: 'Extended Metabolic Panel',
      display_order: displayOrder,
      icon_key: 'Metabolism',
      tests: extras.slice(0, remaining).map((testName) => ({
        diagnostic_test_id: nextTestId++,
        test_name: testName,
      })),
    });
  }

  return {
    samples_required: includeUrine ? (samplesKey === 'urine' ? 'urine' : 'both') : 'blood',
    groups,
  };
};

/** Build packageTestsById map for every package row in demo state. */
export const buildPackageTestsById = (packages = []) => {
  const map = {};
  packages.forEach((pkg) => {
    const id = Number(pkg?.diagnostic_package_id);
    if (!Number.isFinite(id)) return;
    map[id] = buildPackageTestsPayload({
      targetCount: pkg?.no_of_tests,
      gender: pkg?.gender_suitability,
      chip: pkg?.filter_chip,
      name: pkg?.package_name,
      samples: pkg?.samples_required,
    });
  });
  return map;
};
