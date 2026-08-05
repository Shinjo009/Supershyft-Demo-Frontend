/**
 * Clinically coherent demo narratives + serial trend histories.
 * Written for a 34y male with cardiometabolic risk (family Hx T2DM/HTN),
 * vitamin D insufficiency, atherogenic lipids, and borderline glycaemia.
 */

const narrative = ({
  meaning,
  causesWhenHigh = [],
  causesWhenLow = [],
  effectsWhenHigh = [],
  effectsWhenLow = [],
  causes = [],
  effects = [],
}) => ({
  meaning,
  causes_when_high: causesWhenHigh,
  causes_when_low: causesWhenLow,
  effects_when_high: effectsWhenHigh,
  effects_when_low: effectsWhenLow,
  causes: causes.length ? causes : [...causesWhenHigh, ...causesWhenLow].slice(0, 4),
  effects: effects.length ? effects : [...effectsWhenHigh, ...effectsWhenLow].slice(0, 4),
});

/** Clinical copy keyed by parameter_key */
export const CLINICAL_NARRATIVES_BY_KEY = Object.freeze({
  hemoglobin: narrative({
    meaning:
      'Hemoglobin is the oxygen-carrying protein in red blood cells. It reflects anaemia risk, hydration, and overall haematologic reserve.',
    causesWhenHigh: ['Dehydration / hemoconcentration', 'Living at high altitude', 'Secondary erythrocytosis'],
    causesWhenLow: ['Iron deficiency', 'Blood loss', 'Chronic disease or nutritional deficiency'],
    effectsWhenHigh: ['Increased blood viscosity risk', 'May signal underlying hypoxia drive'],
    effectsWhenLow: ['Fatigue and reduced exercise capacity', 'Reduced tissue oxygen delivery'],
  }),
  wbc: narrative({
    meaning:
      'White blood cell count reflects immune activity and inflammation. Mild fluctuations are common; sustained extremes warrant clinical context.',
    causesWhenHigh: ['Infection or inflammation', 'Physical/emotional stress', 'Steroid exposure'],
    causesWhenLow: ['Viral suppression', 'Bone marrow stress', 'Certain medications'],
    effectsWhenHigh: ['May indicate active immune response', 'Can accompany recovery from illness'],
    effectsWhenLow: ['Lower immediate infection response reserve', 'Needs correlation with differential count'],
  }),
  albumin: narrative({
    meaning:
      'Albumin is the main plasma protein that maintains oncotic pressure and transports hormones, vitamins, calcium, and drugs.',
    causesWhenHigh: ['Dehydration', 'Acute volume contraction'],
    causesWhenLow: ['Liver synthetic dysfunction', 'Protein-losing states', 'Inadequate protein intake / inflammation'],
    effectsWhenHigh: ['Often reflects concentrated blood volume rather than excess production'],
    effectsWhenLow: ['Edema tendency', 'Impaired transport of nutrients and medicines'],
  }),
  alt: narrative({
    meaning:
      'ALT (SGPT) is a liver enzyme released when hepatocytes are stressed. It is more liver-specific than AST.',
    causesWhenHigh: ['Fatty liver / metabolic liver stress', 'Medications or alcohol', 'Viral or inflammatory hepatitis'],
    causesWhenLow: ['Generally not clinically concerning at low-normal levels'],
    effectsWhenHigh: ['Signals hepatocellular irritation', 'Often tracks with metabolic syndrome and NAFLD risk'],
    effectsWhenLow: ['Usually reassuring when other liver markers are stable'],
  }),
  ast: narrative({
    meaning:
      'AST (SGOT) is present in liver, muscle, and heart. Elevation needs interpretation with ALT and clinical context.',
    causesWhenHigh: ['Liver cell injury', 'Muscle strain or intense exercise', 'Alcohol-related liver stress'],
    causesWhenLow: ['Typically not actionable when low-normal'],
    effectsWhenHigh: ['Supports evaluation for hepatic or muscular stress', 'AST/ALT pattern guides differential'],
    effectsWhenLow: ['Usually benign in isolation'],
  }),
  ldl: narrative({
    meaning:
      'LDL cholesterol is the main atherogenic lipoprotein. Higher levels increase long-term plaque and cardiovascular risk.',
    causesWhenHigh: ['Saturated/trans fat intake', 'Genetic predisposition', 'Insulin resistance / metabolic syndrome'],
    causesWhenLow: ['Heart-healthy diet pattern', 'Lipid-lowering therapy', 'Hyperthyroidism (less common)'],
    effectsWhenHigh: ['Accelerated atherosclerotic risk', 'Higher lifetime coronary event risk'],
    effectsWhenLow: ['More favorable vascular risk profile'],
  }),
  hdl: narrative({
    meaning:
      'HDL cholesterol participates in reverse cholesterol transport. Low HDL often accompanies insulin resistance and atherogenic dyslipidemia.',
    causesWhenHigh: ['Regular aerobic activity', 'Favorable genetics', 'Moderate alcohol (not recommended as therapy)'],
    causesWhenLow: ['Sedentary lifestyle', 'High refined-carb diet', 'Central adiposity / metabolic syndrome'],
    effectsWhenHigh: ['Generally associated with better cardiometabolic resilience'],
    effectsWhenLow: ['Higher residual cardiovascular risk, especially with high triglycerides'],
  }),
  triglycerides: narrative({
    meaning:
      'Triglycerides reflect circulating fat after meals and hepatic VLDL output. Elevation is tightly linked to insulin resistance.',
    causesWhenHigh: ['High sugar/refined carb intake', 'Alcohol', 'Poorly controlled glycaemia / obesity'],
    causesWhenLow: ['Calorie-controlled diet', 'Weight loss', 'Improved insulin sensitivity'],
    effectsWhenHigh: ['Raises pancreatitis risk at very high levels', 'Contributes to atherogenic dyslipidemia'],
    effectsWhenLow: ['Supports a healthier metabolic lipid pattern'],
  }),
  tsh: narrative({
    meaning:
      'TSH is the pituitary signal that regulates thyroid hormone production. It is the primary screen for hypo- and hyperthyroidism.',
    causesWhenHigh: ['Primary hypothyroidism', 'Recovery from illness', 'Inadequate iodine in some settings'],
    causesWhenLow: ['Hyperthyroidism', 'Excess thyroid hormone intake', 'Central (pituitary) suppression'],
    effectsWhenHigh: ['Fatigue, weight gain, cold intolerance if true hypothyroidism'],
    effectsWhenLow: ['Palpitations, heat intolerance, weight loss if thyrotoxic'],
  }),
  ft4: narrative({
    meaning:
      'Free T4 is the unbound circulating thyroid hormone available to tissues. It confirms thyroid status when TSH is abnormal.',
    causesWhenHigh: ['Hyperthyroidism', 'Excess replacement dosing'],
    causesWhenLow: ['Hypothyroidism', 'Severe non-thyroidal illness'],
    effectsWhenHigh: ['Hypermetabolic symptoms if sustained'],
    effectsWhenLow: ['Hypometabolic symptoms if sustained'],
  }),
  creatinine: narrative({
    meaning:
      'Creatinine is a muscle metabolism byproduct cleared by the kidneys. It estimates filtration when interpreted with age, sex, and muscle mass.',
    causesWhenHigh: ['Reduced kidney filtration', 'Dehydration', 'High muscle mass or recent intense training'],
    causesWhenLow: ['Low muscle mass', 'Pregnancy', 'Overhydration'],
    effectsWhenHigh: ['May indicate reduced renal reserve', 'Needs eGFR and trend correlation'],
    effectsWhenLow: ['Usually reflects lower muscle mass rather than “better” kidneys'],
  }),
  egfr: narrative({
    meaning:
      'eGFR estimates kidney filtration rate from creatinine (and demographics). Values ≥90 mL/min/1.73m² are generally reassuring in adults.',
    causesWhenHigh: ['Normal high filtration in young adults', 'Pregnancy (physiologic)'],
    causesWhenLow: ['Chronic kidney disease', 'Acute kidney injury', 'Age-related decline'],
    effectsWhenHigh: ['Usually favorable renal capacity'],
    effectsWhenLow: ['Higher risk of metabolic and cardiovascular complications over time'],
  }),
  hba1c: narrative({
    meaning:
      'HbA1c reflects average blood glucose over ~8–12 weeks. 5.7–6.4% is the prediabetes band; ≥6.5% supports diabetes diagnosis.',
    causesWhenHigh: ['Insulin resistance', 'High glycemic load diet', 'Family history of type 2 diabetes'],
    causesWhenLow: ['Tight glycemic control', 'Low glycemic dietary pattern', 'Increased activity'],
    effectsWhenHigh: ['Higher future diabetes and microvascular risk', 'Signals need for lifestyle intensification'],
    effectsWhenLow: ['Lower long-term glycemic complication risk'],
  }),
  glucose_fasting: narrative({
    meaning:
      'Fasting plasma glucose assesses overnight glucose regulation. 100–125 mg/dL indicates impaired fasting glucose (prediabetes range).',
    causesWhenHigh: ['Hepatic insulin resistance', 'Late-night refined carbs', 'Insufficient sleep / stress'],
    causesWhenLow: ['Prolonged fasting', 'Medications', 'Reactive hypoglycemia patterns'],
    effectsWhenHigh: ['Early marker of type 2 diabetes trajectory', 'Often clusters with high triglycerides and low HDL'],
    effectsWhenLow: ['May cause adrenergic symptoms if truly hypoglycemic'],
  }),
  vitamin_d: narrative({
    meaning:
      '25-hydroxy vitamin D reflects body stores. Levels <30 ng/mL indicate insufficiency; prolonged deficiency affects bone, muscle, immunity, and mood.',
    causesWhenHigh: ['High-dose supplementation', 'Granulomatous disease (rare overproduction)'],
    causesWhenLow: ['Limited sun exposure', 'Low dietary intake', 'Darker skin / indoor lifestyle', 'Obesity (volumetric dilution)'],
    effectsWhenHigh: ['Hypercalcemia risk only at toxic levels'],
    effectsWhenLow: ['Bone weakness and muscle fatigue', 'Secondary PTH rise', 'Poorer immune and recovery resilience'],
  }),
  vitamin_b12: narrative({
    meaning:
      'Vitamin B12 supports red-cell production and nerve myelination. Low-normal levels can still be symptomatic in some patients.',
    causesWhenHigh: ['Supplementation', 'Liver release in some acute states'],
    causesWhenLow: ['Low animal-product intake', 'Malabsorption / acid-suppressing drugs', 'Pernicious anemia'],
    effectsWhenHigh: ['Usually benign when due to supplements'],
    effectsWhenLow: ['Fatigue, neuropathy risk, megaloblastic anemia if progressive'],
  }),
});

/**
 * Serial values ending at the current report value.
 * Steps are small and directionally plausible over ~6–12 months.
 */
export const CLINICAL_TREND_HISTORY_BY_KEY = Object.freeze({
  hemoglobin: [13.7, 14.3, 14.1],
  wbc: [6.8, 8.1, 7.4],
  albumin: [4.0, 4.2, 4.1],
  alt: [48, 44, 42],
  ast: [38, 36, 34],
  ldl: [148, 142, 138],
  hdl: [36, 38, 39],
  triglycerides: [178, 169, 162],
  tsh: [2.9, 2.7, 2.6],
  ft4: [1.05, 1.12, 1.1],
  creatinine: [0.98, 0.96, 0.95],
  egfr: [95, 97, 98],
  hba1c: [5.9, 5.8, 5.7],
  glucose_fasting: [108, 105, 102],
  vitamin_d: [16, 20, 24],
  vitamin_b12: [268, 290, 310],
});

/** Disease risk serials ending at current scaled score (lower is better). */
export const CLINICAL_DISEASE_TREND_BY_CODE = Object.freeze({
  metabolic_syndrome: [66, 61, 58],
  dyslipidemia: [62, 57, 54],
  type_2_diabetes: [52, 49, 46],
  obesity: [58, 55, 52],
  oxidative_stress: [64, 60, 58],
  hypertension: [50, 47, 44],
  cardiac_health: [40, 36, 34],
  nafld: [54, 50, 47],
  thyroid_health: [28, 24, 22],
});

export const normalizeParameterKey = (value) => String(value || '')
  .trim()
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '_')
  .replace(/^_|_$/g, '');

export const getClinicalNarrativeByKey = (parameterKey) => {
  const key = normalizeParameterKey(parameterKey);
  return CLINICAL_NARRATIVES_BY_KEY[key] || null;
};

export const getClinicalTrendHistoryByKey = (parameterKey) => {
  const key = normalizeParameterKey(parameterKey);
  const history = CLINICAL_TREND_HISTORY_BY_KEY[key];
  return Array.isArray(history) ? history.slice() : null;
};

export const getClinicalDiseaseTrendByCode = (diseaseCode) => {
  const key = normalizeParameterKey(diseaseCode);
  const history = CLINICAL_DISEASE_TREND_BY_CODE[key];
  return Array.isArray(history) ? history.slice() : null;
};

/** Build narrative payload from a blood-parameter test row. */
export const resolveClinicalNarrativeForTest = (test) => {
  if (!test) {
    return null;
  }
  const fromKey = getClinicalNarrativeByKey(test.parameter_key)
    || getClinicalNarrativeByKey(test.test_name);
  if (fromKey) {
    return fromKey;
  }

  const name = String(test.test_name || test.parameter_key || 'This marker').trim();
  return narrative({
    meaning: `${name} is monitored to track clinically relevant shifts against the laboratory reference interval over time.`,
    causesWhenHigh: ['Physiologic stress', 'Dietary or medication effects', 'Organ-specific dysfunction'],
    causesWhenLow: ['Nutrient insufficiency', 'Reduced production or increased loss', 'Medication effects'],
    effectsWhenHigh: ['May indicate elevated clinical risk requiring correlation'],
    effectsWhenLow: ['May indicate deficiency or reduced reserve'],
  });
};
