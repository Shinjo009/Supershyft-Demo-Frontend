import {
  DEMO_IDS,
  DEMO_PDF_URLS,
  DEMO_TOKENS,
  createInitialDemoState,
} from './demoData';
import { buildPackageTestsPayload } from './packageTestsCatalog';
import {
  getClinicalDiseaseTrendByCode,
  getClinicalTrendHistoryByKey,
  resolveClinicalNarrativeForTest,
} from './clinicalMarkerDetails';

let state = createInitialDemoState();

const clone = (value) => {
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(value);
    } catch {
      /* fall through */
    }
  }
  return JSON.parse(JSON.stringify(value));
};

/** Prefer structuredClone; skip cloning for trivial primitives. */
const ok = (payload) => {
  if (payload == null || typeof payload !== 'object') {
    return payload;
  }
  return clone(payload);
};

const wrapData = (payload) => ({ data: clone(payload) });

const parsePath = (rawPath = '') => {
  const full = String(rawPath || '');
  const qIndex = full.indexOf('?');
  const pathOnly = (qIndex >= 0 ? full.slice(0, qIndex) : full).replace(/\/+$/, '') || '/';
  const search = qIndex >= 0 ? full.slice(qIndex + 1) : '';
  const fromPath = Object.fromEntries(new URLSearchParams(search).entries());
  return { pathOnly, fromPath };
};

const mergeQuery = (fromPath, query) => ({
  ...fromPath,
  ...(query && typeof query === 'object' ? query : {}),
});

const currentProfile = () => {
  const profile = state.profileByUserId[state.currentUserId]
    || state.profileByUserId[DEMO_IDS.userId];
  return clone(profile);
};

const authTokensResponse = () => ok({
  access_token: DEMO_TOKENS.access_token,
  refresh_token: DEMO_TOKENS.refresh_token,
});

const findPackage = (packageId) => {
  const id = Number(packageId);
  return state.packages.find((row) => Number(row.diagnostic_package_id) === id) || null;
};

const defaultPackageTests = () =>
  buildPackageTestsPayload({ targetCount: 94, gender: 'both', chip: 'for_you', name: '' });

const buildDiseaseDetail = (diseaseCode) => {
  const code = String(diseaseCode || '').trim().toLowerCase();
  if (state.diseaseDetails[code]) {
    return wrapData(state.diseaseDetails[code]);
  }

  const fromList = (state.riskAnalysis.diseases || []).find(
    (item) => String(item.code || '').toLowerCase() === code
  );

  return wrapData({
    code: code || 'unknown',
    name: fromList?.name || code || 'Health Risk',
    risk_score_scaled: fromList?.risk_score_scaled ?? 40,
    disease_percentile: fromList?.disease_percentile ?? 50,
    lifestyle_contribution: 40,
    meaning: 'Demo insight for this health risk based on your latest assessment.',
    causes_when_high: ['Lifestyle factors', 'Genetic predisposition'],
    causes_when_low: ['Healthy habits'],
    effects_when_high: ['Elevated long-term risk'],
    effects_when_low: ['Lower long-term risk'],
    what_to_do_when_high: ['Improve sleep, nutrition, and activity'],
    what_to_do_when_low: ['Maintain current habits'],
  });
};

const hashSeed = (value) => {
  const text = String(value || '');
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) {
    hash = ((hash << 5) - hash) + text.charCodeAt(index);
    hash |= 0;
  }
  return Math.abs(hash);
};

const roundTrendValue = (value) => {
  const abs = Math.abs(value);
  if (abs >= 100) return Math.round(value);
  if (abs >= 10) return Math.round(value * 10) / 10;
  return Math.round(value * 100) / 100;
};

const parseReferenceRange = (raw) => {
  const match = String(raw || '').match(/(-?\d+(?:\.\d+)?)\s*[-–to]+\s*(-?\d+(?:\.\d+)?)/i);
  if (!match) {
    return { low: null, high: null };
  }
  return {
    low: Number(match[1]),
    high: Number(match[2]),
  };
};

const TREND_DATES = ['2025-08-01', '2026-02-01', '2026-07-20'];

const findBloodParameterTest = (parameterKey) => {
  const needle = String(parameterKey || '').trim().toLowerCase();
  if (!needle) {
    return null;
  }

  for (const group of state.bloodParameters || []) {
    for (const test of group.tests || []) {
      const key = String(test?.parameter_key || '').trim().toLowerCase();
      const nameKey = String(test?.test_name || '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '');
      if (key === needle || nameKey === needle) {
        return test;
      }
    }
  }
  return null;
};

const findBloodParameterByDiagnosticId = (diagnosticTestId) => {
  const id = Number(diagnosticTestId);
  if (!Number.isFinite(id)) {
    return null;
  }

  for (const group of state.bloodParameters || []) {
    for (const test of group.tests || []) {
      if (Number(test?.diagnostic_test_id) === id || Number(test?.test_id) === id) {
        return test;
      }
    }
  }
  return null;
};

const resolveBloodTrendContext = (parameterKey) => {
  const test = findBloodParameterTest(parameterKey);
  if (test) {
    let low = Number(test.lower_range);
    let high = Number(test.higher_range);
    if (!Number.isFinite(low) || !Number.isFinite(high)) {
      const parsed = parseReferenceRange(test.reference_range);
      low = parsed.low;
      high = parsed.high;
    }

    const latest = Number(test.value);
    if (Number.isFinite(latest)) {
      return {
        latest,
        low: Number.isFinite(low) ? low : latest * 0.8,
        high: Number.isFinite(high) ? high : latest * 1.2,
        unit: String(test.unit || '').trim(),
        parameter: String(test.parameter_key || parameterKey).trim(),
        parameterKey: String(test.parameter_key || parameterKey).trim(),
      };
    }
  }

  const seed = hashSeed(parameterKey);
  const center = 40 + (seed % 120);
  const half = 8 + (seed % 20);
  return {
    latest: center + ((seed % 7) - 3),
    low: center - half,
    high: center + half,
    unit: 'mg/dL',
    parameter: String(parameterKey || 'blood_parameter').trim(),
    parameterKey: String(parameterKey || 'blood_parameter').trim(),
  };
};

/**
 * Build a short, clinically plausible serial ending at `latest`.
 * Changes stay modest (~4–12% of span) so charts don't jump bands unrealistically.
 */
const buildClinicalWalkSeries = (latest, low, high, seed) => {
  const span = Math.max(Math.abs(high - low), Math.abs(latest) * 0.08, 0.4);
  const step = span * (0.06 + ((seed % 5) * 0.015));
  const improving = seed % 3 !== 0;
  const direction = improving ? 1 : -1;

  // Prior points gently approach the latest result (common retest pattern).
  const mid = latest - (direction * step);
  const early = mid - (direction * step * (1.15 + ((seed % 4) * 0.08)));

  return [early, mid, latest].map(roundTrendValue);
};

const buildTrends = (query) => {
  const bloodParameter = String(query.blood_parameter || '').trim();
  const disease = String(query.diseases || query.disease || '').trim();

  if (bloodParameter) {
    const ctx = resolveBloodTrendContext(bloodParameter);
    const curated = getClinicalTrendHistoryByKey(ctx.parameterKey || bloodParameter);
    const values = curated
      || buildClinicalWalkSeries(
        ctx.latest,
        ctx.low,
        ctx.high,
        hashSeed(ctx.parameterKey || bloodParameter),
      );

    // Ensure the newest point matches the current report value.
    if (Number.isFinite(ctx.latest)) {
      values[values.length - 1] = roundTrendValue(ctx.latest);
    }

    return wrapData({
      parameter: ctx.parameter || bloodParameter,
      unit: ctx.unit,
      data_points: TREND_DATES.map((date, index) => ({
        date,
        value: values[index],
        engagement_id: 8001 + index * 500,
      })),
    });
  }

  const diseaseKey = disease || 'metabolic_syndrome';
  const diseaseSeed = hashSeed(diseaseKey);
  const diseaseRow = (state.riskAnalysis?.diseases || []).find(
    (row) => String(row?.code || '').toLowerCase() === diseaseKey.toLowerCase(),
  );
  const detail = state.diseaseDetails?.[diseaseKey]
    || state.diseaseDetails?.[diseaseKey.toLowerCase()];
  const latestRisk = Number(
    detail?.risk_score_scaled
    ?? diseaseRow?.risk_score_scaled
    ?? (40 + (diseaseSeed % 40)),
  );

  const curatedDisease = getClinicalDiseaseTrendByCode(diseaseKey);
  const riskValues = (curatedDisease || buildClinicalWalkSeries(
    latestRisk,
    Math.max(0, latestRisk - 20),
    Math.min(100, latestRisk + 20),
    diseaseSeed,
  )).map((value) => Math.max(5, Math.min(95, Math.round(value))));

  riskValues[riskValues.length - 1] = Math.max(5, Math.min(95, Math.round(latestRisk)));

  return wrapData({
    parameter: diseaseKey,
    unit: '',
    data_points: TREND_DATES.map((date, index) => ({
      date,
      risk_score_scaled: riskValues[index],
      engagement_id: 8001 + index * 500,
    })),
  });
};

const mapMembersFromPayload = (payload, mapper) => {
  const members = Array.isArray(payload?.members) ? payload.members : [];
  return wrapData({
    members: members.map((member, index) => mapper(member, index)),
  });
};

/**
 * Resolve a fake backend response for any service call.
 * Never performs network I/O.
 */
export const resolveDemoRequest = async ({
  path,
  method = 'GET',
  payload,
  query,
} = {}) => {
  const verb = String(method || 'GET').toUpperCase();
  const { pathOnly, fromPath } = parsePath(path);
  const q = mergeQuery(fromPath, query);

  // Simulate a tiny delay so loading states feel natural in demos.
  await Promise.resolve();

  /* ---------------------------- Auth / signup ---------------------------- */
  if (verb === 'POST' && (
    pathOnly === '/auth/send-otp'
    || pathOnly === '/auth/resend-otp'
  )) {
    return ok({ success: true, message: 'OTP sent (demo)' });
  }

  if (verb === 'POST' && pathOnly === '/auth/verify-otp') {
    state.currentUserId = DEMO_IDS.userId;
    return authTokensResponse();
  }

  if (verb === 'POST' && pathOnly === '/auth/refresh-token') {
    return authTokensResponse();
  }

  if (verb === 'POST' && pathOnly === '/auth/logout') {
    return ok({ success: true });
  }

  if (verb === 'POST' && /^\/auth\/switch\/\d+$/.test(pathOnly)) {
    const targetUserId = Number(pathOnly.split('/').pop());
    if (state.profileByUserId[targetUserId]) {
      state.currentUserId = targetUserId;
    }
    return authTokensResponse();
  }

  if (verb === 'POST' && pathOnly === '/users') {
    const firstName = String(payload?.first_name || 'Demo').trim() || 'Demo';
    const lastName = String(payload?.last_name || 'User').trim() || 'User';
    state.profileByUserId[DEMO_IDS.userId] = {
      ...state.profileByUserId[DEMO_IDS.userId],
      first_name: firstName,
      last_name: lastName,
      phone: String(payload?.phone || '').replace(/\D/g, '') || '9876543210',
      email: payload?.email || 'demo@example.com',
      gender: payload?.gender || 'male',
      age: payload?.age || 30,
      date_of_birth: payload?.date_of_birth || '1996-01-01',
      city: payload?.city || 'Pune',
      referred_by: payload?.referred_by,
    };
    state.profiles = state.profiles.map((row) => (
      Number(row.user_id) === DEMO_IDS.userId
        ? {
          ...row,
          first_name: firstName,
          last_name: lastName,
          phone: state.profileByUserId[DEMO_IDS.userId].phone,
          email: state.profileByUserId[DEMO_IDS.userId].email,
          gender: state.profileByUserId[DEMO_IDS.userId].gender,
          age: state.profileByUserId[DEMO_IDS.userId].age,
          city: state.profileByUserId[DEMO_IDS.userId].city,
        }
        : row
    ));
    return wrapData({ user_id: DEMO_IDS.userId, status: 'active' });
  }

  /* ------------------------------ Profile -------------------------------- */
  if (verb === 'GET' && pathOnly === '/users/me') {
    return wrapData(currentProfile());
  }

  if (verb === 'PUT' && pathOnly === '/users/me') {
    const current = state.profileByUserId[state.currentUserId] || {};
    state.profileByUserId[state.currentUserId] = {
      ...current,
      ...(payload && typeof payload === 'object' ? payload : {}),
      user_id: state.currentUserId,
    };
    state.profiles = state.profiles.map((row) => (
      Number(row.user_id) === Number(state.currentUserId)
        ? {
          ...row,
          first_name: state.profileByUserId[state.currentUserId].first_name,
          last_name: state.profileByUserId[state.currentUserId].last_name,
          gender: state.profileByUserId[state.currentUserId].gender,
          age: state.profileByUserId[state.currentUserId].age,
          date_of_birth: state.profileByUserId[state.currentUserId].date_of_birth,
          phone: state.profileByUserId[state.currentUserId].phone,
          email: state.profileByUserId[state.currentUserId].email,
          city: state.profileByUserId[state.currentUserId].city,
        }
        : row
    ));
    return wrapData(currentProfile());
  }

  if (verb === 'GET' && pathOnly === '/users/me/profiles') {
    return wrapData(clone(state.profiles));
  }

  if (verb === 'POST' && pathOnly === '/users/me/profiles') {
    const newId = state.nextSubProfileId++;
    const created = {
      user_id: newId,
      first_name: payload?.first_name || 'Family',
      last_name: payload?.last_name || 'Member',
      gender: payload?.gender || 'female',
      age: payload?.age || 28,
      date_of_birth: payload?.date_of_birth || '1998-01-01',
      phone: payload?.phone || null,
      email: payload?.email || null,
      city: payload?.city || 'Pune',
      relationship: payload?.relationship || 'family',
    };
    state.profiles.push(created);
    state.profileByUserId[newId] = {
      ...created,
      status: 'active',
      address: '',
      state: 'Maharashtra',
      pin_code: '411045',
    };
    return wrapData(created);
  }

  if (verb === 'PUT' && /^\/users\/me\/profiles\/\d+$/.test(pathOnly)) {
    const userId = Number(pathOnly.split('/').pop());
    const existing = state.profileByUserId[userId] || {};
    state.profileByUserId[userId] = {
      ...existing,
      ...(payload && typeof payload === 'object' ? payload : {}),
      user_id: userId,
    };
    state.profiles = state.profiles.map((row) => (
      Number(row.user_id) === userId
        ? { ...row, ...state.profileByUserId[userId] }
        : row
    ));
    return wrapData(state.profileByUserId[userId]);
  }

  if (verb === 'POST' && pathOnly === '/users/me/unlink') {
    const childId = Number(payload?.child_user_id || 0);
    state.profiles = state.profiles.filter((row) => Number(row.user_id) !== childId);
    delete state.profileByUserId[childId];
    return ok({ success: true });
  }

  if (verb === 'GET' && pathOnly === '/users/me/preferences') {
    return wrapData(clone(state.preferences));
  }

  if (verb === 'PUT' && pathOnly === '/users/me/preferences') {
    state.preferences = {
      ...state.preferences,
      ...(payload && typeof payload === 'object' ? payload : {}),
    };
    return wrapData(clone(state.preferences));
  }

  if (verb === 'GET' && pathOnly === '/users/me/upcoming-slot') {
    return wrapData(clone(state.upcomingSlot));
  }

  if (verb === 'POST' && pathOnly === '/support/tickets') {
    return wrapData({
      ticket_id: `DEMO-TKT-${Date.now()}`,
      status: 'open',
      message: 'Support request received (demo)',
    });
  }

  /* ---------------------------- Assessments ------------------------------ */
  if (verb === 'GET' && pathOnly === '/assessments/me') {
    return wrapData(clone(state.assessments));
  }

  if (verb === 'GET' && /^\/assessments\/\d+\/status$/.test(pathOnly)) {
    return wrapData(clone(state.assessmentStatus));
  }

  if (verb === 'POST' && /^\/assessments\/\d+\/submit$/.test(pathOnly)) {
    return ok({ success: true, status: 'submitted' });
  }

  if (verb === 'GET' && /^\/questionnaire\/\d+\/category\/\d+$/.test(pathOnly)) {
    const categoryId = Number(pathOnly.split('/').pop());
    const payloadForCategory = state.questionnaireByCategoryId[categoryId]
      || state.questionnaireByCategoryId[101]
      || { questions: [], responses: [] };
    return wrapData(clone(payloadForCategory));
  }

  if (verb === 'PUT' && /^\/questionnaire\/\d+\/category\/\d+\/responses$/.test(pathOnly)) {
    return ok({ success: true });
  }

  /* ------------------------------ Reports -------------------------------- */
  if (verb === 'GET' && /^\/reports\/\d+\/overview$/.test(pathOnly)) {
    return wrapData(clone(state.overview));
  }

  if (verb === 'GET' && /^\/reports\/\d+\/blood-parameters$/.test(pathOnly)) {
    return wrapData(clone(state.bloodParameters));
  }

  if (verb === 'GET' && /^\/reports\/\d+\/risk-analysis$/.test(pathOnly)) {
    const diseaseCode = String(q.disease || '').trim();
    if (diseaseCode) {
      return buildDiseaseDetail(diseaseCode);
    }
    return wrapData(clone(state.riskAnalysis));
  }

  if (verb === 'POST' && /^\/reports\/\d+\/health-span-index$/.test(pathOnly)) {
    return wrapData(clone(state.healthSpanIndex));
  }

  if (verb === 'GET' && pathOnly === '/reports/trends') {
    return buildTrends(q);
  }

  if (verb === 'GET' && /^\/reports\/\d+\/bio-ai\/pdf$/.test(pathOnly)) {
    return wrapData({ report_url: DEMO_PDF_URLS.bioAi });
  }

  if (verb === 'GET' && /^\/reports\/\d+\/blood-parameters\/pdf$/.test(pathOnly)) {
    return wrapData({ report_url: DEMO_PDF_URLS.blood });
  }

  if (verb === 'GET' && /^\/diagnostics\/health-parameters\/\d+$/.test(pathOnly)) {
    const testId = Number(pathOnly.split('/').pop());
    const fromState = state.diagnosticsHealthParameters[testId];
    if (fromState) {
      return wrapData(clone(fromState));
    }

    const test = findBloodParameterByDiagnosticId(testId);
    const detail = resolveClinicalNarrativeForTest(test) || {
      meaning: 'This marker is interpreted against its reference interval and clinical context over time.',
      causes_when_high: ['Metabolic stress', 'Dietary pattern', 'Organ-specific dysfunction'],
      causes_when_low: ['Nutrient insufficiency', 'Reduced synthesis or increased loss'],
      effects_when_high: ['May indicate elevated clinical risk'],
      effects_when_low: ['May indicate deficiency or reduced physiologic reserve'],
      causes: ['Clinical and lifestyle factors'],
      effects: ['Potential impact on metabolic and organ health'],
    };
    return wrapData(clone(detail));
  }

  /* ------------------------- Diagnostic packages -------------------------- */
  if (verb === 'GET' && pathOnly === '/diagnostic-packages') {
    let rows = clone(state.packages);
    const gender = String(q.gender || '').trim().toLowerCase();
    const filterChip = String(q.filter_chip || '').trim().toLowerCase();

    if (gender && gender !== 'both') {
      rows = rows.filter((row) => {
        const suitability = String(row.gender_suitability || 'both').toLowerCase();
        return suitability === 'both' || suitability === gender;
      });
    }

    if (filterChip && filterChip !== 'all') {
      rows = rows.filter((row) => String(row.filter_chip || '').toLowerCase() === filterChip);
    }

    return wrapData(rows);
  }

  if (verb === 'GET' && pathOnly === '/diagnostic-packages/filters-chips') {
    return wrapData(clone(state.packageFilterChips));
  }

  if (verb === 'GET' && /^\/diagnostic-packages\/\d+$/.test(pathOnly)) {
    const pkg = findPackage(pathOnly.split('/').pop());
    if (!pkg) {
      throw new Error('Package not found (demo).');
    }
    return wrapData(clone(pkg));
  }

  if (verb === 'GET' && /^\/diagnostic-packages\/\d+\/tests$/.test(pathOnly)) {
    const packageId = Number(pathOnly.split('/')[2]);
    const tests = state.packageTestsById[packageId] || defaultPackageTests();
    return wrapData(clone(tests));
  }

  if (verb === 'GET' && pathOnly === '/diagnostic-test-groups') {
    let rows = clone(state.testGroups);
    const filterChip = String(q.filter_chip || '').trim().toLowerCase();
    if (filterChip) {
      rows = rows.filter((row) => String(row.filter_chip || '').toLowerCase() === filterChip);
    }
    return wrapData(rows);
  }

  if (verb === 'GET' && /^\/diagnostic-test-groups\/\d+\/tests$/.test(pathOnly)) {
    const groupId = Number(pathOnly.split('/')[2]);
    return wrapData(clone(state.testGroupTestsById[groupId] || []));
  }

  /* ------------------------------ Booking -------------------------------- */
  if (verb === 'POST' && pathOnly === '/book/check-service-availability') {
    return mapMembersFromPayload(payload, (member) => ({
      user_id: Number(member?.user_id) || DEMO_IDS.userId,
      status: 'serviceable',
      engagement_id: DEMO_IDS.engagementId + (Number(member?.user_id) || 0),
      zone_id: 12,
      message: 'Serviceable',
    }));
  }

  if (verb === 'POST' && pathOnly === '/book/available-slots') {
    return mapMembersFromPayload(payload, (member) => ({
      user_id: Number(member?.user_id) || DEMO_IDS.userId,
      engagement_id: Number(member?.engagement_id) || DEMO_IDS.engagementId,
      slots: [
        { stm_id: 'stm-0600', slot_time: '06:00:00', end_time: '07:00:00' },
        { stm_id: 'stm-0700', slot_time: '07:00:00', end_time: '08:00:00' },
        { stm_id: 'stm-0800', slot_time: '08:00:00', end_time: '09:00:00' },
        { stm_id: 'stm-1000', slot_time: '10:00:00', end_time: '11:00:00' },
      ],
    }));
  }

  if (verb === 'POST' && pathOnly === '/book/lock') {
    return mapMembersFromPayload(payload, (member) => ({
      user_id: Number(member?.user_id) || DEMO_IDS.userId,
      engagement_id: Number(member?.engagement_id) || DEMO_IDS.engagementId,
      status: 'locked',
      message: 'Slot locked',
    }));
  }

  if (verb === 'GET' && /^\/engagements\/\d+$/.test(pathOnly)) {
    const engagementId = Number(pathOnly.split('/').pop());
    return wrapData({
      engagement_id: engagementId,
      status: 'draft',
      diagnostic_package_id: DEMO_IDS.diagnosticPackageId,
    });
  }

  if (verb === 'POST' && /^\/engagements\/\d+\/assessment-packages$/.test(pathOnly)) {
    return wrapData({
      success: true,
      package_code: payload?.package_code || 'MY_FITNESS_PRINT',
    });
  }

  console.warn(`[demoApi] Unhandled ${verb} ${pathOnly} — returning empty success`);
  return ok({ success: true, data: null });
};

export const resetDemoState = () => {
  state = createInitialDemoState();
};

export const getDemoPdfUrl = (kind) => (
  kind === 'blood' ? DEMO_PDF_URLS.blood : DEMO_PDF_URLS.bioAi
);
