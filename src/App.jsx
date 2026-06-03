import React, { useState, useCallback, useMemo } from 'react';
import Toolbar from './components/Toolbar.jsx';
import EditorPanel from './components/EditorPanel.jsx';
import PreviewPanel from './components/PreviewPanel.jsx';
import ExportPanel from './components/ExportPanel.jsx';
import { DEFAULT_SVG } from './utils/defaultSvg.js';
import { useResize } from './hooks/useResize.js';
import { useExport } from './hooks/useExport.js';

function parseSvgError(svgCode) {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgCode, 'image/svg+xml');
    const err = doc.querySelector('parsererror');
    if (err) {
      const msg = err.textContent?.trim().split('\n')[0] || 'Invalid SVG';
      return msg.substring(0, 120);
    }
    return null;
  } catch {
    return 'SVG parse failed';
  }
}

export default function App() {
  const [svgCode, setSvgCode] = useState(DEFAULT_SVG);
  const [previewPlaying, setPreviewPlaying] = useState(true);
  const [settings, setSettings] = useState({
    resolution: '1080p',
    fps: 30,
    duration: 5,
  });

  const { splitPercent, containerRef, handleMouseDown } = useResize(52, 25, 75);
  const { isExporting, progress, lastExport, startExport, cancelExport, downloadAgain } = useExport();

  const parseError = useMemo(() => {
    if (!svgCode.trim()) return 'Empty SVG code';
    return parseSvgError(svgCode);
  }, [svgCode]);

  const handleSettingsChange = useCallback((patch) => {
    setSettings(prev => ({ ...prev, ...patch }));
  }, []);

  const handleExport = useCallback(() => {
    if (parseError) {
      alert('Fix SVG errors before exporting.');
      return;
    }
    startExport(svgCode, settings);
  }, [svgCode, settings, parseError, startExport]);

  const rightPanelWidth = 220;

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden"
      style={{ background: '#0a0a0f' }}>

      {/* Toolbar */}
      <Toolbar isExporting={isExporting} exportProgress={progress} />

      {/* Main workspace */}
      <div className="flex flex-1 overflow-hidden" ref={containerRef}>

        {/* Left: Monaco Editor */}
        <div className="flex flex-col overflow-hidden panel-glass"
          style={{
            width: `calc(${splitPercent}% - ${rightPanelWidth / 2}px)`,
            minWidth: 0,
            borderRight: '1px solid rgba(255,255,255,0.05)',
          }}>
          <EditorPanel
            value={svgCode}
            onChange={setSvgCode}
          />
        </div>

        {/* Resize handle */}
        <div
          className="resize-handle"
          onMouseDown={handleMouseDown}
          title="Drag to resize"
        />

        {/* Center: Preview */}
        <div className="flex flex-col overflow-hidden"
          style={{
            flex: 1,
            minWidth: 0,
            background: '#0a0a12',
          }}>
          <PreviewPanel
            svgCode={svgCode}
            resolution={settings.resolution}
            isPlaying={previewPlaying}
            parseError={parseError}
          />
        </div>

        {/* Right: Export Panel */}
        <div className="flex flex-col overflow-y-auto flex-shrink-0 panel-glass"
          style={{
            width: `${rightPanelWidth}px`,
            borderLeft: '1px solid rgba(255,255,255,0.05)',
          }}>

          {/* Export panel header */}
          <div className="flex items-center px-3 h-9 flex-shrink-0 border-b"
            style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full"
                style={{
                  background: isExporting ? '#ff6b35' : '#00ff88',
                  boxShadow: isExporting
                    ? '0 0 4px rgba(255,107,53,0.8)'
                    : '0 0 4px rgba(0,255,136,0.6)',
                }} />
              <span className="text-xs font-medium tracking-wider uppercase"
                style={{ color: 'rgba(255,255,255,0.3)', letterSpacing: '0.08em', fontSize: '10px' }}>
                {isExporting ? 'Exporting' : 'Controls'}
              </span>
            </div>
          </div>

          <ExportPanel
            settings={settings}
            onSettingsChange={handleSettingsChange}
            isExporting={isExporting}
            exportProgress={progress}
            onExport={handleExport}
            onCancel={cancelExport}
            lastExport={lastExport}
            onDownload={downloadAgain}
            previewPlaying={previewPlaying}
            onTogglePreview={() => setPreviewPlaying(p => !p)}
          />
        </div>
      </div>

      {/* Bottom status bar */}
      <div className="flex-shrink-0 flex items-center justify-between px-4 h-6"
        style={{
          background: '#080810',
          borderTop: '1px solid rgba(255,255,255,0.04)',
        }}>
        <div className="flex items-center gap-4">
          <span className="font-mono" style={{ fontSize: '10px', color: 'rgba(255,255,255,0.2)' }}>
            SVG Animation Studio
          </span>
          {parseError ? (
            <span className="font-mono" style={{ fontSize: '10px', color: '#ff2d78' }}>
              ⚠ SVG error
            </span>
          ) : (
            <span className="font-mono" style={{ fontSize: '10px', color: '#00ff88' }}>
              ✓ SVG valid
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono" style={{ fontSize: '10px', color: 'rgba(255,255,255,0.15)' }}>
            MediaRecorder API · Canvas 2D · No backend
          </span>
        </div>
      </div>
    </div>
  );
}
