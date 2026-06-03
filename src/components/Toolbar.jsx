import React from 'react';
import { Film, Layers, Zap, Github } from 'lucide-react';

export default function Toolbar({ isExporting, exportProgress }) {
  return (
    <header className="flex-shrink-0 flex items-center justify-between px-4 h-11 border-b"
      style={{
        background: 'rgba(10,10,15,0.98)',
        borderColor: 'rgba(255,255,255,0.06)',
        backdropFilter: 'blur(10px)',
      }}>

      {/* Logo */}
      <div className="flex items-center gap-2.5">
        <div className="relative flex items-center justify-center w-7 h-7 rounded-md"
          style={{
            background: 'linear-gradient(135deg, rgba(0,212,255,0.2), rgba(139,92,246,0.2))',
            border: '1px solid rgba(0,212,255,0.3)',
          }}>
          <Film size={14} color="#00d4ff" />
          <div className="absolute inset-0 rounded-md"
            style={{ boxShadow: '0 0 10px rgba(0,212,255,0.2)' }} />
        </div>

        <div className="flex items-baseline gap-1.5">
          <span className="text-sm font-semibold tracking-tight text-white">SVG</span>
          <span className="text-xs text-slate-500 font-mono">→</span>
          <span className="text-sm font-semibold tracking-tight gradient-text">Video</span>
          <span className="text-xs px-1.5 py-0.5 rounded ml-0.5 font-mono"
            style={{
              background: 'rgba(0,212,255,0.08)',
              border: '1px solid rgba(0,212,255,0.15)',
              color: 'rgba(0,212,255,0.6)',
              fontSize: '9px',
              letterSpacing: '0.05em',
            }}>STUDIO</span>
        </div>
      </div>

      {/* Center status */}
      <div className="flex items-center gap-3">
        {isExporting ? (
          <div className="flex items-center gap-2">
            <div className="status-dot active" />
            <span className="text-xs font-mono text-slate-400">
              {exportProgress?.message || 'Exporting...'}
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-3 text-xs font-mono text-slate-600">
            <div className="flex items-center gap-1.5">
              <Layers size={11} />
              <span>Browser-native export</span>
            </div>
            <span>·</span>
            <div className="flex items-center gap-1.5">
              <Zap size={11} />
              <span>Zero backend</span>
            </div>
          </div>
        )}
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        <a
          href="https://github.com"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1.5 text-xs font-mono px-2.5 py-1.5 rounded-md transition-all"
          style={{
            color: 'rgba(255,255,255,0.3)',
            border: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <Github size={12} />
          <span className="hidden sm:inline">Docs</span>
        </a>
      </div>
    </header>
  );
}
