const gifCache = new Map();

/**
 * Internal helper to store cache entries with status and promise to avoid duplicate fetches.
 * Cache value shape: { status: 'loading'|'loaded'|'error', promise?: Promise, duration?: number, blobUrl?: string }
 */

/**
 * Fetches a GIF and calculates its duration by summing frame delays.
 * Caches the result (including BlobURL) to prevent redundant fetches.
 * @param {string} url - The URL of the GIF.
 * @returns {Promise<Object>} - { duration: number, blobUrl: string }
 */
export const getGifDuration = async (url) => {
  // Return cached loaded result
  const existing = gifCache.get(url);
  if (existing) {
    if (existing.status === 'loaded') return { duration: existing.duration, blobUrl: existing.blobUrl };
    if (existing.status === 'loading' && existing.promise) return existing.promise;
    if (existing.status === 'error') return { duration: 3000, blobUrl: url };
  }

  // Start fetch and store promise early to dedupe
  const p = (async () => {
    try {
      const response = await fetch(url);
      const buffer = await response.arrayBuffer();
      const view = new Uint8Array(buffer);
      
      let pIdx = 0;
      let duration = 0;

      if (view[0] !== 0x47 || view[1] !== 0x49 || view[2] !== 0x46) {
        // Not a GIF
        return { duration: 3000, blobUrl: url };
      }

      pIdx += 13;
      const packed = view[10];
      const gctFlag = packed & 0x80;
      const gctSize = packed & 0x07;
      if (gctFlag) {
        const count = 3 * Math.pow(2, gctSize + 1);
        pIdx += count;
      }

      while (pIdx < view.length) {
        const blockType = view[pIdx];
        if (blockType === 0x21) {
          const extLabel = view[pIdx + 1];
          if (extLabel === 0xF9) {
            let delay = view[pIdx + 4] | (view[pIdx + 5] << 8);
            if (delay < 2) delay = 10;
            duration += delay * 10;
            pIdx += 2;
            const blockSize = view[pIdx];
            pIdx += blockSize + 1 + 1;
          } else {
            pIdx += 2;
            let blockSize = view[pIdx];
            while (blockSize !== 0) {
              pIdx += blockSize + 1;
              blockSize = view[pIdx];
            }
            pIdx++;
          }
        } else if (blockType === 0x2C) {
          pIdx += 10;
          const activePacked = view[pIdx - 1];
          const lctFlag = activePacked & 0x80;
          const lctSize = activePacked & 0x07;
          if (lctFlag) pIdx += 3 * Math.pow(2, lctSize + 1);
          pIdx++;
          let blockSize = view[pIdx];
          while (blockSize !== 0) {
            pIdx += blockSize + 1;
            blockSize = view[pIdx];
          }
          pIdx++;
        } else if (blockType === 0x3B) {
          break;
        } else {
          break;
        }
      }

      const blob = new Blob([buffer], { type: 'image/gif' });
      const blobUrl = URL.createObjectURL(blob);
      const result = { duration: duration || 3000, blobUrl };

      gifCache.set(url, { status: 'loaded', duration: result.duration, blobUrl });
      return result;
    } catch (e) {
      console.error('Error determining GIF duration', e);
      gifCache.set(url, { status: 'error' });
      return { duration: 3000, blobUrl: url };
    }
  })();

  gifCache.set(url, { status: 'loading', promise: p });
  return p;
};

/**
 * Preload an array of GIF URLs in the background. Returns a Promise that resolves when all
 * preload attempts have settled. Already-cached URLs are skipped.
 * @param {string[]} urls
 * @returns {Promise<void>}
 */
export const preloadGifs = async (urls = [], onProgress) => {
  const total = urls.length;
  if (total === 0) return;

  let completed = 0;
  const report = (url, status) => {
    completed += 1;
    console.info(`[GIF Preload] ${completed}/${total} ${status}: ${url}`);
    try {
      if (typeof onProgress === 'function') onProgress({ url, status, completed, total });
    } catch (e) {
      // ignore callback errors
    }
  };

  const promises = urls.map((url) => {
    const entry = gifCache.get(url);
    if (entry && entry.status === 'loaded') {
      // already loaded
      report(url, 'cached');
      return Promise.resolve();
    }

    return getGifDuration(url)
      .then(() => report(url, 'loaded'))
      .catch((err) => {
        console.warn('preloadGifs: failed to preload', url, err);
        report(url, 'error');
      });
  });

  await Promise.allSettled(promises);
  console.info(`[GIF Preload] complete: ${completed}/${total}`);
};

/**
 * Returns true if a URL has already been loaded (blob available).
 */
export const isGifLoaded = (url) => {
  const entry = gifCache.get(url);
  return !!(entry && entry.status === 'loaded' && entry.blobUrl);
};

/**
 * Return the cached blob URL for a loaded GIF, or null.
 */
export const getLoadedBlobUrl = (url) => {
  const entry = gifCache.get(url);
  return entry && entry.status === 'loaded' ? entry.blobUrl : null;
};

/**
 * Pick a random already-loaded GIF from `urls`. Returns an object { url, blobUrl } or null.
 */
export const pickRandomLoadedGif = (urls = []) => {
  const loaded = [];
  for (const u of urls) {
    const blobUrl = getLoadedBlobUrl(u);
    if (blobUrl) loaded.push({ url: u, blobUrl });
  }
  if (loaded.length === 0) return null;
  return loaded[Math.floor(Math.random() * loaded.length)];
};
  
