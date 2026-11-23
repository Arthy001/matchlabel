/**
 * MatchLabel Image Processing & Monochrome Dithering Engine
 * Converts raster images (PNG, JPEG, SVG, WebP) into 1-bit monochrome bitmaps
 * and native ZPL-II ^GFA (Graphic Field Ascii Hex) commands.
 */

export interface ImageProcessingOptions {
  widthDots: number;
  heightDots: number;
  threshold?: number; // 0 to 255, default 128
  ditherMode?: 'floyd-steinberg' | 'threshold';
  invert?: boolean;
}

export interface ImageProcessingResult {
  zplGfa: string; // Ready-to-embed ZPL command string e.g. ^GFA,100,100,10,...
  previewDataUrl: string; // 1-bit monochrome data URL for canvas rendering
  pixelWidth: number;
  pixelHeight: number;
  bytesPerRow: number;
  totalBytes: number;
}

export class ImageProcessor {
  /**
   * Loads an image from File or Base64/Blob URL into an HTMLImageElement
   */
  public static loadImage(source: File | string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = (e) => reject(new Error('Failed to load image: ' + String(e)));

      if (typeof source === 'string') {
        img.src = source;
      } else {
        const reader = new FileReader();
        reader.onload = (e) => {
          img.src = e.target?.result as string;
        };
        reader.onerror = (err) => reject(err);
        reader.readAsDataURL(source);
      }
    });
  }

  /**
   * Converts a loaded image into a 1-bit monochrome bitmap and ZPL ^GFA command
   */
  public static processImage(
    img: HTMLImageElement,
    options: ImageProcessingOptions
  ): ImageProcessingResult {
    const width = Math.max(8, Math.round(options.widthDots));
    const height = Math.max(8, Math.round(options.heightDots));
    const threshold = options.threshold ?? 128;
    const isDither = (options.ditherMode ?? 'floyd-steinberg') === 'floyd-steinberg';
    const invert = options.invert ?? false;

    // 1. Render scaled image onto an offscreen canvas
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      throw new Error('Canvas 2D context not available');
    }

    // Fill white background (thermal paper is white)
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;

    // 2. Grayscale 2D buffer
    const grayBuffer: number[][] = Array.from({ length: height }, () => new Array(width).fill(0));

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const a = data[idx + 3] / 255;

        // Composite over white if alpha < 1
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) * a + 255 * (1 - a);
        grayBuffer[y][x] = lum;
      }
    }

    // 3. Binary 2D map: 1 = black (burn dot), 0 = white (no burn)
    const binaryMap: number[][] = Array.from({ length: height }, () => new Array(width).fill(0));

    if (isDither) {
      // Floyd-Steinberg Error Diffusion
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const oldVal = grayBuffer[y][x];
          const newVal = oldVal < threshold ? 0 : 255;
          const error = oldVal - newVal;

          // Thermal printhead: 1 = black, 0 = white
          const isBlack = newVal === 0;
          binaryMap[y][x] = invert ? (isBlack ? 0 : 1) : (isBlack ? 1 : 0);

          // Distribute quantization error to neighboring pixels
          if (x + 1 < width) {
            grayBuffer[y][x + 1] += error * (7 / 16);
          }
          if (x - 1 >= 0 && y + 1 < height) {
            grayBuffer[y + 1][x - 1] += error * (3 / 16);
          }
          if (y + 1 < height) {
            grayBuffer[y + 1][x] += error * (5 / 16);
          }
          if (x + 1 < width && y + 1 < height) {
            grayBuffer[y + 1][x + 1] += error * (1 / 16);
          }
        }
      }
    } else {
      // Simple Thresholding
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const isBlack = grayBuffer[y][x] < threshold;
          binaryMap[y][x] = invert ? (isBlack ? 0 : 1) : (isBlack ? 1 : 0);
        }
      }
    }

    // 4. Update preview canvas with 1-bit monochrome pixels
    const previewImgData = ctx.createImageData(width, height);
    const pData = previewImgData.data;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        const color = binaryMap[y][x] === 1 ? 0 : 255; // 0 = black, 255 = white
        pData[idx] = color;
        pData[idx + 1] = color;
        pData[idx + 2] = color;
        pData[idx + 3] = 255;
      }
    }
    ctx.putImageData(previewImgData, 0, 0);
    const previewDataUrl = canvas.toDataURL('image/png');

    // 5. Pack binary bits into ZPL ^GFA ASCII Hex string
    const bytesPerRow = Math.ceil(width / 8);
    const totalBytes = bytesPerRow * height;
    let hexString = '';

    for (let y = 0; y < height; y++) {
      for (let byteIdx = 0; byteIdx < bytesPerRow; byteIdx++) {
        let byteVal = 0;
        for (let bit = 0; bit < 8; bit++) {
          const px = byteIdx * 8 + bit;
          if (px < width && binaryMap[y][px] === 1) {
            byteVal |= (1 << (7 - bit));
          }
        }
        hexString += byteVal.toString(16).padStart(2, '0').toUpperCase();
      }
    }

    // 6. Generate ^GFA command
    const zplGfa = `^GFA,${totalBytes},${totalBytes},${bytesPerRow},${hexString}`;

    return {
      zplGfa,
      previewDataUrl,
      pixelWidth: width,
      pixelHeight: height,
      bytesPerRow,
      totalBytes,
    };
  }
}
