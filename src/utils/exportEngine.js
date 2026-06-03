/**
 * FFmpeg.wasm-based video export engine
 * Uses MediaRecorder API as primary method, ffmpeg.wasm as fallback
 */

import { captureFrameAsImageData } from './svgRenderer.js';

export const RESOLUTIONS = {
  '1080p': { width: 1920, height: 1080, label: '1080p HD' },
  '2K':    { width: 2560, height: 1440, label: '2K QHD' },
  '4K':    { width: 3840, height: 2160, label: '4K UHD' },
};

export const FPS_OPTIONS = [24, 30, 60];
export const DURATION_OPTIONS = [3, 5, 10, 15, 30, 60];

/**
 * Export SVG animation using Canvas + MediaRecorder (WebM/MP4)
 * Falls back gracefully when ffmpeg.wasm unavailable
 */
export async function exportVideoMediaRecorder(svgString, options, onProgress, signal) {
  const { width, height } = RESOLUTIONS[options.resolution];
  const { fps, duration } = options;

  const totalFrames = Math.ceil(fps * duration);
  const frameInterval = 1000 / fps;

  // Create offscreen canvas for rendering
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Determine best supported codec
  const mimeTypes = [
    'video/mp4;codecs=avc1',
    'video/webm;codecs=h264',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];

  let mimeType = mimeTypes.find(t => MediaRecorder.isTypeSupported(t)) || 'video/webm';
  const isWebM = mimeType.includes('webm');

  const stream = canvas.captureStream(fps);
  const chunks = [];

  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: getBitrate(options.resolution),
  });

  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  const recordingDone = new Promise((resolve, reject) => {
    recorder.onstop = resolve;
    recorder.onerror = (e) => reject(new Error('MediaRecorder error: ' + e.error));
  });

  recorder.start(100); // collect data every 100ms

  // Render frames
  for (let frame = 0; frame < totalFrames; frame++) {
    if (signal?.aborted) {
      recorder.stop();
      throw new Error('Export cancelled');
    }

    const timeMs = (frame / fps) * 1000;
    const imageData = await captureFrameAsImageData(svgString, width, height, timeMs);
    ctx.putImageData(imageData, 0, 0);

    onProgress({
      phase: 'rendering',
      frame,
      totalFrames,
      percent: Math.round((frame / totalFrames) * 85),
      message: `Rendering frame ${frame + 1} / ${totalFrames}`,
    });

    // Maintain frame timing
    await sleep(frameInterval);
  }

  recorder.stop();
  await recordingDone;

  onProgress({ phase: 'encoding', percent: 95, message: 'Finalizing video...' });

  const blob = new Blob(chunks, { type: mimeType });
  const ext = isWebM ? 'webm' : 'mp4';

  return { blob, mimeType, ext, isWebM };
}

/**
 * Export using FFmpeg.wasm for true MP4 output
 */
export async function exportVideoFFmpeg(svgString, options, onProgress, signal) {
  onProgress({ phase: 'loading', percent: 2, message: 'Loading FFmpeg.wasm...' });

  let FFmpeg, fetchFile;
  try {
    const ffmpegModule = await import('@ffmpeg/ffmpeg');
    const utilModule = await import('@ffmpeg/util');
    FFmpeg = ffmpegModule.FFmpeg;
    fetchFile = utilModule.fetchFile;
  } catch (e) {
    throw new Error('FFmpeg.wasm not available: ' + e.message);
  }

  const ffmpeg = new FFmpeg();
  ffmpeg.on('log', ({ message }) => console.log('[ffmpeg]', message));
  ffmpeg.on('progress', ({ progress }) => {
    onProgress({
      phase: 'encoding',
      percent: 85 + Math.round(progress * 14),
      message: `Encoding video... ${Math.round(progress * 100)}%`,
    });
  });

  await ffmpeg.load({
    coreURL: 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm/ffmpeg-core.js',
  });

  const { width, height } = RESOLUTIONS[options.resolution];
  const { fps, duration } = options;
  const totalFrames = Math.ceil(fps * duration);

  // Write frames
  for (let i = 0; i < totalFrames; i++) {
    if (signal?.aborted) throw new Error('Export cancelled');

    const timeMs = (i / fps) * 1000;
    const imageData = await captureFrameAsImageData(svgString, width, height, timeMs);

    // Convert ImageData to PNG
    const tmpCanvas = document.createElement('canvas');
    tmpCanvas.width = width;
    tmpCanvas.height = height;
    tmpCanvas.getContext('2d').putImageData(imageData, 0, 0);
    const pngBlob = await new Promise(r => tmpCanvas.toBlob(r, 'image/png'));
    const arrBuf = await pngBlob.arrayBuffer();

    const frameName = `frame${String(i).padStart(6, '0')}.png`;
    await ffmpeg.writeFile(frameName, new Uint8Array(arrBuf));

    onProgress({
      phase: 'rendering',
      frame: i,
      totalFrames,
      percent: Math.round((i / totalFrames) * 80),
      message: `Rendering frame ${i + 1} / ${totalFrames}`,
    });
  }

  onProgress({ phase: 'encoding', percent: 82, message: 'Encoding MP4...' });

  await ffmpeg.exec([
    '-r', String(fps),
    '-i', 'frame%06d.png',
    '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p',
    '-crf', '18',
    '-preset', 'fast',
    '-movflags', '+faststart',
    'output.mp4',
  ]);

  const data = await ffmpeg.readFile('output.mp4');
  const blob = new Blob([data.buffer], { type: 'video/mp4' });

  return { blob, mimeType: 'video/mp4', ext: 'mp4', isWebM: false };
}

function getBitrate(resolution) {
  const bitrates = {
    '1080p': 8_000_000,
    '2K': 16_000_000,
    '4K': 40_000_000,
  };
  return bitrates[resolution] || 8_000_000;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
