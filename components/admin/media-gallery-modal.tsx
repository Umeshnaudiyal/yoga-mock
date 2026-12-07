'use client';

import { type ChangeEvent, type DragEvent, useCallback, useEffect, useRef, useState } from 'react';
import { useSession } from 'next-auth/react';
import {
  AlertCircle,
  Check,
  CheckCheck,
  Copy,
  Image as ImageIcon,
  Loader2,
  Search,
  Trash2,
  Upload,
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

interface MediaGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (media: MediaAsset) => void;
  targetType?: 'featured' | 'editor';
}

/** WordPress-style modal backed by the separate MongoDB Media Gallery collection. */
export function MediaGalleryModal({
  isOpen,
  onClose,
  onSelect,
  targetType = 'featured',
}: MediaGalleryModalProps) {
  const { data: session } = useSession();
  const accessToken = session?.accessToken;

  const [activeTab, setActiveTab] = useState<'library' | 'upload'>('library');
  const [mediaList, setMediaList] = useState<MediaAsset[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);

  const [search, setSearch] = useState('');
  const [selectedMedia, setSelectedMedia] = useState<MediaAsset | null>(null);
  const [altText, setAltText] = useState('');
  const [titleText, setTitleText] = useState('');
  const [captionText, setCaptionText] = useState('');
  const [descText, setDescText] = useState('');
  const [savingDetails, setSavingDetails] = useState(false);
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const saveTimeoutRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const applySelected = useCallback((item: MediaAsset) => {
    setSelectedMedia(item);
    setAltText(item.alt || item.name || '');
    setTitleText(item.name || '');
    setCaptionText(item.caption || '');
    setDescText(item.description || '');
  }, []);

  const loadMedia = useCallback(
    async (pageNum = 1, append = false, queryText = '') => {
      try {
        if (append) setLoadingMore(true);
        else setLoading(true);

        const params = new URLSearchParams({
          page: String(pageNum),
          limit: '40',
          search: queryText.trim(),
        });

        const res = await apiRequest<MediaListResponse>(`/media?${params.toString()}`, {
          accessToken,
        });

        const incoming = res.data.items || [];
        setTotal(res.data.total || 0);
        setHasMore(Boolean(res.data.hasMore));

        if (append) {
          setMediaList((prev) => {
            const seen = new Set(prev.map((m) => m.id));
            return [...prev, ...incoming.filter((m) => !seen.has(m.id))];
          });
        } else {
          setMediaList(incoming);
          if (incoming.length > 0) {
            applySelected(incoming[0]);
          }
        }
      } catch (error) {
        console.error('Failed to load gallery media:', error);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [accessToken, applySelected]
  );

  useEffect(() => {
    if (!isOpen) return;
    setPage(1);
    void loadMedia(1, false, search);
  }, [isOpen, search, loadMedia]);

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current !== null) {
        window.clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  const queueMetadataSave = (fields: Partial<Pick<MediaAsset, 'name' | 'alt' | 'caption' | 'description'>>) => {
    if (!selectedMedia) return;
    const targetId = selectedMedia.id;

    if (saveTimeoutRef.current !== null) {
      window.clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = window.setTimeout(async () => {
      try {
        setSavingDetails(true);
        const res = await apiRequest<{ item: MediaAsset }>(`/media/${targetId}`, {
          method: 'PUT',
          accessToken,
          body: fields,
        });
        setMediaList((prev) =>
          prev.map((item) => (item.id === targetId ? res.data.item : item))
        );
        setSelectedMedia(res.data.item);
      } catch (err) {
        console.error('Failed updating attachment metadata:', err);
      } finally {
        setSavingDetails(false);
      }
    }, 500);
  };

  const handleFilesUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const errs: string[] = [];
    const validFiles: File[] = [];
    for (const file of Array.from(fileList)) {
      if (!file.type.startsWith('image/')) {
        errs.push(`"${file.name}" is not a supported image format.`);
        continue;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        errs.push(`"${file.name}" exceeds the 1 MB maximum image size.`);
        continue;
      }
      validFiles.push(file);
    }

    setUploadErrors(errs);
    if (validFiles.length === 0) return;

    setUploading(true);
    let newestUploaded: MediaAsset | null = null;

    for (const file of validFiles) {
      try {
        const created = await uploadMediaFile(file, accessToken);
        newestUploaded = created;
        setMediaList((prev) => [created, ...prev]);
        setTotal((prev) => prev + 1);
      } catch (err) {
        setUploadErrors((prev) => [
          ...prev,
          err instanceof Error ? err.message : `Failed to upload "${file.name}"`,
        ]);
      }
    }

    setUploading(false);
    if (newestUploaded) {
      applySelected(newestUploaded);
      setActiveTab('library');
    }
  };

  const handleDeleteSelected = async () => {
    if (!selectedMedia || deleting) return;
    setDeleting(true);
    try {
      await apiRequest(`/media/${selectedMedia.id}`, {
        method: 'DELETE',
        accessToken,
      });
      const remaining = mediaList.filter((m) => m.id !== selectedMedia.id);
      setMediaList(remaining);
      setTotal((prev) => Math.max(0, prev - 1));
      setSelectedMedia(remaining[0] || null);
      if (remaining[0]) applySelected(remaining[0]);
    } catch (err) {
      setUploadErrors([err instanceof Error ? err.message : 'Unable to delete media item.']);
    } finally {
      setDeleting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs sm:p-5">
      <div className="flex h-[88vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-slate-300 bg-white shadow-2xl">
        {/* Top Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-[#f6f7f7] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2271b1]/10 text-[#2271b1]">
              <ImageIcon size={16} />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                {targetType === 'featured'
                  ? 'Select Featured Image (Media Gallery)'
                  : 'Insert Media into Yoga Article'}
              </h2>
              <p className="text-[11px] text-slate-500">
                Images are stored in the central Media Gallery and linked by reference.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900"
            aria-label="Close Media Gallery"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 pt-2">
          <div className="flex items-center gap-4 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab('upload')}
              className={`border-b-2 pb-2 transition ${
                activeTab === 'upload'
                  ? 'border-[#2271b1] text-[#2271b1]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Upload Files
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('library')}
              className={`border-b-2 pb-2 transition ${
                activeTab === 'library'
                  ? 'border-[#2271b1] text-[#2271b1]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Media Library ({total})
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex min-h-0 flex-1 overflow-hidden">
          {activeTab === 'upload' ? (
            <div className="flex flex-1 flex-col items-center justify-center p-6">
              <div
                onDragOver={(e: DragEvent<HTMLDivElement>) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e: DragEvent<HTMLDivElement>) => {
                  e.preventDefault();
                  setIsDragging(false);
                  void handleFilesUpload(e.dataTransfer.files);
                }}
                className={`flex w-full max-w-xl flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 text-center transition ${
                  isDragging
                    ? 'border-[#2271b1] bg-blue-50/70'
                    : 'border-slate-300 bg-slate-50/70 hover:border-slate-400'
                }`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#2271b1] shadow-xs">
                  {uploading ? <Loader2 size={22} className="animate-spin" /> : <Upload size={22} />}
                </div>
                <p className="mt-3 text-sm font-semibold text-slate-800">
                  {uploading ? 'Uploading to Yoga Media Gallery...' : 'Drop images here to upload'}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  WebP, JPG, PNG, AVIF, GIF or SVG · Maximum file size 1 MB
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept={ACCEPTED_TYPES}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    void handleFilesUpload(e.target.files);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-4 rounded-md border border-[#2271b1] bg-white px-4 py-2 text-xs font-semibold text-[#2271b1] transition hover:bg-blue-50 disabled:opacity-50"
                >
                  Select Files from Device
                </button>

                {uploadErrors.length > 0 && (
                  <div className="mt-4 w-full space-y-1 rounded-lg border border-rose-200 bg-rose-50 p-3 text-left text-xs text-rose-700">
                    {uploadErrors.map((err, idx) => (
                      <p key={idx} className="flex items-start gap-1.5">
                        <AlertCircle size={13} className="mt-0.5 shrink-0" />
                        <span>{err}</span>
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col md:flex-row">
              {/* Left Thumbnail Grid */}
              <div className="flex min-h-0 flex-1 flex-col border-r border-slate-200 bg-white">
                <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-2.5">
                  <div className="relative w-full max-w-xs">
                    <Search
                      size={13}
                      className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search media by title or alt..."
                      className="w-full rounded border border-slate-300 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-800 outline-none focus:border-[#2271b1] focus:bg-white"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('upload')}
                    className="shrink-0 rounded border border-slate-300 bg-[#f6f7f7] px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    + Upload New
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                  {loading ? (
                    <div className="flex h-48 items-center justify-center gap-2 text-xs text-slate-500">
                      <Loader2 size={16} className="animate-spin text-[#2271b1]" />
                      Loading media assets...
                    </div>
                  ) : mediaList.length === 0 ? (
                    <div className="flex h-48 flex-col items-center justify-center gap-2 text-center text-xs text-slate-500">
                      <ImageIcon size={24} className="text-slate-300" />
                      <p>No images matched your search.</p>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-5">
                        {mediaList.map((item) => {
                          const active = selectedMedia?.id === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => applySelected(item)}
                              className={`group relative aspect-square overflow-hidden rounded border bg-slate-100 text-left transition ${
                                active
                                  ? 'border-[#2271b1] ring-2 ring-[#2271b1]'
                                  : 'border-slate-200 hover:border-[#2271b1]'
                              }`}
                            >
                              <img
                                src={resolveMediaUrl(item)}
                                alt={item.alt || item.name}
                                className="h-full w-full object-cover"
                              />
                              {active && (
                                <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded bg-[#2271b1] text-white shadow-xs">
                                  <Check size={12} strokeWidth={3} />
                                </span>
                              )}
                              {item.alt && (
                                <span className="absolute bottom-1 left-1 rounded bg-black/70 px-1 py-0.5 text-[9px] font-bold text-white">
                                  ALT
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {hasMore && (
                        <div className="mt-4 flex justify-center">
                          <button
                            type="button"
                            disabled={loadingMore}
                            onClick={() => {
                              const next = page + 1;
                              setPage(next);
                              void loadMedia(next, true, search);
                            }}
                            className="rounded border border-slate-300 bg-[#f6f7f7] px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                          >
                            {loadingMore ? 'Loading...' : 'Load More Media'}
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Right Attachment Inspector */}
              <div className="flex w-full shrink-0 flex-col justify-between overflow-y-auto bg-[#f6f7f7] p-4 md:w-72 lg:w-80">
                {selectedMedia ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                        Attachment Details
                      </p>
                      {savingDetails && (
                        <span className="text-[10px] font-semibold text-[#2271b1]">Saving...</span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 rounded border border-slate-200 bg-white p-2">
                      <img
                        src={resolveMediaUrl(selectedMedia)}
                        alt={selectedMedia.alt || selectedMedia.name}
                        className="h-16 w-16 shrink-0 rounded object-cover"
                      />
                      <div className="min-w-0 flex-1 text-[11px] text-slate-600">
                        <p className="truncate font-bold text-slate-900">{selectedMedia.name}</p>
                        <p className="mt-0.5">{selectedMedia.sizeLabel}</p>
                        <button
                          type="button"
                          onClick={handleDeleteSelected}
                          disabled={deleting}
                          className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:underline disabled:opacity-50"
                        >
                          <Trash2 size={11} />
                          {deleting ? 'Deleting...' : 'Delete Permanently'}
                        </button>
                      </div>
                    </div>

                    <label className="block space-y-1">
                      <span className="block text-[11px] font-semibold text-slate-700">
                        Alt Text (SEO)
                      </span>
                      <input
                        type="text"
                        value={altText}
                        onChange={(e) => {
                          setAltText(e.target.value);
                          queueMetadataSave({ alt: e.target.value });
                        }}
                        className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-[#2271b1]"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="block text-[11px] font-semibold text-slate-700">Title</span>
                      <input
                        type="text"
                        value={titleText}
                        onChange={(e) => {
                          setTitleText(e.target.value);
                          queueMetadataSave({ name: e.target.value });
                        }}
                        className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-[#2271b1]"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="block text-[11px] font-semibold text-slate-700">Caption</span>
                      <textarea
                        rows={2}
                        value={captionText}
                        onChange={(e) => {
                          setCaptionText(e.target.value);
                          queueMetadataSave({ caption: e.target.value });
                        }}
                        className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-[#2271b1]"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="block text-[11px] font-semibold text-slate-700">
                        Description
                      </span>
                      <textarea
                        rows={2}
                        value={descText}
                        onChange={(e) => {
                          setDescText(e.target.value);
                          queueMetadataSave({ description: e.target.value });
                        }}
                        className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-[#2271b1]"
                      />
                    </label>

                    <div className="flex items-center gap-1.5">
                      <input
                        readOnly
                        value={resolveMediaUrl(selectedMedia)}
                        className="w-full rounded border border-slate-300 bg-slate-100 px-2 py-1 text-[11px] font-mono text-slate-600"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard.writeText(resolveMediaUrl(selectedMedia));
                          setCopied(true);
                          window.setTimeout(() => setCopied(false), 1500);
                        }}
                        className="shrink-0 rounded border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        title="Copy URL"
                      >
                        {copied ? <CheckCheck size={13} className="text-emerald-600" /> : <Copy size={13} />}
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">Select an image to view or edit details.</p>
                )}

                <div className="mt-4 border-t border-slate-200 pt-3">
                  <button
                    type="button"
                    disabled={!selectedMedia}
                    onClick={() => {
                      if (!selectedMedia) return;
                      onSelect(selectedMedia);
                      onClose();
                    }}
                    className="w-full rounded-md bg-[#2271b1] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#135e96] disabled:opacity-45"
                  >
                    {targetType === 'featured' ? 'Set Featured Image' : 'Insert Into Article'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

