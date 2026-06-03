import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Eye, AlertTriangle, RefreshCw, Maximize2, Copy, Check } from 'lucide-react';
import { RESOLUTIONS } from '../utils/exportEngine.js';

function AspectRatioBox({ width, height, children }) {
  const ratio = (height / width) * 100;
  return (
    <div className="relative w-full" style={{ paddingBottom: `${ratio}%` }}>
      <div className="absolute inset-0">
        {children}
      </div>
    </div>
  );
}

export default function PreviewPanel({ svgCode, resolution, isPlaying, parseError }) {
  const iframeRef = useRef(null);
  const [key, setKey] = useState(0);
  const [copied, setCopied] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  const { width, height } = RESOLUTIONS[resolution] || RESOLUTIONS['1080p'];

  // Build safe SVG HTML for iframe
  const buildHtml = useCallback((svg, playing) => {
    const pauseStyle = playing ? '' : `
      <style>
        * { animation-play-state: paused !important; }
      </style>
    `;
    return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 100%; height: 100%; background: transparent; overflow: hidden; }
  body { display: flex; align-items: center; justify-content: center; }
  svg { width: 100% !important; height: 100% !important; display: block; }
</style>
${pauseStyle}
</head>
<body>${svg}</body>
</html>`;
  }, []);

  // Update iframe content when SVG or play state changes
  useEffect(() => {
    if (!iframeRef.current || parseError) return;
    const doc = iframeRef.current.contentDocument;
    if (!doc) return;
    try {
      doc.open();
      doc.write(buildHtml(svgCode, isPlaying));
      doc.close();
    } catch (e) {
      // Iframe may not be ready yet
    }
  }, [svgCode, isPlaying, parseError, buildHtml, key]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(svgCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleRefresh = () => setKey(k => k + 1);

  return (
    <div className="flex flex-col h-full">
      {/* Preview header */}
      <div className="flex items-center justify-between px-3 h-9 flex-shrink-0 border-b"
        style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
        <div className="flex items-center gap-2">
          <Eye size={12} style={{ color: '#00d4ff' }} />
          <span className="label-text">Live Preview</span>
          <div className="flex items-center gap-1 px-1.5 py-0.5 rounded"
            style={{
              background: 'rgba(0,212,255,0.06)',
              border: '1px solid rgba(0,212,255,0.12)',
            }}>
            <div className="w-1.5 h-1.5 rounded-full"
              style={{
                background: isPlaying ? '#00ff88' : '#475569',
                boxShadow: isPlaying ? '0 0 4px rgba(0,255,136,0.8)' : 'none',
              }} />
            <span className="font-mono" style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)' }}>
              {isPlaying ? 'LIVE' : 'PAUSED'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <span className="font-mono mr-1" style={{ fontSize: '10px', color: 'rgba(255,255,255,0.2)' }}>
            {width}×{height}
          </span>
          <button onClick={handleCopy}
            className="flex items-center gap-1 px-2 py-1 rounded text-xs transition-all"
            style={{
              color: copied ? '#00ff88' : 'rgba(255,255,255,0.3)',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.06)',
            }}>
            {copied ? <Check size={11} /> : <Copy size={11} />}
          </button>
          <button onClick={handleRefresh}
            className="flex items-center px-2 py-1 rounded text-xs transition-all"
            style={{
              color: 'rgba(255,255,255,0.3)',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.06)',
            }}>
            <RefreshCw size={11} />
          </button>
        </div>
      </div>

      {/* Preview area */}
      <div className="flex-1 flex items-center justify-center overflow-hidden p-4 relative"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(0,212,255,0.03) 0%, transparent 70%)',
        }}>

        {/* Checkerboard background indicator */}
        <div className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `
              linear-gradient(45deg, rgba(255,255,255,0.015) 25%, transparent 25%),
              linear-gradient(-45deg, rgba(255,255,255,0.015) 25%, transparent 25%),
              linear-gradient(45deg, transparent 75%, rgba(255,255,255,0.015) 75%),
              linear-gradient(-45deg, transparent 75%, rgba(255,255,255,0.015) 75%)
            `,
            backgroundSize: '12px 12px',
            backgroundPosition: '0 0, 0 6px, 6px -6px, -6px 0px',
          }} />

        {parseError ? (
          <div className="relative z-10 flex flex-col items-center gap-3 max-w-xs text-center">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(255,45,120,0.1)', border: '1px solid rgba(255,45,120,0.2)' }}>
              <AlertTriangle size={20} color="#ff2d78" />
            </div>
            <div>
              <p className="text-sm font-medium text-red-400 mb-1">SVG Parse Error</p>
              <p className="text-xs leading-relaxed font-mono" style={{ color: 'rgba(255,255,255,0.3)' }}>
                {parseError}
              </p>
            </div>
          </div>
        ) : (
          <div className="relative z-10 w-full h-full flex items-center justify-center">
            {/* Aspect ratio container */}
            <div className="relative overflow-hidden rounded-lg"
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                aspectRatio: `${width} / ${height}`,
                border: '1px solid rgba(255,255,255,0.08)',
                boxShadow: '0 0 40px rgba(0,0,0,0.6), 0 0 1px rgba(0,212,255,0.1)',
                width: `min(100%, calc(${height * (100 / height)}px * ${width / height}))`,
              }}>

              {/* Corner indicators */}
              {[
                'top-0 left-0 border-t border-l',
                'top-0 right-0 border-t border-r',
                'bottom-0 left-0 border-b border-l',
                'bottom-0 right-0 border-b border-r',
              ].map((cls, i) => (
                <div key={i} className={`absolute w-3 h-3 ${cls} z-20`}
                  style={{ borderColor: 'rgba(0,212,255,0.4)' }} />
              ))}

              <iframe
                key={key}
                ref={iframeRef}
                title="SVG Preview"
                sandbox="allow-scripts"
                className="w-full h-full"
                style={{
                  border: 'none',
                  background: 'transparent',
                  display: 'block',
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Timeline bar */}
      <div className="px-3 pb-2 flex-shrink-0">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="label-text" style={{ fontSize: '9px' }}>TIMELINE</span>
          <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.05)' }} />
        </div>
        <div className="timeline-bar">
          {isPlaying && (
            <div className="timeline-fill animate-timeline"
              style={{
                animation: 'timeline-progress 8s linear infinite',
                width: '0%',
              }} />
          )}
          {/* Tick marks */}
          {[0.25, 0.5, 0.75].map(pos => (
            <div key={pos} className="timeline-marker" style={{ left: `${pos * 100}%` }} />
          ))}
          {!isPlaying && (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-mono" style={{ fontSize: '9px', color: 'rgba(255,255,255,0.2)' }}>
                Press Play to animate
              </span>
            </div>
          )}
        </div>

        <style>{`
          @keyframes timeline-progress {
            from { width: 0% }
            to { width: 100% }
          }
          .animate-timeline {
            animation: timeline-progress 8s linear infinite !important;
          }
        `}</style>
      </div>
    </div>
  );
}
