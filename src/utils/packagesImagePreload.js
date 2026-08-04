/**
 * Package face-card backgrounds — warm the browser image cache before / while Packages loads.
 */
import elitePerformanceFemaleCardBg from '../images/PackagesPage/elite-performance-female-card-bg.webp';
import elitePerformanceMaleCardBg from '../images/PackagesPage/elite-performance-male-card-bg.webp';
import peakPerformanceFemaleCardBg from '../images/PackagesPage/peak-performance-female-card-bg.webp';
import peakPerformanceMaleCardBg from '../images/PackagesPage/peak-performance-male-card-bg.webp';
import cSuiteCardBg from '../images/PackagesPage/c-suite-card-bg.webp';
import cSuiteFemaleCardBg from '../images/PackagesPage/c-suite-female-card-bg.webp';
import supershyftCoreCardBg from '../images/PackagesPage/supershyft-core-card-bg.webp';
import supershyftCorePlusCardBg from '../images/PackagesPage/supershyft-core-plus-card-bg.webp';
import oncocareFemaleCardBg from '../images/PackagesPage/oncocare-female-card-bg.webp';
import oncocareMaleCardBg from '../images/PackagesPage/oncocare-male-card-bg.webp';
import hairHealthFemaleCardBg from '../images/PackagesPage/hair-health-female-card-bg.webp';
import hairHealthMaleCardBg from '../images/PackagesPage/hair-health-male-card-bg.webp';
import genZFemaleCardBg from '../images/PackagesPage/gen-z-female-card-bg.webp';
import genZMaleCardBg from '../images/PackagesPage/gen-z-male-card-bg.webp';
import fatigueCardBg from '../images/PackagesPage/fatigue-card-bg.webp';
import sleepCardBg from '../images/PackagesPage/sleep-card-bg.webp';
import executiveFemaleCardBg from '../images/PackagesPage/executive-female-card-bg.webp';
import executiveMaleCardBg from '../images/PackagesPage/executive-male-card-bg.webp';
import bioAllergyPlusCardBg from '../images/PackagesPage/bio-allergy-plus-card-bg.webp';
import menstrualHealthCardBg from '../images/PackagesPage/menstrual-health-card-bg.webp';

export const PACKAGE_CARD_IMAGE_URLS = Object.freeze([
  // Elite Performance male card currently uses the female asset (and vice versa).
  elitePerformanceFemaleCardBg,
  elitePerformanceMaleCardBg,
  peakPerformanceFemaleCardBg,
  peakPerformanceMaleCardBg,
  cSuiteCardBg,
  cSuiteFemaleCardBg,
  supershyftCoreCardBg,
  supershyftCorePlusCardBg,
  oncocareFemaleCardBg,
  oncocareMaleCardBg,
  hairHealthFemaleCardBg,
  hairHealthMaleCardBg,
  genZFemaleCardBg,
  genZMaleCardBg,
  fatigueCardBg,
  sleepCardBg,
  executiveFemaleCardBg,
  executiveMaleCardBg,
  bioAllergyPlusCardBg,
  menstrualHealthCardBg,
]);

let preloadPromise = null;

const warmImage = (src) => new Promise((resolve) => {
  if (!src) {
    resolve();
    return;
  }

  const img = new Image();
  img.decoding = 'async';
  const finish = () => resolve();
  img.onload = finish;
  img.onerror = finish;
  img.src = src;
});

/** Start downloading package card images (idempotent). Priority: first few cards. */
export const preloadPackageCardImages = () => {
  if (typeof window === 'undefined') {
    return Promise.resolve();
  }

  if (!preloadPromise) {
    const priority = PACKAGE_CARD_IMAGE_URLS.slice(0, 6);
    const rest = PACKAGE_CARD_IMAGE_URLS.slice(6);
    preloadPromise = Promise.all(priority.map((src) => warmImage(src))).then(() => (
      Promise.all(rest.map((src) => warmImage(src)))
    ));
  }

  return preloadPromise;
};
