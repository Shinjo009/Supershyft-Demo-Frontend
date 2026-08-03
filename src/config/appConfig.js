const normalizedBaseUrl = (
	process.env.REACT_APP_BACKEND_BASE_URL ||
	process.env.BACKEND_BASE_URL ||
	''
).replace(/\/+$/, '');

const normalizedSignupBearerToken =
	process.env.REACT_APP_SIGNUP_BEARER_TOKEN ||
	process.env.SIGNUP_BEARER_TOKEN ||
	'';

/**
 * Conference / client demo build: no real backend.
 * Hardcoded fixtures are served from `src/demo/*`. Keep this `true` for demos.
 */
export const DEMO_MODE = true;

export const BACKEND_BASE_URL = DEMO_MODE ? '' : normalizedBaseUrl;
export const BACKEND_ENABLED = DEMO_MODE ? false : Boolean(BACKEND_BASE_URL);
export const SIGNUP_BEARER_TOKEN = DEMO_MODE ? '' : normalizedSignupBearerToken;

/** Publishable key only (safe in browser). Used if the create-order API does not return `keyId`. */
export const RAZORPAY_KEY_ID = DEMO_MODE
	? ''
	: (process.env.REACT_APP_RAZORPAY_KEY_ID || '').trim();

/** Demo skips Razorpay UI and confirms booking immediately. */
export const PAYMENT_DEMO_MODE = DEMO_MODE
	? true
	: process.env.REACT_APP_PAYMENT_DEMO === 'true';

/** Google Analytics 4 Measurement ID. Disabled in demo mode. */
export const GA_MEASUREMENT_ID = DEMO_MODE
	? ''
	: (process.env.REACT_APP_GA_MEASUREMENT_ID || '').trim();
