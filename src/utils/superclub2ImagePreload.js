/**
 * Super Club section assets — warm the browser image cache before navigation.
 * Covers landing tiles + playlist-confirm fan cards (all unique WebPs).
 */
import imgPaddle2 from '../images/Superclub2/Paddle 2.webp';
import imgPaddle from '../images/Superclub2/Paddle.webp';
import imgPickleBall from '../images/Superclub2/Pickle Ball.webp';
import imgCycling from '../images/Superclub2/Cycling.webp';
import imgRunning from '../images/Superclub2/Running.webp';
import imgBadminton from '../images/Superclub2/Badminton.webp';
import imgBadminton2 from '../images/Superclub2/Badminton2.webp';
import imgYoga from '../images/Superclub2/Yoga.webp';
import imgYoga2 from '../images/Superclub2/Yoga2.webp';
import imgPilates from '../images/Superclub2/Pilates.webp';
import imgGym from '../images/Superclub2/Gym.webp';
import imgFootball from '../images/Superclub2/Football.webp';
import imgCricket from '../images/Superclub2/Cricket.webp';
import imgCricket1 from '../images/Superclub2/Cricket (1).webp';
import imgMeditation from '../images/Superclub2/Meditation.webp';

/** Landing masonry tiles (Superclub2Page). */
export const SUPERCLUB2_TILE_IMAGE_URLS = Object.freeze([
  imgPaddle2,
  imgCycling,
  imgRunning,
  imgBadminton2,
  imgYoga2,
  imgPilates,
  imgGym,
  imgFootball,
  imgCricket1,
  imgMeditation,
]);

/** Full set used across Superclub screens (landing + playlist confirm). */
export const SUPERCLUB2_ALL_IMAGE_URLS = Object.freeze([
  ...SUPERCLUB2_TILE_IMAGE_URLS,
  imgPaddle,
  imgPickleBall,
  imgBadminton,
  imgYoga,
  imgCricket,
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
  if (typeof img.decode === 'function') {
    img.decode().then(finish).catch(finish);
  }
});

/** Start downloading all Superclub WebPs in parallel (idempotent). Assets are tiny. */
export const preloadSuperclub2TileImages = () => {
  if (typeof window === 'undefined') {
    return Promise.resolve();
  }

  if (!preloadPromise) {
    const unique = [...new Set(SUPERCLUB2_ALL_IMAGE_URLS.filter(Boolean))];
    preloadPromise = Promise.all(unique.map((src) => warmImage(src)));
  }

  return preloadPromise;
};

/** Alias for callers that want the full-section name. */
export const preloadSuperclubSectionImages = preloadSuperclub2TileImages;
