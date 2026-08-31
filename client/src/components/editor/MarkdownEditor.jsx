import React, { useState, useRef } from 'react';
import MarkdownPreview from './MarkdownPreview';
import {
  Bold,
  Italic,
  Heading2,
  Code,
  FileCode,
  Link as LinkIcon,
  List,
  Quote,
  Eye,
  Edit3,
  Columns,
} from 'lucide-react';

const MarkdownEditor = ({ content, onChange, onSaveShortcut }) => {
  const [viewMode, setViewMode] = useState('split'); // 'write' | 'preview' | 'split'
  const textareaRef = useRef(null);

  const insertSnippet = (prefix, suffix = '', defaultPlaceholder = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selection = content.substring(start, end) || defaultPlaceholder;

    const replacement = `${prefix}${selection}${suffix}`;
    const newContent =
      content.substring(0, start) + replacement + content.substring(end);

    onChange(newContent);

    // Reposition cursor
    setTimeout(() => {
      textarea.focus();
      const newCursorPos = start + prefix.length + selection.length;
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  };

  const handleKeyDown = (e) => {
    // Handle Ctrl+S / Cmd+S save shortcut
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      if (onSaveShortcut) onSaveShortcut();
      return;
    }

    // Handle Tab key indentation
    if (e.key === 'Tab') {
      e.preventDefault();
      insertSnippet('  ', '', '');
    }
  };

  const wordsCount = content ? content.trim().split(/\s+/).filter(Boolean).length : 0;
  const charsCount = content ? content.length : 0;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--surface-1)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden',
      }}
    >
      {/* Editor Top Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.5rem 0.85rem',
          backgroundColor: 'var(--surface-2)',
          borderBottom: '1px solid var(--border-subtle)',
          flexWrap: 'wrap',
          gap: '0.5rem',
        }}
      >
        {/* Formatting Tools */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ padding: '5px' }}
            onClick={() => insertSnippet('**', '**', 'bold text')}
            title="Bold (Ctrl+B)"
          >
            <Bold size={15} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ padding: '5px' }}
            onClick={() => insertSnippet('*', '*', 'italic text')}
            title="Italic (Ctrl+I)"
          >
            <Italic size={15} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ padding: '5px' }}
            onClick={() => insertSnippet('## ', '\n', 'Heading')}
            title="Heading"
          >
            <Heading2 size={15} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ padding: '5px' }}
            onClick={() => insertSnippet('`', '`', 'code')}
            title="Inline Code"
          >
            <Code size={15} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ padding: '5px' }}
            onClick={() => insertSnippet('```javascript\n', '\n```', '// code here')}
            title="Fenced Code Block"
          >
            <FileCode size={15} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ padding: '5px' }}
            onClick={() => insertSnippet('[', '](https://)', 'Link title')}
            title="Hyperlink"
          >
            <LinkIcon size={15} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ padding: '5px' }}
            onClick={() => insertSnippet('> ', '\n', 'Quote')}
            title="Blockquote"
          >
            <Quote size={15} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ padding: '5px' }}
            onClick={() => insertSnippet('- ', '\n', 'List item')}
            title="Bullet List"
          >
            <List size={15} />
          </button>
        </div>

        {/* View Mode Switcher */}
        <div style={{ display: 'flex', alignItems: 'center', backgroundColor: 'var(--surface-1)', borderRadius: 'var(--radius-sm)', padding: '2px', border: '1px solid var(--border-subtle)' }}>
          <button
            type="button"
            onClick={() => setViewMode('write')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '3px 8px',
              fontSize: '0.78rem',
              fontWeight: 600,
              background: viewMode === 'write' ? 'var(--surface-3)' : 'transparent',
              color: viewMode === 'write' ? 'var(--ink-heading)' : 'var(--ink-muted)',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            <Edit3 size={13} />
            <span>Write</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('split')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '3px 8px',
              fontSize: '0.78rem',
              fontWeight: 600,
              background: viewMode === 'split' ? 'var(--surface-3)' : 'transparent',
              color: viewMode === 'split' ? 'var(--ink-heading)' : 'var(--ink-muted)',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            <Columns size={13} />
            <span>Split</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('preview')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '3px 8px',
              fontSize: '0.78rem',
              fontWeight: 600,
              background: viewMode === 'preview' ? 'var(--surface-3)' : 'transparent',
              color: viewMode === 'preview' ? 'var(--ink-heading)' : 'var(--ink-muted)',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            <Eye size={13} />
            <span>Preview</span>
          </button>
        </div>
      </div>

      {/* Main Body: Input and/or Preview */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns:
            viewMode === 'split' ? '1fr 1fr' : '1fr',
          minHeight: '440px',
        }}
      >
        {/* Write Pane */}
        {(viewMode === 'write' || viewMode === 'split') && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              borderRight: viewMode === 'split' ? '1px solid var(--border-subtle)' : 'none',
            }}
          >
            <textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Write your article in Markdown. Supports ```javascript code blocks, headings, lists, tables..."
              style={{
                width: '100%',
                height: '100%',
                minHeight: '440px',
                padding: '1.25rem',
                backgroundColor: 'transparent',
                border: 'none',
                outline: 'none',
                resize: 'vertical',
                color: 'var(--ink-heading)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.92rem',
                lineHeight: '1.7',
              }}
            />
          </div>
        )}

        {/* Preview Pane */}
        {(viewMode === 'preview' || viewMode === 'split') && (
          <div
            style={{
              padding: '1.25rem',
              backgroundColor: '#090e19',
              overflowY: 'auto',
              maxHeight: '650px',
            }}
          >
            <MarkdownPreview content={content} />
          </div>
        )}
      </div>

      {/* Editor Footer Status Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.4rem 1rem',
          backgroundColor: 'var(--surface-2)',
          borderTop: '1px solid var(--border-subtle)',
          fontSize: '0.75rem',
          color: 'var(--ink-muted)',
          fontFamily: 'var(--font-mono)',
        }}
      >
        <div>
          <span>{wordsCount} words</span>
          <span style={{ margin: '0 8px' }}>·</span>
          <span>{charsCount} characters</span>
        </div>
        <div>
          <span>Press Ctrl+S / Cmd+S to save</span>
        </div>
      </div>
    </div>
  );
};

export default MarkdownEditor;
