/*
 * Centralized route-level prefetch for code-split pages.
 *
 * React.lazy() defers each screen’s JS until first navigation. Calling the same
 * dynamic import() ahead of time warms webpack’s module cache so the next
 * `setCurrentPage(...)` mount is not blocked on network + parse for that chunk.
 *
 * Keep prefetch light: aggressive warming of every route + heavy Superclub assets
 * competes with scroll and first paint on Home.
 */

import { prefetchPackagesPageData } from '../services/diagnosticPackagesService';
import { preloadPackageCardImages } from './packagesImagePreload';
import { preloadSuperclub2TileImages } from './superclub2ImagePreload';

const APP_ROUTE_LOADERS = {
  home: () => import('../pages/HomePage'),
  /** Same module as `doctors`; NavBar uses this id. */
  'super-sync': () => import('../pages/DoctorsPage'),
  otp: () => import('../pages/OTPPage'),
  signup: () => import('../pages/SignupPage'),
  'health-insights': () => import('../pages/HealthInsightsPage'),
  'health-scan-index': () => import('../pages/HealthScanIndexPage'),
  profile: () => import('../pages/ProfilePage'),
  'all-appointments': () => import('../pages/AllAppointmentsPage'),
  reports: () => import('../pages/ReportsPage'),
  nutrition: () => import('../pages/NutritionPage'),
  'customer-support': () => import('../pages/CustomerSupportPage'),
  permissions: () => import('../pages/PermissionsPage'),
  'add-account': () => import('../pages/AddAccountPage'),
  'edit-profile': () => import('../pages/EditProfilePage'),
  faq: () => import('../pages/FAQPage'),
  terms: () => import('../pages/TermsConditionsPage'),
  'privacy-policy': () => import('../pages/PrivacyPolicyPage'),
  'health-assessment': () => import('../pages/HealthAssessmentPage'),
  'questionnaire-blank': () => import('../pages/QuestionnaireBlankPage'),
  'blood-markers': () => import('../pages/BloodMarkersPage/BloodMarkersPage'),
  packages: () => import('../pages/PackagesPage'),
  'package-details': () => import('../pages/PackageDetailsPage'),
  'create-custom-package': () => import('../pages/CreateCustomPackagePage/CreateCustomPackagePage'),
  'review-package': () => import('../pages/PackageDetailsPage'),
  doctors: () => import('../pages/DoctorsPage'),
  'integrated-health-program': () => import('../pages/IntegratedHealthProgramPage'),
  'expert-details-doctor': () => import('../pages/ExpertDetailsPage'),
  'expert-details-nutritionist': () => import('../pages/ExpertDetailsPage'),
  'super-club': () => import('../pages/Superclub2/Superclub2Page'),
  'super-club-early-access': () => import('../pages/Superclub2/SuperclubEarlyAccessPage'),
  'super-club-playlist-confirm': () => import('../pages/Superclub2/SuperclubPlaylistConfirmPage'),
  'disease-risk-analysis': () => import('../pages/DiseaseRiskAnalysisPage'),
  'disease-detail': () => import('../pages/DiseaseDetailPage'),
};

const NAVBAR_ROUTE_IDS = ['home', 'packages', 'super-club', 'super-sync'];

let prefetchQueue = Promise.resolve();
let prefetchInFlight = 0;
const MAX_CONCURRENT_PREFETCH = 1;

const enqueuePrefetch = (work) => {
  prefetchQueue = prefetchQueue
    .then(async () => {
      while (prefetchInFlight >= MAX_CONCURRENT_PREFETCH) {
        await new Promise((resolve) => {
          window.setTimeout(resolve, 40);
        });
      }
      prefetchInFlight += 1;
      try {
        await work();
      } finally {
        prefetchInFlight -= 1;
      }
    })
    .catch(() => {});
};

export const prefetchRouteChunk = (id) => {
  const loader = APP_ROUTE_LOADERS[id];
  if (!loader) {
    return;
  }

  enqueuePrefetch(async () => {
    try {
      if (id === 'packages') {
        prefetchPackagesPageData();
        void preloadPackageCardImages();
      }
      if (id === 'super-club' || id === 'super-club-playlist-confirm') {
        void preloadSuperclub2TileImages();
      }
      await loader();
    } catch (error) {
      console.warn('Route prefetch failed:', id, error);
    }
  });
};

/** Bottom-nav destinations only — avoid warming multi‑MB Superclub assets until opened. */
export const prefetchNavbarRoutes = () => {
  prefetchRouteChunk('home');
  prefetchRouteChunk('packages');
  prefetchRouteChunk('super-sync');
  // Defer Superclub chunk slightly so Home paint stays smooth.
  if (typeof window !== 'undefined') {
    window.setTimeout(() => prefetchRouteChunk('super-club'), 1800);
  }
};

/**
 * Kept for App.js compatibility — intentionally no-op.
 * Prefetching every secondary route fights Home scroll smoothness.
 */
export const prefetchSecondaryAppRouteChunks = () => {};

/**
 * Likely navigations from the current screen (same chunk ids as `currentPage` in App).
 * Kept short so we do not storm the main thread after every page change.
 */
const LIKELY_NEXT_ROUTES = {
  splash: ['login'],
  login: ['otp'],
  signup: ['otp'],
  otp: ['health-insights'],
  'health-insights': ['home'],
  home: ['packages', 'profile', 'blood-markers'],
  profile: ['edit-profile', 'home'],
  packages: ['home'],
  'package-details': ['packages'],
  doctors: ['home'],
  'super-club': ['home'],
  'health-scan-index': ['home'],
  'blood-markers': ['home'],
  'disease-risk-analysis': ['disease-detail'],
  'disease-detail': ['disease-risk-analysis'],
  'health-assessment': ['home'],
};

/**
 * Prefetch webpack chunks for routes the user is likely to open next from `currentPage`.
 * Schedules work on idle so it does not compete with the incoming screen’s first paint.
 */
export const prefetchLikelyNextRoutes = (currentPage) => {
  const ids = LIKELY_NEXT_ROUTES[String(currentPage || '')];
  if (!Array.isArray(ids) || ids.length === 0) {
    return;
  }

  const run = () => {
    ids.forEach((id) => {
      prefetchRouteChunk(id);
    });
  };

  if (typeof window === 'undefined') {
    return;
  }

  const ric = window.requestIdleCallback;
  if (typeof ric === 'function') {
    ric(run, { timeout: 4000 });
    return;
  }

  window.setTimeout(run, 600);
};
