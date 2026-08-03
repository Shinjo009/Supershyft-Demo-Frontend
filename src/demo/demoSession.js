import { DEMO_MODE } from '../config/appConfig';
import { DEMO_TOKENS } from './demoData';
import { saveAuthTokens } from '../utils/authStorage';

/**
 * Seed a demo session so the app restores straight into the authenticated home
 * experience without requiring OTP or a backend.
 */
export const ensureDemoSession = () => {
  if (!DEMO_MODE || typeof window === 'undefined') {
    return;
  }

  saveAuthTokens({
    accessToken: DEMO_TOKENS.access_token,
    refreshToken: DEMO_TOKENS.refresh_token,
  });

  try {
    window.localStorage.setItem('latestAssessmentId', '7451');
  } catch {
    /* ignore storage failures */
  }
};
