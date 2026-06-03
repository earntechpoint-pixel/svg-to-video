/**
 * Renders SVG frames to canvas for video export
 */

export function parseSvgDimensions(svgString) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgString, 'image/svg+xml');
  const svg = doc.documentElement;

  const width = parseInt(svg.getAttribute('width')) || 800;
  const height = parseInt(svg.getAttribute('height')) || 600;
  const viewBox = svg.getAttribute('viewBox');

  let vbWidth = width, vbHeight = height;
  if (viewBox) {
    const parts = viewBox.split(/\s+|,/);
    if (parts.length === 4) {
      vbWidth = parseFloat(parts[2]);
      vbHeight = parseFloat(parts[3]);
    }
  }

  return { width: vbWidth, height: vbHeight };
}

export function getSvgWithTime(svgString, timeMs) {
  // Inject a style to override animation timing
  // We use a CSS trick to freeze animations at a specific time
  const style = `<style>
    * {
      animation-delay: -${timeMs}ms !important;
      animation-play-state: paused !important;
    }
  </style>`;

  // Insert before closing defs or after opening svg tag
  if (svgString.includes('</defs>')) {
    return svgString.replace('</defs>', style + '</defs>');
  } else if (svgString.includes('<defs>')) {
    return svgString.replace('<defs>', '<defs>' + style);
  } else {
    return svgString.replace(/<svg([^>]*)>/, `<svg$1>${style}`);
  }
}

export async function renderSvgToCanvas(svgString, canvas, targetWidth, targetHeight) {
  const { width: svgW, height: svgH } = parseSvgDimensions(svgString);

  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, targetWidth, targetHeight);

  // Scale SVG to target resolution
  const scaledSvg = svgString.replace(
    /<svg([^>]*?)>/,
    (match, attrs) => {
      // Remove existing width/height/viewBox
      let newAttrs = attrs
        .replace(/\s*width="[^"]*"/g, '')
        .replace(/\s*height="[^"]*"/g, '');

      // Add viewBox if not present
      if (!newAttrs.includes('viewBox')) {
        newAttrs += ` viewBox="0 0 ${svgW} ${svgH}"`;
      }

      newAttrs += ` width="${targetWidth}" height="${targetHeight}"`;
      return `<svg${newAttrs}>`;
    }
  );

  const blob = new Blob([scaledSvg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
      URL.revokeObjectURL(url);
      resolve();
    };
    img.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to render SVG frame'));
    };
    img.src = url;
  });
}

export async function captureFrameAsBlob(svgString, targetWidth, targetHeight, timeMs) {
  const timedSvg = getSvgWithTime(svgString, timeMs);
  const canvas = document.createElement('canvas');
  await renderSvgToCanvas(timedSvg, canvas, targetWidth, targetHeight);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Canvas toBlob failed'));
    }, 'image/png');
  });
}

export async function captureFrameAsImageData(svgString, targetWidth, targetHeight, timeMs) {
  const timedSvg = getSvgWithTime(svgString, timeMs);
  const canvas = document.createElement('canvas');
  await renderSvgToCanvas(timedSvg, canvas, targetWidth, targetHeight);

  const ctx = canvas.getContext('2d');
  return ctx.getImageData(0, 0, targetWidth, targetHeight);
}
