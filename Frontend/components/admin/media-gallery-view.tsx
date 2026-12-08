'use client';

import { type ChangeEvent, type DragEvent, useCallback, useEffect, useRef, useState } from 'react';
import { useSession } from 'next-auth/react';
import {
  AlertCircle,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Copy,
  Grid,
  Image as ImageIcon,
  List,
  Loader2,
  PlusCircle,
  Search,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  apiRequest,
  type MediaAsset,
  type MediaListResponse,
  resolveMediaUrl,
  uploadMediaFile,
} from '../../lib/backend-api';

const ACCEPTED_TYPES =
  'image/jpeg,image/png,image/webp,image/gif,image/svg+xml,image/avif,.jpg,.jpeg,.png,.webp,.gif,.svg,.avif';
const MAX_UPLOAD_BYTES = 1024 * 1024; // 1 MB

/** Central Media Gallery library view matching reference edu-admin/media/page.js. */
export function MediaGalleryView() {
  const { data: session } = useSession();
  const accessToken = session?.accessToken;

  const [mediaList, setMediaList] = useState<MediaAsset[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');

  // Upload Dropzone
  const [showUploadBox, setShowUploadBox] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Bulk Select
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkDeleting, setBulkDeleting] = useState(false);

  // Details Modal
  const [activeMedia, setActiveMedia] = useState<MediaAsset | null>(null);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [formTitle, setFormTitle] = useState('');
  const [formAlt, setFormAlt] = useState('');
  const [formCaption, setFormCaption] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const saveTimerRef = useRef<number | null>(null);

  const loadMedia = useCallback(
    async (pageNum = 1, append = false) => {
      try {
        if (append) setLoadingMore(true);
        else setLoading(true);

        const params = new URLSearchParams({
          page: String(pageNum),
          limit: '48',
          search: search.trim(),
        });

        const res = await apiRequest<MediaListResponse>(`/media?${params.toString()}`, {
          accessToken,
        });

        const items = res.data.items || [];
        setTotal(res.data.total || 0);
        setHasMore(Boolean(res.data.hasMore));
        if (append) {
          setMediaList((prev) => {
            const seen = new Set(prev.map((m) => m.id));
            return [...prev, ...items.filter((m) => !seen.has(m.id))];
          });
        } else {
          setMediaList(items);
        }
      } catch (err) {
        console.error('Error fetching media:', err);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [accessToken, search]
  );

  useEffect(() => {
    setPage(1);
    void loadMedia(1, false);
  }, [loadMedia]);

  const openDetails = (item: MediaAsset, index: number) => {
    if (bulkMode) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        if (next.has(item.id)) next.delete(item.id);
        else next.add(item.id);
        return next;
      });
      return;
    }

    setActiveMedia(item);
    setActiveIdx(index);
    setFormTitle(item.name || '');
    setFormAlt(item.alt || '');
    setFormCaption(item.caption || '');
    setFormDesc(item.description || '');
    setSaveState('idle');
  };

  const navigateModal = (dir: -1 | 1) => {
    if (mediaList.length === 0) return;
    let next = activeIdx + dir;
    if (next < 0) next = mediaList.length - 1;
    if (next >= mediaList.length) next = 0;
    const item = mediaList[next];
    if (item) openDetails(item, next);
  };

  const queueAutoSave = (
    fields: Partial<
      Pick<MediaAsset, 'name' | 'alt' | 'caption' | 'description' | 'showInHomeGallery'>
    >
  ) => {
    if (!activeMedia) return;
    const targetId = activeMedia.id;
    setSaveState('saving');
    if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);

    saveTimerRef.current = window.setTimeout(async () => {
      try {
        const res = await apiRequest<{ item: MediaAsset }>(`/media/${targetId}`, {
          method: 'PUT',
          accessToken,
          body: fields,
        });
        setMediaList((prev) =>
          prev.map((m) => (m.id === targetId ? res.data.item : m))
        );
        setActiveMedia(res.data.item);
        setSaveState('saved');
      } catch {
        setSaveState('error');
      }
    }, 500);
  };

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const errs: string[] = [];
    const valid: File[] = [];

    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) {
        errs.push(`"${file.name}" is not a supported image format.`);
        continue;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        errs.push(`"${file.name}" exceeds the 1 MB file limit.`);
        continue;
      }
      valid.push(file);
    }

    setUploadErrors(errs);
    if (valid.length === 0) return;

    setUploading(true);
    for (const file of valid) {
      try {
        const item = await uploadMediaFile(file, accessToken);
        setMediaList((prev) => [item, ...prev]);
        setTotal((prev) => prev + 1);
      } catch (err) {
        setUploadErrors((prev) => [
          ...prev,
          err instanceof Error ? err.message : `Failed uploading ${file.name}`,
        ]);
      }
    }
    setUploading(false);
  };

  const handleDeleteSingle = async (id: string) => {
    await apiRequest(`/media/${id}`, { method: 'DELETE', accessToken });
    setMediaList((prev) => prev.filter((m) => m.id !== id));
    setTotal((prev) => Math.max(0, prev - 1));
    if (activeMedia?.id === id) setActiveMedia(null);
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0 || bulkDeleting) return;
    setBulkDeleting(true);
    try {
      await apiRequest('/media/bulk-delete', {
        method: 'POST',
        accessToken,
        body: { ids: Array.from(selectedIds) },
      });
      setMediaList((prev) => prev.filter((m) => !selectedIds.has(m.id)));
      setTotal((prev) => Math.max(0, prev - selectedIds.size));
      setSelectedIds(new Set());
      setBulkMode(false);
    } finally {
      setBulkDeleting(false);
    }
  };

  return (
    <div className="w-full space-y-3 text-slate-800">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">
            Media Gallery ({total})
          </h2>
          <button
            type="button"
            onClick={() => setShowUploadBox((v) => !v)}
            className="inline-flex items-center gap-1 rounded border border-[#2271b1] bg-white px-2.5 py-1 text-xs font-semibold text-[#2271b1] shadow-2xs hover:bg-blue-50"
          >
            <PlusCircle size={13} />
            <span>Add New Media</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex overflow-hidden rounded border border-slate-300 bg-white">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 ${
                viewMode === 'grid' ? 'bg-[#2271b1] text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
              title="Grid View"
            >
              <Grid size={14} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-1.5 ${
                viewMode === 'list' ? 'bg-[#2271b1] text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
              title="List View"
            >
              <List size={14} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setBulkMode((b) => !b);
              setSelectedIds(new Set());
            }}
            className={`rounded border px-2.5 py-1 text-xs font-semibold ${
              bulkMode
                ? 'border-[#2271b1] bg-blue-50 text-[#2271b1]'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {bulkMode ? 'Cancel Bulk' : 'Bulk Select'}
          </button>

          {bulkMode && selectedIds.size > 0 && (
            <button
              type="button"
              disabled={bulkDeleting}
              onClick={handleBulkDelete}
              className="inline-flex items-center gap-1 rounded bg-[#dc3232] px-3 py-1 text-xs font-bold text-white hover:bg-[#b32d2e]"
            >
              <Trash2 size={12} />
              <span>Delete Selected ({selectedIds.size})</span>
            </button>
          )}
        </div>
      </div>

      {/* Expandable Upload Dropzone */}
      {showUploadBox && (
        <div
          onDragOver={(e: DragEvent<HTMLDivElement>) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e: DragEvent<HTMLDivElement>) => {
            e.preventDefault();
            setDragOver(false);
            void handleUploadFiles(e.dataTransfer.files);
          }}
          className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed bg-white p-7 text-center transition ${
            dragOver ? 'border-[#2271b1] bg-blue-50/50' : 'border-slate-300'
          }`}
        >
          <UploadCloud size={26} className="text-[#2271b1]" />
          <p className="mt-2 text-xs font-semibold text-slate-800">
            {uploading ? 'Uploading files...' : 'Drag & drop yoga images here, or click to select'}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            WebP, JPG, PNG, AVIF, SVG · Up to 1 MB per image
          </p>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={ACCEPTED_TYPES}
            onChange={(e: ChangeEvent<HTMLInputElement>) => {
              void handleUploadFiles(e.target.files);
              e.target.value = '';
            }}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="mt-3 rounded border border-[#2271b1] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#2271b1] hover:bg-blue-50"
          >
            Select Files
          </button>

          {uploadErrors.length > 0 && (
            <div className="mt-3 w-full max-w-md space-y-1 rounded border border-rose-200 bg-rose-50 p-2.5 text-left text-xs text-rose-700">
              {uploadErrors.map((msg, i) => (
                <p key={i} className="flex items-start gap-1.5">
                  <AlertCircle size={13} className="mt-0.5 shrink-0" />
                  <span>{msg}</span>
                </p>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Search Bar */}
      <div className="flex items-center justify-between gap-2 rounded border border-slate-300 bg-white p-2.5 shadow-2xs">
        <div className="relative w-full max-w-xs">
          <Search
            size={13}
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search gallery images..."
            className="w-full rounded border border-slate-300 bg-slate-50 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[#2271b1] focus:bg-white"
          />
        </div>
      </div>

      {/* Main Gallery Box */}
      <div className="rounded border border-slate-300 bg-white p-3.5 shadow-2xs">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-xs text-slate-500">
            <Loader2 size={16} className="animate-spin text-[#2271b1]" />
            Loading media assets...
          </div>
        ) : mediaList.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-16 text-center text-xs text-slate-500">
            <ImageIcon size={28} className="text-slate-300" />
            <p>No media items found. Upload an image above to build your library.</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
            {mediaList.map((item, idx) => {
              const selected = selectedIds.has(item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => openDetails(item, idx)}
                  className={`relative aspect-square cursor-pointer overflow-hidden rounded border bg-slate-100 transition ${
                    selected
                      ? 'border-[#2271b1] ring-2 ring-[#2271b1]'
                      : 'border-slate-300 hover:border-[#2271b1] hover:ring-2 hover:ring-[#2271b1]'
                  }`}
                >
                  <img
                    src={resolveMediaUrl(item)}
                    alt={item.alt || item.name}
                    className="h-full w-full object-cover"
                  />
                  {bulkMode && (
                    <span
                      className={`absolute left-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded ${
                        selected
                          ? 'bg-[#2271b1] text-white'
                          : 'border border-slate-400 bg-white text-transparent'
                      }`}
                    >
                      <Check size={10} strokeWidth={3} />
                    </span>
                  )}
                  {item.alt && (
                    <span className="absolute bottom-1 right-1 rounded bg-black/70 px-1 py-0.5 text-[9px] font-bold text-white">
                      ALT
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="border-b border-slate-300 bg-[#f6f7f7] font-semibold text-slate-800">
                <tr>
                  <th className="px-3 py-2">File</th>
                  <th className="px-3 py-2">Alt Text</th>
                  <th className="px-3 py-2">Size</th>
                  <th className="px-3 py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {mediaList.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        onClick={() => openDetails(item, idx)}
                        className="flex items-center gap-2.5 text-left font-semibold text-[#0073aa] hover:underline"
                      >
                        <img
                          src={resolveMediaUrl(item)}
                          alt={item.alt || item.name}
                          className="h-9 w-9 rounded object-cover"
                        />
                        <span>{item.name}</span>
                      </button>
                    </td>
                    <td className="px-3 py-2 text-slate-600">{item.alt || '—'}</td>
                    <td className="px-3 py-2 text-slate-500">{item.sizeLabel}</td>
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => void handleDeleteSingle(item.id)}
                        className="rounded bg-[#dc3232] p-1 text-white hover:bg-[#b32d2e]"
                        title="Delete"
                      >
                        <Trash2 size={12} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {hasMore && (
          <div className="mt-5 flex justify-center">
            <button
              type="button"
              disabled={loadingMore}
              onClick={() => {
                const next = page + 1;
                setPage(next);
                void loadMedia(next, true);
              }}
              className="rounded border border-slate-300 bg-[#f6f7f7] px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              {loadingMore ? 'Loading...' : 'Load More Media'}
            </button>
          </div>
        )}
      </div>

      {/* Attachment Inspector Modal */}
      {activeMedia && (
        <div className="fixed inset-0 z-[105] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-300 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-[#f6f7f7] px-4 py-2.5">
              <span className="text-xs font-bold text-slate-800">Attachment Details</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => navigateModal(-1)}
                  className="rounded border border-slate-300 bg-white p-1 text-slate-600 hover:bg-slate-100"
                  title="Previous Image"
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => navigateModal(1)}
                  className="rounded border border-slate-300 bg-white p-1 text-slate-600 hover:bg-slate-100"
                  title="Next Image"
                >
                  <ChevronRight size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMedia(null)}
                  className="ml-2 rounded p-1 text-slate-500 hover:bg-slate-200"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="grid min-h-0 flex-1 overflow-y-auto md:grid-cols-12">
              <div className="flex items-center justify-center bg-slate-100 p-6 md:col-span-7">
                <img
                  src={resolveMediaUrl(activeMedia)}
                  alt={activeMedia.alt || activeMedia.name}
                  className="max-h-[420px] w-auto rounded border border-slate-200 object-contain shadow-sm"
                />
              </div>

              <div className="space-y-3 bg-[#f6f7f7] p-4 md:col-span-5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-600">{activeMedia.sizeLabel}</span>
                  {saveState === 'saving' && <span className="text-[#2271b1]">Saving...</span>}
                  {saveState === 'saved' && <span className="text-emerald-700">Saved</span>}
                </div>

                <label className="flex cursor-pointer items-center justify-between rounded border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700">
                  <span>Show in Homepage Book Gallery</span>
                  <input
                    type="checkbox"
                    checked={Boolean(activeMedia.showInHomeGallery)}
                    onChange={(e) => {
                      const next = e.target.checked;
                      setActiveMedia((cur) => (cur ? { ...cur, showInHomeGallery: next } : cur));
                      queueAutoSave({ showInHomeGallery: next });
                    }}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-[#2271b1]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-slate-700">Alt Text</span>
                  <input
                    type="text"
                    value={formAlt}
                    onChange={(e) => {
                      setFormAlt(e.target.value);
                      queueAutoSave({ alt: e.target.value });
                    }}
                    className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#2271b1]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-slate-700">Title</span>
                  <input
                    type="text"
                    value={formTitle}
                    onChange={(e) => {
                      setFormTitle(e.target.value);
                      queueAutoSave({ name: e.target.value });
                    }}
                    className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#2271b1]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-slate-700">Caption</span>
                  <textarea
                    rows={2}
                    value={formCaption}
                    onChange={(e) => {
                      setFormCaption(e.target.value);
                      queueAutoSave({ caption: e.target.value });
                    }}
                    className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#2271b1]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-slate-700">Description</span>
                  <textarea
                    rows={2}
                    value={formDesc}
                    onChange={(e) => {
                      setFormDesc(e.target.value);
                      queueAutoSave({ description: e.target.value });
                    }}
                    className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#2271b1]"
                  />
                </label>

                <div className="flex items-center gap-1.5">
                  <input
                    readOnly
                    value={resolveMediaUrl(activeMedia)}
                    className="w-full rounded border border-slate-300 bg-white px-2 py-1 font-mono text-[11px] text-slate-600"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard.writeText(resolveMediaUrl(activeMedia));
                      setCopiedId(activeMedia.id);
                      window.setTimeout(() => setCopiedId(null), 1500);
                    }}
                    className="rounded border border-slate-300 bg-white px-2 py-1 text-slate-700 hover:bg-slate-50"
                    title="Copy File URL"
                  >
                    {copiedId === activeMedia.id ? (
                      <CheckCheck size={13} className="text-emerald-600" />
                    ) : (
                      <Copy size={13} />
                    )}
                  </button>
                </div>

                <div className="border-t border-slate-200 pt-2">
                  <button
                    type="button"
                    onClick={() => void handleDeleteSingle(activeMedia.id)}
                    className="text-xs font-semibold text-rose-600 hover:underline"
                  >
                    Delete Permanently
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

