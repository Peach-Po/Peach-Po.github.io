#!/usr/bin/env node
/**
 * Wave 11 offline visual-lossless WebP + seamless vertical tiling optimizer (dev-only sharp).
 *
 * Rules (Arch v7):
 * - Portrait (`cookie-portrait-flash`): keep original 812x830, WebP q=90, effort=6, smartSubsample=true
 * - Root covers (`cover-*`, `flagship-*`): maxWidth=1920, WebP q=86, effort=6, smartSubsample=true
 * - Gallery sheets (`ai-practice-zai`, `baichuan-design-language`, `brand-baixiaoying`, `baichuan-redesign`, `portfolio`):
 *   maxWidth=1920, WebP q=84, effort=6, smartSubsample=true
 * - Any image with resized height > 2400px is sliced seamlessly into balanced vertical tiles (each <= 2400px)
 *   named `<stem>-tile-01.webp`, `<stem>-tile-02.webp`, ...
 * - With `--remove-originals`, deletes source `.png`/`.jpg`/`.jpeg` files after verifying all WebP outputs.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const ASSETS_DIR = path.join(ROOT_DIR, 'public', 'assets');
const MAX_WIDTH = 1920;
const TILE_MAX_HEIGHT = 2400;
const REMOVE_ORIGINALS = process.argv.includes('--remove-originals');

function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results.sort();
}

function getProfileForRelPath(relPath) {
  if (relPath === 'cookie-portrait-flash.png' || relPath === 'cookie-portrait-flash.webp') {
    return { maxWidth: null, quality: 90, effort: 6, smartSubsample: true };
  }
  if (!relPath.includes('/')) {
    return { maxWidth: MAX_WIDTH, quality: 86, effort: 6, smartSubsample: true };
  }
  return { maxWidth: MAX_WIDTH, quality: 81, effort: 6, smartSubsample: true };
}

function splitBalancedHeights(totalHeight, maxTileHeight) {
  const count = Math.ceil(totalHeight / maxTileHeight);
  const base = Math.floor(totalHeight / count);
  const remainder = totalHeight % count;
  const heights = [];
  for (let i = 0; i < count; i++) {
    heights.push(base + (i < remainder ? 1 : 0));
  }
  return heights;
}

async function processSourceImage(filePath) {
  const relPath = path.relative(ASSETS_DIR, filePath).split(path.sep).join('/');
  const dir = path.dirname(filePath);
  const ext = path.extname(filePath);
  const stem = path.basename(filePath, ext);
  const profile = getProfileForRelPath(relPath);
  const originalBytes = fs.statSync(filePath).size;

  const baseMeta = await sharp(filePath, { limitInputPixels: false }).metadata();
  const srcWidth = baseMeta.width;
  const srcHeight = baseMeta.height;
  if (!srcWidth || !srcHeight) {
    throw new Error(`Unable to read dimensions for ${relPath}`);
  }

  let pipeline = sharp(filePath, { limitInputPixels: false });
  let targetWidth = srcWidth;
  let targetHeight = srcHeight;

  if (profile.maxWidth && srcWidth > profile.maxWidth) {
    targetWidth = profile.maxWidth;
    targetHeight = Math.round((srcHeight * profile.maxWidth) / srcWidth);
    pipeline = pipeline.resize({
      width: targetWidth,
      height: targetHeight,
      fit: 'fill',
      kernel: sharp.kernel.lanczos3,
    });
  }

  const webpOptions = {
    quality: profile.quality,
    effort: profile.effort,
    smartSubsample: profile.smartSubsample,
  };

  if (targetHeight <= TILE_MAX_HEIGHT) {
    const outPath = path.join(dir, `${stem}.webp`);
    await pipeline.webp(webpOptions).toFile(outPath);
    const outMeta = await sharp(outPath).metadata();
    const outBytes = fs.statSync(outPath).size;
    if (!outBytes || !outMeta.width || !outMeta.height) {
      throw new Error(`Verification failed for ${outPath}`);
    }
    if (REMOVE_ORIGINALS) {
      fs.unlinkSync(filePath);
    }
    return {
      relPath,
      originalBytes,
      srcWidth,
      srcHeight,
      width: outMeta.width,
      height: outMeta.height,
      outBytes,
      webPath: `/assets/${path.relative(ASSETS_DIR, outPath).split(path.sep).join('/')}`,
      tiles: null,
    };
  }

  // Materialize resized lossless buffer once so vertical tiles extract cleanly without re-resampling
  const rawBuffer = await pipeline.png({ compressionLevel: 0 }).toBuffer();
  const resizedMeta = await sharp(rawBuffer, { limitInputPixels: false }).metadata();
  const finalW = resizedMeta.width;
  const finalH = resizedMeta.height;
  const tileHeights = splitBalancedHeights(finalH, TILE_MAX_HEIGHT);

  const tiles = [];
  let top = 0;
  let totalOutBytes = 0;

  for (let i = 0; i < tileHeights.length; i++) {
    const h = tileHeights[i];
    const tileName = `${stem}-tile-${String(i + 1).padStart(2, '0')}.webp`;
    const tilePath = path.join(dir, tileName);
    await sharp(rawBuffer, { limitInputPixels: false })
      .extract({ left: 0, top, width: finalW, height: h })
      .webp(webpOptions)
      .toFile(tilePath);

    const tileMeta = await sharp(tilePath).metadata();
    const tileBytes = fs.statSync(tilePath).size;
    if (!tileBytes || tileMeta.width !== finalW || tileMeta.height !== h) {
      throw new Error(`Tile verification failed for ${tilePath}`);
    }
    totalOutBytes += tileBytes;
    tiles.push({
      src: `/assets/${path.relative(ASSETS_DIR, tilePath).split(path.sep).join('/')}`,
      width: tileMeta.width,
      height: tileMeta.height,
      bytes: tileBytes,
    });
    top += h;
  }

  if (REMOVE_ORIGINALS) {
    fs.unlinkSync(filePath);
  }

  return {
    relPath,
    originalBytes,
    srcWidth,
    srcHeight,
    width: finalW,
    height: finalH,
    outBytes: totalOutBytes,
    webPath: tiles[0].src,
    tiles,
  };
}

async function auditExistingWebp() {
  const allFiles = walkFiles(ASSETS_DIR);
  const webpFiles = allFiles.filter((f) => f.toLowerCase().endsWith('.webp'));
  let totalBytes = 0;
  let maxW = 0;
  let maxH = 0;
  for (const file of webpFiles) {
    const bytes = fs.statSync(file).size;
    const meta = await sharp(file).metadata();
    totalBytes += bytes;
    if (meta.width > maxW) maxW = meta.width;
    if (meta.height > maxH) maxH = meta.height;
    if (meta.width > MAX_WIDTH || meta.height > TILE_MAX_HEIGHT) {
      throw new Error(
        `Budget exceeded on ${path.relative(ASSETS_DIR, file)}: ${meta.width}x${meta.height}`,
      );
    }
  }
  return { count: webpFiles.length, totalBytes, maxW, maxH };
}

async function main() {
  const allFiles = walkFiles(ASSETS_DIR);
  const sources = allFiles.filter((f) => /\.(png|jpe?g)$/i.test(f));

  if (sources.length === 0) {
    const audit = await auditExistingWebp();
    console.log(JSON.stringify({ mode: 'idempotent-audit', ...audit }, null, 2));
    return;
  }

  const results = [];
  let totalBefore = 0;
  let totalAfter = 0;

  for (const src of sources) {
    const item = await processSourceImage(src);
    totalBefore += item.originalBytes;
    totalAfter += item.outBytes;
    results.push(item);
  }

  const audit = await auditExistingWebp();
  console.log(
    JSON.stringify(
      {
        mode: REMOVE_ORIGINALS ? 'converted-and-cleaned' : 'converted-keep-originals',
        processedCount: results.length,
        totalBeforeBytes: totalBefore,
        totalAfterBytes: totalAfter,
        reductionPct: Number((((totalBefore - totalAfter) / totalBefore) * 100).toFixed(2)),
        audit,
        results,
      },
      null,
      2,
    ),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
