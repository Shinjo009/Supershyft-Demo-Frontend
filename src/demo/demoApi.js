import {
  DEMO_IDS,
  DEMO_PDF_URLS,
  DEMO_TOKENS,
  createInitialDemoState,
} from './demoData';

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

const defaultPackageTests = () => ({
  samples_required: 'both',
  groups: [
    {
      group_id: 1,
      group_name: 'Liver Profile',
      display_order: 1,
      icon_key: 'liver',
      tests: [
        { test_name: 'Albumin', diagnostic_test_id: DEMO_IDS.diagnosticTestIdAlbumin },
        { test_name: 'ALT (SGPT)' },
        { test_name: 'AST (SGOT)' },
      ],
    },
    {
      group_id: 2,
      group_name: 'Lipid Profile',
      display_order: 2,
      icon_key: 'heart',
      tests: [
        { test_name: 'LDL Cholesterol' },
        { test_name: 'HDL Cholesterol' },
        { test_name: 'Triglycerides' },
      ],
    },
    {
      group_id: 3,
      group_name: 'Thyroid Profile',
      display_order: 3,
      icon_key: 'thyroid',
      tests: [
        { test_name: 'TSH' },
        { test_name: 'Free T4' },
      ],
    },
  ],
});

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

const buildTrends = (query) => {
  const bloodParameter = String(query.blood_parameter || '').trim();
  const disease = String(query.diseases || query.disease || '').trim();

  if (bloodParameter) {
    return wrapData({
      parameter: bloodParameter,
      unit: 'mg/dL',
      data_points: [
        { date: '2025-08-01', value: 158, engagement_id: 8001 },
        { date: '2026-02-01', value: 149, engagement_id: 8501 },
        { date: '2026-07-20', value: 142, engagement_id: DEMO_IDS.engagementId },
      ],
    });
  }

  return wrapData({
    parameter: disease || 'metabolic_syndrome',
    unit: '',
    data_points: [
      { date: '2025-08-01', risk_score_scaled: 74, engagement_id: 8001 },
      { date: '2026-02-01', risk_score_scaled: 70, engagement_id: 8501 },
      { date: '2026-07-20', risk_score_scaled: 68, engagement_id: DEMO_IDS.engagementId },
    ],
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
    const detail = state.diagnosticsHealthParameters[testId] || {
      meaning: 'This marker helps assess metabolic and organ health trends over time.',
      causes_when_high: ['Lifestyle factors', 'Diet patterns'],
      causes_when_low: ['Nutrient gaps', 'Underlying conditions'],
      effects_when_high: ['May indicate elevated risk'],
      effects_when_low: ['May indicate deficiency risk'],
      causes: ['Lifestyle and clinical factors'],
      effects: ['Health outcome impact'],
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
  if (verb === 'GET' && pathOnly === '/geocode/search') {
    return wrapData([
      {
        display_name: 'Baner, Pune, Maharashtra 411045',
        lat: '18.5590',
        lon: '73.7868',
        address: {
          city: 'Pune',
          state: 'Maharashtra',
          postcode: '411045',
        },
      },
    ]);
  }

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

  if (verb === 'POST' && pathOnly === '/book/pay') {
    return wrapData({
      razorpay_order_id: 'order_demo_ABC123',
      amount_paise: 499900,
      currency: 'INR',
      key_id: 'rzp_test_demoKey',
      booking_ids: ['bk_demo_1'],
      booking_id: 'bk_demo_1',
      members: Array.isArray(payload?.members) ? payload.members : [],
    });
  }

  if (verb === 'POST' && pathOnly === '/book/bio-ai') {
    return mapMembersFromPayload(payload, (member, index) => ({
      user_id: Number(member?.user_id) || DEMO_IDS.userId,
      status: 'success',
      booking_id: `HLT-DEMO-${998877 + index}`,
      message: 'Booking confirmed',
    }));
  }

  if (verb === 'GET' && pathOnly === '/book/me/drafts') {
    return wrapData({ drafts: [] });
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

  /* --------------------------- Payments (legacy) ------------------------- */
  if (verb === 'POST' && pathOnly === '/payments/create-order') {
    return wrapData({
      razorpay_order_id: 'order_demo_legacy',
      amount_paise: 499900,
      currency: 'INR',
      key_id: 'rzp_test_demoKey',
    });
  }

  if (verb === 'POST' && (
    pathOnly === '/payments/verify'
    || pathOnly === '/payments/failed'
  )) {
    return ok({ success: true });
  }

  if (verb === 'GET' && /^\/payments\/booking\/.+\/status$/.test(pathOnly)) {
    return wrapData({ status: 'confirmed' });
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
