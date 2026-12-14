'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Bold,
  Code2,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  RemoveFormatting,
  Table2,
  Underline,
} from 'lucide-react';

interface RichBlogEditorProps {
  value: string;
  onChange: (html: string) => void;
  onOpenMediaModal: () => void;
  placeholder?: string;
  hasError?: boolean;
}

/** Lightweight, zero-dependency WYSIWYG + HTML Source rich editor paired with Media Gallery image insertion. */
export function RichBlogEditor({
  value,
  onChange,
  onOpenMediaModal,
  placeholder = 'Write your yoga practice guide, posture breakdown, and mindfulness insights here...',
  hasError = false,
}: RichBlogEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [sourceMode, setSourceMode] = useState(false);

  // Sync external programmatic updates (initial fetch / media insertion) without resetting cursor during typing
  useEffect(() => {
    const el = editorRef.current;
    if (!el || sourceMode) return;
    if (el.innerHTML !== (value || '')) {
      el.innerHTML = value || '';
    }
  }, [value, sourceMode]);

  const emitHtml = () => {
    if (!editorRef.current) return;
    onChange(editorRef.current.innerHTML);
  };

  const runCmd = (command: string, commandValue?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, commandValue);
    emitHtml();
  };

  const insertLink = () => {
    const href = window.prompt('Enter URL (e.g. https://VEDANTYOGKULAM.com/classes):', 'https://');
    if (!href) return;
    runCmd('createLink', href);
  };

  const insertTable = () => {
    const tableHtml = `
      <table>
        <thead>
          <tr><th>Asana / Practice</th><th>Focus Area</th><th>Recommended Timing</th></tr>
        </thead>
        <tbody>
          <tr><td>Nadi Shodhana</td><td>Nervous System</td><td>5–10 mins Morning</td></tr>
          <tr><td>Tadasana Flow</td><td>Spinal Alignment</td><td>10 mins Anytime</td></tr>
        </tbody>
      </table><p><br/></p>`;
    runCmd('insertHTML', tableHtml);
  };

  return (
    <div
      className={`overflow-hidden rounded-lg border bg-white shadow-2xs transition ${
        hasError ? 'border-rose-500 ring-2 ring-rose-500/20' : 'border-slate-300'
      }`}
    >
      {/* WordPress-style Top Media Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-[#f6f7f7] px-3 py-1.5">
        <button
          type="button"
          onClick={onOpenMediaModal}
          className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50"
        >
          <ImageIcon size={13} className="text-[#2271b1]" />
          <span>Add Media</span>
        </button>

        <button
          type="button"
          onClick={() => setSourceMode((prev) => !prev)}
          className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] font-semibold transition ${
            sourceMode
              ? 'border-[#2271b1] bg-[#2271b1] text-white'
              : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Code2 size={12} />
          <span>{sourceMode ? 'Visual Editor' : 'HTML Source'}</span>
        </button>
      </div>

      {/* Formatting Toolbar */}
      {!sourceMode && (
        <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-white px-2.5 py-1.5">
          <button
            type="button"
            onClick={() => runCmd('formatBlock', 'h2')}
            title="Section Heading (H2)"
            className="rounded p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <Heading2 size={15} />
          </button>
          <button
            type="button"
            onClick={() => runCmd('formatBlock', 'h3')}
            title="Subheading (H3)"
            className="rounded p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <Heading3 size={15} />
          </button>
          <span className="mx-0.5 h-4 w-px bg-slate-200" />
          <button
            type="button"
            onClick={() => runCmd('bold')}
            title="Bold"
            className="rounded p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <Bold size={14} />
          </button>
          <button
            type="button"
            onClick={() => runCmd('italic')}
            title="Italic"
            className="rounded p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <Italic size={14} />
          </button>
          <button
            type="button"
            onClick={() => runCmd('underline')}
            title="Underline"
            className="rounded p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <Underline size={14} />
          </button>
          <span className="mx-0.5 h-4 w-px bg-slate-200" />
          <button
            type="button"
            onClick={() => runCmd('insertUnorderedList')}
            title="Bulleted List"
            className="rounded p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <List size={15} />
          </button>
          <button
            type="button"
            onClick={() => runCmd('insertOrderedList')}
            title="Numbered List"
            className="rounded p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <ListOrdered size={15} />
          </button>
          <button
            type="button"
            onClick={() => runCmd('formatBlock', 'blockquote')}
            title="Quote"
            className="rounded p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <Quote size={14} />
          </button>
          <span className="mx-0.5 h-4 w-px bg-slate-200" />
          <button
            type="button"
            onClick={insertLink}
            title="Insert Link"
            className="rounded p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <Link2 size={15} />
          </button>
          <button
            type="button"
            onClick={insertTable}
            title="Insert Yoga Practice Table"
            className="rounded p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <Table2 size={15} />
          </button>
          <button
            type="button"
            onClick={() => runCmd('removeFormat')}
            title="Clear Formatting"
            className="rounded p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <RemoveFormatting size={14} />
          </button>
        </div>
      )}

      {/* Editor Surface */}
      {sourceMode ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={18}
          placeholder={placeholder}
          className="w-full resize-y bg-slate-950 p-4 font-mono text-xs leading-6 text-emerald-100 outline-none"
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={emitHtml}
          onBlur={emitHtml}
          data-placeholder={placeholder}
          className="blog-prose min-h-[380px] max-h-[620px] overflow-y-auto px-5 py-4 text-[15px] leading-7 text-slate-700 outline-none empty:before:pointer-events-none empty:before:text-slate-400 empty:before:content-[attr(data-placeholder)]"
        />
      )}
    </div>
  );
}

