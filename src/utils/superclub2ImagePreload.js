/**
 * Super Club grid tile backgrounds — warm the browser image cache before navigation.
 * Keeps URLs in one place so prefetch matches Superclub2Page imports.
 */
import imgPaddle2 from '../images/Superclub2/Paddle 2.webp';
import imgCycling from '../images/Superclub2/Cycling.webp';
import imgRunning from '../images/Superclub2/Running.webp';
import imgBadminton from '../images/Superclub2/Badminton2.webp';
import imgYoga from '../images/Superclub2/Yoga2.webp';
import imgPilates from '../images/Superclub2/Pilates.webp';
import imgGym from '../images/Superclub2/Gym.webp';
import imgFootball from '../images/Superclub2/Football.webp';
import imgCricket from '../images/Superclub2/Cricket (1).webp';
import imgMeditation from '../images/Superclub2/Meditation.webp';

export const SUPERCLUB2_TILE_IMAGE_URLS = Object.freeze([
  imgPaddle2,
  imgCycling,
  imgRunning,
  imgBadminton,
  imgYoga,
  imgPilates,
  imgGym,
  imgFootball,
  imgCricket,
  imgMeditation,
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

/** Start downloading tile images (idempotent). */
export const preloadSuperclub2TileImages = () => {
  if (typeof window === 'undefined') {
    return Promise.resolve();
  }

  if (!preloadPromise) {
    const priority = SUPERCLUB2_TILE_IMAGE_URLS.slice(0, 4);
    const rest = SUPERCLUB2_TILE_IMAGE_URLS.slice(4);
    preloadPromise = Promise.all(priority.map((src) => warmImage(src))).then(() => (
      Promise.all(rest.map((src) => warmImage(src)))
    ));
  }

  return preloadPromise;
};
