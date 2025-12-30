const gifCache = new Map();

/**
 * Fetches a GIF and calculates its duration by summing frame delays.
 * Caches the result (including BlobURL) to prevent redundant fetches.
 * @param {string} url - The URL of the GIF.
 * @returns {Promise<Object>} - { duration: number, blobUrl: string }
 */
export const getGifDuration = async (url) => {
    // 1. Check Cache
    if (gifCache.has(url)) {
      return gifCache.get(url);
    }

    try {
      const response = await fetch(url);
      const buffer = await response.arrayBuffer();
      const view = new Uint8Array(buffer);
      
      let p = 0;
      let duration = 0;
  
      // basic GIF header validation: GIF87a or GIF89a
      if (view[0] !== 0x47 || view[1] !== 0x49 || view[2] !== 0x46) {
        return { duration: 3000, blobUrl: url };
      }
      
      // Skip Header (6) + Logical Screen Descriptor (7)
      p += 13;
  
      // GCT Logic
      const packed = view[10];
      const gctFlag = packed & 0x80;
      const gctSize = packed & 0x07;
      
      if (gctFlag) {
        const count = 3 * Math.pow(2, gctSize + 1);
        p += count;
      }
  
      // Loop through blocks
      while (p < view.length) {
        const blockType = view[p];
        
        if (blockType === 0x21) { // Extension
          const extLabel = view[p + 1];
          
          if (extLabel === 0xF9) { // Graphic Control Extension
             // Delay is in hundredths of a second (10ms)
             let delay = view[p + 4] | (view[p + 5] << 8);
             
             // Browser behavior fix: 
             // If delay is 0 or 1 (<= 10ms), browsers typically default to 100ms (10)
             // because excessively fast GIFs caused performance issues in the 90s.
             if (delay < 2) {
                 delay = 10;
             }
             
             duration += delay * 10;
             
             p += 2; // Skip 21 F9
             const blockSize = view[p];
             p += blockSize + 1 + 1; 
          } else {
             p += 2;
             let blockSize = view[p];
             while (blockSize !== 0) {
               p += blockSize + 1;
               blockSize = view[p];
             }
             p++; 
          }
        } else if (blockType === 0x2C) { // Image Descriptor
          p += 10; 
          const activePacked = view[p - 1]; 
          const lctFlag = activePacked & 0x80;
          const lctSize = activePacked & 0x07;
          
          if (lctFlag) {
             p += 3 * Math.pow(2, lctSize + 1);
          }
          
          p++;
          let blockSize = view[p];
          while (blockSize !== 0) {
            p += blockSize + 1;
            blockSize = view[p];
          }
          p++; 
        } else if (blockType === 0x3B) { // Trailer
           break;
        } else {
           break;
        }
      }
      
      const blob = new Blob([buffer], { type: 'image/gif' });
      const blobUrl = URL.createObjectURL(blob);
      const result = { duration: duration || 3000, blobUrl };
      
      // 2. Set Cache
      gifCache.set(url, result);
      
      return result; 
    } catch (e) {
      console.error("Error determining GIF duration", e);
      return { duration: 3000, blobUrl: url }; 
    }
  };
  
