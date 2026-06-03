import { useState, useRef, useCallback } from 'react';
import { exportVideoMediaRecorder, downloadBlob } from '../utils/exportEngine.js';

export function useExport() {
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(null);
  const [lastExport, setLastExport] = useState(null);
  const abortRef = useRef(null);
  const resultRef = useRef(null);

  const startExport = useCallback(async (svgCode, settings) => {
    if (isExporting) return;

    const controller = new AbortController();
    abortRef.current = controller;
    setIsExporting(true);
    setProgress({ phase: 'init', percent: 0, message: 'Initializing...' });
    setLastExport(null);

    try {
      const result = await exportVideoMediaRecorder(
        svgCode,
        settings,
        (p) => setProgress(p),
        controller.signal
      );

      const sizeMB = (result.blob.size / 1e6).toFixed(2);
      const { resolution, fps, duration } = settings;
      const filename = `animation_${resolution}_${fps}fps_${duration}s.${result.ext}`;

      resultRef.current = { blob: result.blob, filename };

      // Auto-download
      downloadBlob(result.blob, filename);

      setLastExport({
        success: true,
        filename,
        size: `${sizeMB} MB`,
        format: result.ext.toUpperCase(),
      });

      setProgress({ phase: 'done', percent: 100, message: 'Export complete!' });

    } catch (err) {
      if (err.message === 'Export cancelled') {
        setLastExport(null);
      } else {
        console.error('Export error:', err);
        setLastExport({
          success: false,
          error: err.message || 'Unknown error occurred',
        });
      }
    } finally {
      setIsExporting(false);
    }
  }, [isExporting]);

  const cancelExport = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const downloadAgain = useCallback(() => {
    if (resultRef.current) {
      downloadBlob(resultRef.current.blob, resultRef.current.filename);
    }
  }, []);

  return {
    isExporting,
    progress,
    lastExport,
    startExport,
    cancelExport,
    downloadAgain,
  };
}
