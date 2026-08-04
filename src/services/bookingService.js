/**
 * Packages booking APIs (demo: availability + slots + lock only).
 */

import { authorizedRequest } from './apiClient';

const CHECK_SERVICE_AVAILABILITY_PATH =
  process.env.REACT_APP_CHECK_SERVICE_AVAILABILITY_PATH || '/book/check-service-availability';
const AVAILABLE_SLOTS_PATH =
  process.env.REACT_APP_AVAILABLE_SLOTS_PATH || '/book/available-slots';
const LOCK_SLOTS_PATH =
  process.env.REACT_APP_LOCK_SLOTS_PATH || '/book/lock';

export const AREA_NOT_SERVICEABLE_MESSAGE = 'This area is not yet serviceable.';

/**
 * Convert UI slot like "06:00 AM" to API format "6:00" (24h, minutes zero-padded).
 */
export const formatBloodCollectionTimeSlot = (selectedTimeSlot) => {
  if (!selectedTimeSlot || typeof selectedTimeSlot !== 'string') {
    return '';
  }
  const trimmed = selectedTimeSlot.trim();
  const parts = trimmed.split(/\s+/);
  if (parts.length < 2) {
    return '';
  }
  const meridiem = String(parts[parts.length - 1] || '').toUpperCase();
  const timeValue = parts.slice(0, -1).join(' ');
  const [hourText, minuteRaw = '0'] = timeValue.split(':');
  let hour24 = Number(hourText);
  const minutes = Number(String(minuteRaw).replace(/\D/g, '') || '0');
  if (!Number.isFinite(hour24) || !Number.isFinite(minutes)) {
    return '';
  }
  if (meridiem === 'PM' && hour24 !== 12) {
    hour24 += 12;
  }
  if (meridiem === 'AM' && hour24 === 12) {
    hour24 = 0;
  }
  return `${hour24}:${String(minutes).padStart(2, '0')}`;
};

const assertServiceAvailabilityMember = (member, index) => {
  const label = `Member ${index + 1}`;
  if (!Number.isInteger(member.user_id) || member.user_id <= 0) {
    throw new Error(`${label}: missing or invalid user_id for service check.`);
  }
  if (!Number.isInteger(member.diagnostic_package_id) || member.diagnostic_package_id <= 0) {
    throw new Error(`${label}: missing or invalid diagnostic package for service check.`);
  }
  if (!String(member.address_line || '').trim()) {
    throw new Error(`${label}: address line is required for service check.`);
  }
  if (!String(member.city || '').trim()) {
    throw new Error(`${label}: city is required for service check.`);
  }
  if (!String(member.pincode || '').trim()) {
    throw new Error(`${label}: pincode is required for service check.`);
  }
};

/**
 * Build POST /book/check-service-availability body.
 * Combines house + building/area into a single `address_line`.
 */
export const buildCheckServiceAvailabilityPayload = ({
  selectedPatients,
  addressData,
  getPackageForPatient,
  getNumericPatientUserId,
}) => {
  if (!Array.isArray(selectedPatients) || selectedPatients.length === 0) {
    throw new Error('Select at least one member to continue.');
  }

  const house = String(addressData?.house || '').trim();
  const area = String(addressData?.area || '').trim();
  const address_line = [house, area].filter(Boolean).join(', ');
  const landmark = String(addressData?.landmark || '').trim();
  const city = String(addressData?.city || '').trim();
  const pincode = String(addressData?.pincode || '').trim();

  if (!house || !area || !city || !pincode) {
    throw new Error('Enter house/flat no., building/area, city, and pincode to continue.');
  }

  const members = selectedPatients.map((patient) => {
    const user_id = getNumericPatientUserId(patient);
    const memberPackage = getPackageForPatient(patient.id);
    const diagnostic_package_id = Number(
      memberPackage?.apiData?.diagnostic_package_id
        ?? memberPackage?.apiData?.id
        ?? memberPackage?.id
        ?? 0,
    );

    return {
      user_id,
      address_line,
      landmark,
      city,
      pincode,
      diagnostic_package_id,
    };
  });

  members.forEach(assertServiceAvailabilityMember);
  return { members };
};

/**
 * @param {unknown} response Parsed API response body
 * @returns {Array<object>} Per-member availability results
 */
export const extractServiceAvailabilityMembers = (response) => {
  const data = response?.data ?? response;
  if (Array.isArray(data?.members)) {
    return data.members;
  }
  if (Array.isArray(data)) {
    return data;
  }
  return [];
};

/**
 * @param {unknown} response Parsed API response body
 * @returns {boolean} True when every member has status "serviceable"
 */
export const isAreaServiceable = (response) => {
  const members = extractServiceAvailabilityMembers(response);
  if (!members.length) {
    return false;
  }
  return members.every((member) => (
    String(member?.status || '').trim().toLowerCase() === 'serviceable'
  ));
};

/**
 * @param {unknown} response Parsed API response body
 * @returns {boolean} True when the payload indicates service is not available
 */
export const isServiceAvailabilityDenied = (response) => !isAreaServiceable(response);

/**
 * @param {{ members: Array<object> }} payload
 * @returns {Promise<unknown>} Parsed JSON body from server
 */
export async function checkServiceAvailability(payload) {
  return authorizedRequest(CHECK_SERVICE_AVAILABILITY_PATH, {
    method: 'POST',
    payload,
    missingAuthMessage: 'Please log in to continue booking.',
  });
}

/**
 * @param {unknown} response Parsed service-availability API response
 * @returns {Record<number, object>} user_id → availability member (engagement_id, zone_id, …)
 */
export const mapServiceAvailabilityByUserId = (response) => {
  const members = extractServiceAvailabilityMembers(response);
  const byUserId = {};
  members.forEach((member) => {
    const userId = Number(member?.user_id);
    if (Number.isInteger(userId) && userId > 0) {
      byUserId[userId] = member;
    }
  });
  return byUserId;
};

/**
 * Convert API slot_time like "06:00:00" to UI label "06:00 AM".
 */
export const formatApiSlotTimeToDisplay = (slotTime) => {
  const parts = String(slotTime || '').trim().split(':');
  const hour24 = Number(parts[0]);
  const minutes = String(parts[1] || '00').padStart(2, '0');
  if (!Number.isFinite(hour24)) {
    return '';
  }
  const meridiem = hour24 >= 12 ? 'PM' : 'AM';
  let hour12 = hour24 % 12;
  if (hour12 === 0) {
    hour12 = 12;
  }
  return `${String(hour12).padStart(2, '0')}:${minutes} ${meridiem}`;
};

/**
 * @param {unknown} response Parsed available-slots API response
 * @returns {Array<object>} Per-member slot results
 */
export const extractAvailableSlotsMembers = (response) => {
  const data = response?.data ?? response;
  if (Array.isArray(data?.members)) {
    return data.members;
  }
  if (Array.isArray(data)) {
    return data;
  }
  return [];
};

/**
 * Normalize API slot rows for the schedule UI.
 */
export const normalizeAvailableSlotsForUi = (response) => {
  const members = extractAvailableSlotsMembers(response);
  const memberWithSlots = members.find((member) => Array.isArray(member?.slots) && member.slots.length > 0)
    || members[0];
  const slots = Array.isArray(memberWithSlots?.slots) ? memberWithSlots.slots : [];

  return slots
    .map((slot) => ({
      ...slot,
      stm_id: String(slot?.stm_id || ''),
      slot_time: String(slot?.slot_time || ''),
      end_time: String(slot?.end_time || ''),
      displayLabel: formatApiSlotTimeToDisplay(slot?.slot_time),
    }))
    .filter((slot) => slot.displayLabel);
};

export const chunkScheduleSlots = (slots, size = 3) => {
  const rows = [];
  for (let index = 0; index < slots.length; index += size) {
    rows.push(slots.slice(index, index + size));
  }
  return rows;
};

/**
 * Build POST /book/available-slots body.
 *
 * @param {object} params
 * @param {Array} params.selectedPatients
 * @param {(patient: object) => number|null} params.getNumericPatientUserId
 * @param {Record<number, object>} params.serviceAvailabilityByUserId
 * @param {string} params.bloodCollectionDate — YYYY-MM-DD
 */
export const buildAvailableSlotsPayload = ({
  selectedPatients,
  getNumericPatientUserId,
  serviceAvailabilityByUserId,
  bloodCollectionDate,
}) => {
  if (!Array.isArray(selectedPatients) || selectedPatients.length === 0) {
    throw new Error('Select at least one member to view slots.');
  }
  if (!String(bloodCollectionDate || '').trim()) {
    throw new Error('Select a collection date.');
  }

  const members = selectedPatients.map((patient, index) => {
    const user_id = getNumericPatientUserId(patient);
    const availability = serviceAvailabilityByUserId?.[user_id];
    const engagement_id = Number(availability?.engagement_id);

    if (!Number.isInteger(user_id) || user_id <= 0) {
      throw new Error(`Member ${index + 1}: missing or invalid user_id for slot lookup.`);
    }
    if (!Number.isInteger(engagement_id) || engagement_id <= 0) {
      throw new Error(`Member ${index + 1}: missing engagement for slot lookup.`);
    }

    return {
      user_id,
      engagement_id,
      blood_collection_date: bloodCollectionDate,
    };
  });

  return { members };
};

/**
 * @param {{ members: Array<object> }} payload
 * @returns {Promise<unknown>} Parsed JSON body from server
 */
export async function fetchAvailableSlots(payload) {
  return authorizedRequest(AVAILABLE_SLOTS_PATH, {
    method: 'POST',
    payload,
    missingAuthMessage: 'Please log in to view available slots.',
  });
}

/**
 * Build POST /book/lock body.
 */
export const buildLockSlotsPayload = ({
  selectedPatients,
  getNumericPatientUserId,
  serviceAvailabilityByUserId,
  bloodCollectionDate,
  bloodCollectionTimeSlotId,
  bloodCollectionTimeSlot,
  addressData,
}) => {
  if (!Array.isArray(selectedPatients) || selectedPatients.length === 0) {
    throw new Error('Select at least one member to lock a slot.');
  }
  if (!String(bloodCollectionDate || '').trim()) {
    throw new Error('Select a collection date.');
  }
  const slotId = String(bloodCollectionTimeSlotId || '').trim();
  if (!slotId) {
    throw new Error('Select a valid time slot.');
  }
  const slotTime = String(bloodCollectionTimeSlot || '').trim();
  if (!slotTime) {
    throw new Error('Select a valid time slot.');
  }
  const pincode = String(addressData?.pincode || '').trim();

  const members = selectedPatients.map((patient, index) => {
    const user_id = getNumericPatientUserId(patient);
    const engagement_id = Number(serviceAvailabilityByUserId?.[user_id]?.engagement_id);

    if (!Number.isInteger(user_id) || user_id <= 0) {
      throw new Error(`Member ${index + 1}: missing or invalid user_id for slot lock.`);
    }
    if (!Number.isInteger(engagement_id) || engagement_id <= 0) {
      throw new Error(`Member ${index + 1}: missing engagement for slot lock.`);
    }

    return {
      user_id,
      engagement_id,
      blood_collection_date: bloodCollectionDate,
      blood_collection_time_slot_id: slotId,
      blood_collection_time_slot: slotTime,
      ...(pincode ? { pincode } : {}),
    };
  });

  return { members };
};

/**
 * @param {{ members: Array<object> }} payload
 * @returns {Promise<unknown>} Parsed JSON body from server
 */
export async function lockSlots(payload) {
  return authorizedRequest(LOCK_SLOTS_PATH, {
    method: 'POST',
    payload,
    missingAuthMessage: 'Please log in to lock your slot.',
  });
}

/**
 * @param {number} engagementId
 * @returns {Promise<unknown>}
 */
export async function getEngagementDetails(engagementId) {
  const id = Number(engagementId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error('Invalid engagement id.');
  }

  return authorizedRequest(`/engagements/${id}`, {
    method: 'GET',
    missingAuthMessage: 'Please log in to resume your booking.',
  });
}
