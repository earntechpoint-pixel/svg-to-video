import React, { useState } from 'react';
import {
  Play, Square, Download, Settings2, ChevronDown,
  AlertCircle, CheckCircle2, Loader2, Film, Clock,
  Gauge, Monitor, Info
} from 'lucide-react';
import { RESOLUTIONS, FPS_OPTIONS, DURATION_OPTIONS } from '../utils/exportEngine.js';

const RESOLUTION_KEYS = Object.keys(RESOLUTIONS);

function SelectRow({ icon: Icon, label, value, onChange, options, tooltip }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-1.5 min-w-0">
        <Icon size={13} style={{ color: 'rgba(255,255,255,0.3)', flexShrink: 0 }} />
        <span className="text-xs font-medium" style={{ color: 'rgba(255,255,255,0.45)' }}>
          {label}
        </span>
        {tooltip && (
          <div className="group relative">
            <Info size={10} style={{ color: 'rgba(255,255,255,0.2)', cursor: 'help' }} />
            <div className="absolute left-0 bottom-5 z-50 hidden group-hover:block w-44 p-2 rounded text-xs leading-relaxed"
              style={{
                background: '#0f0f1a',
                border: '1px solid rgba(255,255,255,0.1)',
                color: 'rgba(255,255,255,0.5)',
              }}>
              {tooltip}
            </div>
          </div>
        )}
      </div>
      <div className="relative">
        <select
          value={value}
          onChange={e => onChange(e.target.value)}
          className="select-field pr-6 text-right"
          style={{ minWidth: '90px' }}
        >
          {options.map(opt => (
            <option key={opt.value ?? opt} value={opt.value ?? opt}>
              {opt.label ?? opt}
            </option>
          ))}
        </select>
        <ChevronDown size={11} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: 'rgba(255,255,255,0.3)' }} />
      </div>
    </div>
  );
}

function StatBadge({ label, value, color = '#00d4ff' }) {
  return (
    <div className="flex flex-col gap-0.5 px-3 py-2 rounded-lg flex-1 text-center"
      style={{
        background: `${color}08`,
        border: `1px solid ${color}18`,
      }}>
      <span className="text-xs font-mono font-medium" style={{ color }}>
        {value}
      </span>
      <span className="text-xs" style={{ color: 'rgba(255,255,255,0.25)', fontSize: '9px', letterSpacing: '0.05em' }}>
        {label.toUpperCase()}
      </span>
    </div>
  );
}

export default function ExportPanel({
  settings,
  onSettingsChange,
  isExporting,
  exportProgress,
  onExport,
  onCancel,
  lastExport,
  onDownload,
  previewPlaying,
  onTogglePreview,
}) {
  const { resolution, fps, duration } = settings;

  const resolutionInfo = RESOLUTIONS[resolution];
  const totalFrames = Math.ceil(fps * duration);
  const estimatedMB = Math.round((resolutionInfo.width * resolutionInfo.height * fps * duration * 0.07) / 1e6);

  const resOptions = RESOLUTION_KEYS.map(k => ({
    value: k,
    label: `${k} · ${RESOLUTIONS[k].width}×${RESOLUTIONS[k].height}`,
  }));
  const fpsOptions = FPS_OPTIONS.map(f => ({ value: String(f), label: `${f} fps` }));
  const durOptions = DURATION_OPTIONS.map(d => ({
    value: String(d),
    label: d >= 60 ? `${d / 60}m` : `${d}s`,
  }));

  return (
    <div className="flex flex-col h-full" style={{ width: '100%' }}>

      {/* Section: Export Settings */}
      <div className="px-3 pt-3 pb-2">
        <div className="flex items-center gap-1.5 mb-3">
          <Settings2 size={12} style={{ color: '#00d4ff' }} />
          <span className="label-text">Export Settings</span>
        </div>

        <div className="flex flex-col gap-2.5">
          <SelectRow
            icon={Monitor}
            label="Resolution"
            value={resolution}
            onChange={v => onSettingsChange({ resolution: v })}
            options={resOptions}
            tooltip="Output video dimensions. Higher res = larger file and slower export."
          />
          <SelectRow
            icon={Gauge}
            label="Frame rate"
            value={String(fps)}
            onChange={v => onSettingsChange({ fps: Number(v) })}
            options={fpsOptions}
          />
          <SelectRow
            icon={Clock}
            label="Duration"
            value={String(duration)}
            onChange={v => onSettingsChange({ duration: Number(v) })}
            options={durOptions}
          />
        </div>
      </div>

      {/* Stats */}
      <div className="px-3 pb-3">
        <div className="flex gap-2 mt-1">
          <StatBadge label="Frames" value={totalFrames.toLocaleString()} color="#00d4ff" />
          <StatBadge label="Est. size" value={`~${estimatedMB}MB`} color="#8b5cf6" />
          <StatBadge
            label="Format"
            value={typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('video/mp4;codecs=avc1') ? 'MP4' : 'WebM'}
            color="#00ff88"
          />
        </div>
      </div>

      <div className="mx-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.05)' }} />

      {/* Section: Preview Controls */}
      <div className="px-3 py-3">
        <div className="flex items-center gap-1.5 mb-2.5">
          <Film size={12} style={{ color: '#8b5cf6' }} />
          <span className="label-text">Preview</span>
        </div>

        <button
          onClick={onTogglePreview}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all"
          style={{
            background: previewPlaying
              ? 'rgba(255,45,120,0.1)'
              : 'rgba(139,92,246,0.1)',
            border: `1px solid ${previewPlaying ? 'rgba(255,45,120,0.25)' : 'rgba(139,92,246,0.25)'}`,
            color: previewPlaying ? '#ff2d78' : '#8b5cf6',
          }}
        >
          {previewPlaying
            ? <><Square size={13} /><span>Stop Preview</span></>
            : <><Play size={13} /><span>Play Preview</span></>
          }
        </button>
      </div>

      <div className="mx-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.05)' }} />

      {/* Export Section */}
      <div className="px-3 py-3 flex-1 flex flex-col gap-3">
        <div className="flex items-center gap-1.5">
          <Download size={12} style={{ color: '#00ff88' }} />
          <span className="label-text">Export</span>
        </div>

        {/* Progress */}
        {isExporting && exportProgress && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono" style={{ color: 'rgba(255,255,255,0.4)' }}>
                {exportProgress.message}
              </span>
              <span className="text-xs font-mono" style={{ color: '#00d4ff' }}>
                {exportProgress.percent}%
              </span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${exportProgress.percent}%` }} />
            </div>
            {exportProgress.frame !== undefined && (
              <div className="text-xs font-mono" style={{ color: 'rgba(255,255,255,0.25)' }}>
                Frame {exportProgress.frame + 1} of {exportProgress.totalFrames}
              </div>
            )}
          </div>
        )}

        {/* Export button */}
        {!isExporting ? (
          <button onClick={onExport} className="btn-export w-full flex items-center justify-center gap-2">
            <Download size={15} />
            <span>Export Video</span>
          </button>
        ) : (
          <button onClick={onCancel} className="btn-danger w-full flex items-center justify-center gap-2">
            <Square size={13} />
            <span>Cancel Export</span>
          </button>
        )}

        {/* Last export result */}
        {lastExport && !isExporting && (
          <div className="rounded-lg p-3 flex flex-col gap-2"
            style={{
              background: lastExport.success ? 'rgba(0,255,136,0.05)' : 'rgba(255,45,120,0.05)',
              border: `1px solid ${lastExport.success ? 'rgba(0,255,136,0.2)' : 'rgba(255,45,120,0.2)'}`,
            }}>
            <div className="flex items-center gap-2">
              {lastExport.success
                ? <CheckCircle2 size={14} color="#00ff88" />
                : <AlertCircle size={14} color="#ff2d78" />
              }
              <span className="text-xs font-medium"
                style={{ color: lastExport.success ? '#00ff88' : '#ff2d78' }}>
                {lastExport.success ? 'Export complete!' : 'Export failed'}
              </span>
            </div>
            {lastExport.success && (
              <div className="text-xs font-mono" style={{ color: 'rgba(255,255,255,0.3)' }}>
                {lastExport.filename} · {lastExport.size}
              </div>
            )}
            {!lastExport.success && (
              <div className="text-xs font-mono leading-relaxed" style={{ color: 'rgba(255,45,120,0.7)' }}>
                {lastExport.error}
              </div>
            )}
            {lastExport.success && (
              <button
                onClick={onDownload}
                className="flex items-center justify-center gap-1.5 py-1.5 rounded text-xs font-medium transition-all"
                style={{
                  background: 'rgba(0,255,136,0.1)',
                  border: '1px solid rgba(0,255,136,0.25)',
                  color: '#00ff88',
                }}
              >
                <Download size={11} />
                Download again
              </button>
            )}
          </div>
        )}

        {/* Format note */}
        <div className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.2)' }}>
          Uses MediaRecorder API. MP4/H.264 on Chrome/Edge, WebM on Firefox. All rendering happens in-browser.
        </div>
      </div>
    </div>
  );
}
