import React, { useRef, useCallback } from 'react';
import Editor from '@monaco-editor/react';
import { Code2, Wand2, FileText } from 'lucide-react';
import { DEFAULT_SVG } from '../utils/defaultSvg.js';

const MONACO_OPTIONS = {
  minimap: { enabled: false },
  fontSize: 12.5,
  fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
  fontLigatures: true,
  lineHeight: 20,
  tabSize: 2,
  wordWrap: 'on',
  scrollBeyondLastLine: false,
  renderLineHighlight: 'gutter',
  cursorBlinking: 'smooth',
  cursorSmoothCaretAnimation: 'on',
  smoothScrolling: true,
  padding: { top: 12, bottom: 12 },
  renderWhitespace: 'none',
  bracketPairColorization: { enabled: true },
  guides: { indentation: true, bracketPairs: true },
  folding: true,
  lineNumbers: 'on',
  lineNumbersMinChars: 3,
  glyphMargin: false,
  overviewRulerBorder: false,
  hideCursorInOverviewRuler: true,
  scrollbar: {
    vertical: 'auto',
    horizontal: 'auto',
    verticalScrollbarSize: 4,
    horizontalScrollbarSize: 4,
  },
  colorDecorators: true,
  quickSuggestions: { other: true, comments: false, strings: true },
  suggest: { showSnippets: true },
  formatOnPaste: true,
  formatOnType: false,
};

const DARK_THEME = {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'tag', foreground: '00d4ff' },
    { token: 'tag.id', foreground: '00d4ff' },
    { token: 'attribute.name', foreground: '8b5cf6' },
    { token: 'attribute.value', foreground: '00ff88' },
    { token: 'string', foreground: '00ff88' },
    { token: 'comment', foreground: '4a5568', fontStyle: 'italic' },
    { token: 'delimiter', foreground: '475569' },
    { token: 'number', foreground: 'ff6b35' },
  ],
  colors: {
    'editor.background': '#0d0d1a',
    'editor.foreground': '#cbd5e1',
    'editor.lineHighlightBackground': '#161625',
    'editorLineNumber.foreground': '#2d3748',
    'editorLineNumber.activeForeground': '#4a5568',
    'editor.selectionBackground': '#00d4ff22',
    'editor.inactiveSelectionBackground': '#00d4ff11',
    'editorCursor.foreground': '#00d4ff',
    'editorWhitespace.foreground': '#1a1a2e',
    'editorBracketMatch.background': '#8b5cf622',
    'editorBracketMatch.border': '#8b5cf655',
    'scrollbarSlider.background': '#ffffff11',
    'scrollbarSlider.hoverBackground': '#ffffff1a',
    'scrollbarSlider.activeBackground': '#ffffff22',
  },
};

export default function EditorPanel({ value, onChange, onError }) {
  const editorRef = useRef(null);
  const monacoRef = useRef(null);

  const handleEditorMount = useCallback((editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    monaco.editor.defineTheme('svg-studio', DARK_THEME);
    monaco.editor.setTheme('svg-studio');
  }, []);

  const handleFormat = useCallback(() => {
    editorRef.current?.getAction('editor.action.formatDocument')?.run();
  }, []);

  const handleReset = useCallback(() => {
    onChange(DEFAULT_SVG);
  }, [onChange]);

  const charCount = value.length;
  const lineCount = value.split('\n').length;

  return (
    <div className="flex flex-col h-full">
      {/* Editor header */}
      <div className="flex items-center justify-between px-3 h-9 flex-shrink-0 border-b"
        style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
        <div className="flex items-center gap-2">
          <Code2 size={12} style={{ color: '#8b5cf6' }} />
          <span className="label-text">SVG Editor</span>
          <div className="flex items-center gap-1 ml-1">
            <div className="w-2 h-2 rounded-full" style={{ background: '#ff5f57' }} />
            <div className="w-2 h-2 rounded-full" style={{ background: '#febc2e' }} />
            <div className="w-2 h-2 rounded-full" style={{ background: '#28c840' }} />
          </div>
        </div>

        <div className="flex items-center gap-1">
          <span className="font-mono mr-2" style={{ fontSize: '10px', color: 'rgba(255,255,255,0.2)' }}>
            {lineCount}L · {charCount}ch
          </span>
          <button onClick={handleFormat}
            className="flex items-center gap-1 px-2 py-1 rounded text-xs transition-all"
            title="Format document"
            style={{
              color: 'rgba(255,255,255,0.3)',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.06)',
            }}>
            <Wand2 size={11} />
            <span className="hidden sm:inline">Format</span>
          </button>
          <button onClick={handleReset}
            className="flex items-center gap-1 px-2 py-1 rounded text-xs transition-all"
            title="Load example"
            style={{
              color: 'rgba(255,255,255,0.3)',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.06)',
            }}>
            <FileText size={11} />
            <span className="hidden sm:inline">Example</span>
          </button>
        </div>
      </div>

      {/* Monaco Editor */}
      <div className="flex-1 overflow-hidden" style={{ background: '#0d0d1a' }}>
        <Editor
          defaultLanguage="xml"
          value={value}
          onChange={v => onChange(v || '')}
          onMount={handleEditorMount}
          options={MONACO_OPTIONS}
          theme="svg-studio"
          loading={
            <div className="flex items-center justify-center h-full gap-2"
              style={{ color: 'rgba(255,255,255,0.2)' }}>
              <div className="w-4 h-4 rounded-full border-2 border-t-transparent animate-spin"
                style={{ borderColor: 'rgba(0,212,255,0.4)', borderTopColor: 'transparent' }} />
              <span className="text-xs font-mono">Loading editor...</span>
            </div>
          }
        />
      </div>

      {/* Status bar */}
      <div className="flex items-center justify-between px-3 h-6 flex-shrink-0"
        style={{
          background: '#0a0a12',
          borderTop: '1px solid rgba(255,255,255,0.04)',
        }}>
        <div className="flex items-center gap-3">
          <span className="font-mono" style={{ fontSize: '10px', color: 'rgba(255,255,255,0.2)' }}>
            XML · SVG
          </span>
          <span className="font-mono" style={{ fontSize: '10px', color: 'rgba(255,255,255,0.15)' }}>
            UTF-8
          </span>
        </div>
        <span className="font-mono" style={{ fontSize: '10px', color: 'rgba(255,255,255,0.2)' }}>
          Spaces: 2
        </span>
      </div>
    </div>
  );
}
