'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle, Plus, Trash2 } from 'lucide-react';
import type { BlogFaqItem } from '../../lib/backend-api';

interface FaqBuilderProps {
  faqs: BlogFaqItem[];
  onChange: (faqs: BlogFaqItem[]) => void;
}

/** Structured FAQ builder generating interactive article accordions and FAQPage SEO schema. */
export function FaqBuilder({ faqs, onChange }: FaqBuilderProps) {
  const [collapsed, setCollapsed] = useState(false);

  const addFaq = () => onChange([...faqs, { question: '', answer: '' }]);

  const removeFaq = (index: number) =>
    onChange(faqs.filter((_, idx) => idx !== index));

  const updateFaq = (index: number, field: keyof BlogFaqItem, value: string) =>
    onChange(
      faqs.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );

  const moveFaq = (index: number, dir: -1 | 1) => {
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= faqs.length) return;
    const copy = [...faqs];
    const temp = copy[nextIdx];
    copy[nextIdx] = copy[index];
    copy[index] = temp;
    onChange(copy);
  };

  return (
    <div className="overflow-hidden rounded-lg border border-slate-300 bg-white shadow-2xs">
      <div className="flex items-center justify-between border-b border-slate-200 bg-[#f6f7f7] px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <HelpCircle size={15} className="shrink-0 text-amber-500" />
          <h3 className="text-xs font-bold text-slate-800">Frequently Asked Questions (FAQs)</h3>
          <span className="rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
            {faqs.length} {faqs.length === 1 ? 'FAQ' : 'FAQs'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={addFaq}
            className="inline-flex items-center gap-1 rounded bg-[#2271b1] px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-[#135e96]"
          >
            <Plus size={13} />
            <span>Add FAQ</span>
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="rounded p-1 text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-900"
            aria-label={collapsed ? 'Expand FAQs' : 'Collapse FAQs'}
          >
            {collapsed ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="space-y-3 bg-slate-50/40 p-3.5">
          <p className="text-xs text-slate-500">
            Add common student questions for this yoga practice. These automatically render an accordion and Google Search FAQ JSON-LD schema.
          </p>

          {faqs.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-6 text-center">
              <p className="text-xs font-semibold text-slate-700">No FAQs added yet</p>
              <button
                type="button"
                onClick={addFaq}
                className="mt-2.5 inline-flex items-center gap-1.5 rounded bg-[#2271b1] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#135e96]"
              >
                <Plus size={13} />
                <span>Add First FAQ</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="space-y-2 rounded-md border border-slate-300 bg-white p-3 shadow-2xs"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="flex items-center gap-2 text-xs font-bold text-slate-800">
                      <span className="flex h-5 w-5 items-center justify-center rounded bg-blue-100 text-[11px] font-bold text-blue-800">
                        {idx + 1}
                      </span>
                      {faq.question ? faq.question.slice(0, 60) : `FAQ #${idx + 1}`}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveFaq(idx, -1)}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                        title="Move Up"
                      >
                        <ChevronUp size={14} />
                      </button>
                      <button
                        type="button"
                        disabled={idx === faqs.length - 1}
                        onClick={() => moveFaq(idx, 1)}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                        title="Move Down"
                      >
                        <ChevronDown size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFaq(idx)}
                        className="ml-1 rounded p-1 text-rose-500 hover:bg-rose-50 hover:text-rose-700"
                        title="Delete FAQ"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={faq.question}
                    onChange={(e) => updateFaq(idx, 'question', e.target.value)}
                    placeholder="e.g. How long should beginners hold this posture?"
                    className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#2271b1]"
                  />
                  <textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) => updateFaq(idx, 'answer', e.target.value)}
                    placeholder="Write a clear, calm yoga guidance answer..."
                    className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#2271b1]"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

