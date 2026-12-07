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

/** Cura assistant API host — disabled in demo; UI uses local fixtures. */
export const CURA_API_BASE_URL = DEMO_MODE
	? ''
	: (
		process.env.REACT_APP_CURA_API_BASE_URL ||
		process.env.CURA_API_BASE_URL ||
		'https://api-cura.supershyft.com'
	).replace(/\/+$/, '');

/** Publishable key only. Unused while PAYMENT_DEMO_MODE is forced on. */
export const RAZORPAY_KEY_ID = DEMO_MODE
	? ''
	: (process.env.REACT_APP_RAZORPAY_KEY_ID || '').trim();

/** Always on for the demo build — skips Razorpay UI and server calls. */
export const PAYMENT_DEMO_MODE = DEMO_MODE
	? true
	: process.env.REACT_APP_PAYMENT_DEMO === 'true';

/** Analytics off for conference demos. */
export const GA_MEASUREMENT_ID = DEMO_MODE
	? ''
	: (process.env.REACT_APP_GA_MEASUREMENT_ID || '').trim();
