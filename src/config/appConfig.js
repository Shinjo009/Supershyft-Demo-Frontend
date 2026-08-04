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
