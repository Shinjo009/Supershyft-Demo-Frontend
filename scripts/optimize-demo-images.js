/**
 * One-shot asset optimizer for the demo frontend.
 * Converts multi-MB SVG/PNG photos to high-quality WebP at display-appropriate sizes.
 * Does not change layout CSS — callers only swap import paths.
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.join(__dirname, '..', 'src', 'images');

const JOBS = [
  // Superclub2 photo tiles (display ~100–220px; 3x ≈ 660 — cap at 720)
  { rel: 'Superclub2/Running.svg', max: 720 },
  { rel: 'Superclub2/Yoga2.svg', max: 720 },
  { rel: 'Superclub2/Pilates.svg', max: 720 },
  { rel: 'Superclub2/Gym.svg', max: 720 },
  { rel: 'Superclub2/Football.svg', max: 720 },
  { rel: 'Superclub2/Badminton.svg', max: 720 },
  { rel: 'Superclub2/Cricket.svg', max: 720 },
  { rel: 'Superclub2/Yoga.svg', max: 720 },
  { rel: 'Superclub2/Paddle.svg', max: 720 },
  { rel: 'Superclub2/Pickle Ball.svg', max: 720 },
  { rel: 'Superclub2/Paddle 2.svg', max: 720 },
  { rel: 'Superclub2/Cycling.svg', max: 720 },
  { rel: 'Superclub2/Badminton2.svg', max: 720 },
  { rel: 'Superclub2/Cricket (1).svg', max: 720 },
  { rel: 'Superclub2/Meditation.svg', max: 720 },

  // Package card photos still on PNG
  { rel: 'PackagesPage/oncocare-male-card-bg.png', max: 900 },
  { rel: 'PackagesPage/bio-allergy-plus-card-bg.png', max: 900 },
  { rel: 'PackagesPage/executive-female-card-bg.png', max: 900 },
  { rel: 'PackagesPage/fatigue-card-bg.png', max: 900 },
  { rel: 'PackagesPage/supershyft-core-plus-card-bg.png', max: 900 },
  { rel: 'PackagesPage/supershyft-core-card-bg.png', max: 900 },
  { rel: 'PackagesPage/hair-health-female-card-bg.png', max: 900 },
  { rel: 'PackagesPage/executive-male-card-bg.png', max: 900 },
  { rel: 'PackagesPage/oncocare-female-card-bg.png', max: 900 },
  { rel: 'PackagesPage/peak-performance-female-card-bg.png', max: 900 },
  { rel: 'PackagesPage/peak-performance-male-card-bg.png', max: 900 },
  { rel: 'PackagesPage/gen-z-female-card-bg.png', max: 900 },
  { rel: 'PackagesPage/gen-z-male-card-bg.png', max: 900 },
  { rel: 'PackagesPage/c-suite-card-bg.png', max: 900 },
  { rel: 'PackagesPage/c-suite-female-card-bg.png', max: 900 },
  { rel: 'PackagesPage/elite-performance-male-card-bg.png', max: 900 },
  { rel: 'PackagesPage/elite-performance-female-card-bg.png', max: 900 },
  { rel: 'PackagesPage/elite-performance-card-bg.png', max: 900 },
  { rel: 'PackagesPage/menstrual-health-card-bg.png', max: 900 },
  { rel: 'PackagesPage/hair-health-male-card-bg.png', max: 900 },
  { rel: 'PackagesPage/sleep-card-bg.png', max: 900 },
];

const outPathFor = (rel) => {
  const parsed = path.parse(rel);
  return path.join(ROOT, parsed.dir, `${parsed.name}.webp`);
};

async function convertOne(job) {
  const input = path.join(ROOT, job.rel);
  if (!fs.existsSync(input)) {
    console.warn('skip missing', job.rel);
    return null;
  }

  const output = outPathFor(job.rel);
  const before = fs.statSync(input).size;

  const pipeline = sharp(input, {
    density: 180,
    limitInputPixels: false,
  }).rotate();

  const meta = await pipeline.metadata();
  const longest = Math.max(meta.width || 0, meta.height || 0);
  const resized = longest > job.max
    ? pipeline.resize({
      width: meta.width >= meta.height ? job.max : undefined,
      height: meta.height > meta.width ? job.max : undefined,
      fit: 'inside',
      withoutEnlargement: true,
    })
    : pipeline;

  await resized
    .webp({ quality: 78, alphaQuality: 85, effort: 6, smartSubsample: true })
    .toFile(output);

  const after = fs.statSync(output).size;
  console.log(
    `${job.rel}\n  ${(before / 1024).toFixed(0)} KB → ${(after / 1024).toFixed(0)} KB  (${Math.round((1 - after / before) * 100)}% smaller)`,
  );
  return { input, output, before, after };
}

(async () => {
  let beforeTotal = 0;
  let afterTotal = 0;
  for (const job of JOBS) {
    const result = await convertOne(job);
    if (!result) continue;
    beforeTotal += result.before;
    afterTotal += result.after;
  }
  console.log(
    `\nTOTAL  ${(beforeTotal / 1024 / 1024).toFixed(2)} MB → ${(afterTotal / 1024 / 1024).toFixed(2)} MB`,
  );
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
