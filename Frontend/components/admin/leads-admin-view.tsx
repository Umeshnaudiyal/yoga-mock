'use client';

import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import {
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Edit3,
  Flame,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Search,
  SlidersHorizontal,
  Snowflake,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import {
  apiRequest,
  BACKEND_API_URL,
  type EnquiryFormOption,
  type EnquiryFormOptionsResponse,
  type LeadCounts,
  type LeadsListResponse,
  type LeadStage,
  type LeadTemperature,
  type StudioBooking,
} from '../../lib/backend-api';
import { AdminStudioShell } from './admin-studio-shell';

type QuickFilter =
  | 'all'
  | 'todayLeads'
  | 'todayFollowUp'
  | 'delayedFollowUp'
  | 'fresh'
  | 'hot'
  | 'warm'
  | 'cold'
  | 'enrolled'
  | 'cancelled';

const LEAD_STAGE_CONFIG: { label: LeadStage; dot: string; pill: string; light: string }[] = [
  { label: 'New Enquiry', dot: 'bg-sky-500', pill: 'bg-sky-600 text-white', light: 'bg-sky-50 text-sky-800' },
  { label: 'In Progress', dot: 'bg-blue-500', pill: 'bg-blue-600 text-white', light: 'bg-blue-50 text-blue-800' },
  { label: 'Follow-Up Pending', dot: 'bg-amber-500', pill: 'bg-amber-600 text-white', light: 'bg-amber-50 text-amber-800' },
  { label: 'Trial Scheduled', dot: 'bg-violet-500', pill: 'bg-violet-600 text-white', light: 'bg-violet-50 text-violet-800' },
  { label: 'Trial Done', dot: 'bg-teal-500', pill: 'bg-teal-600 text-white', light: 'bg-teal-50 text-teal-800' },
  { label: 'Enrolled', dot: 'bg-emerald-600', pill: 'bg-emerald-600 text-white', light: 'bg-emerald-50 text-emerald-800' },
  { label: 'Not Interested', dot: 'bg-slate-500', pill: 'bg-slate-600 text-white', light: 'bg-slate-100 text-slate-700' },
];

const TEMP_BADGE: Record<LeadTemperature, { label: string; cls: string }> = {
  fresh: { label: 'Fresh', cls: 'bg-teal-500 text-white' },
  hot: { label: 'Hot', cls: 'bg-rose-600 text-white' },
  warm: { label: 'Warm', cls: 'bg-amber-500 text-white' },
  cold: { label: 'Cold', cls: 'bg-slate-500 text-white' },
};

const SOURCE_LABELS: Record<string, string> = {
  booking_modal: 'Enquiry Popup',
  contact_page: 'Contact Form',
  course_detail: 'Course Page',
  blog_sidebar: 'Blog Widget',
  dashboard: 'Dashboard',
  manual: 'Manual Entry',
};

const FOLLOWUP_STATUS_OPTIONS = [
  'Interested',
  'Trial Scheduled',
  'Trial Completed',
  'Call Back Later',
  'Call Back Tomorrow',
  'Details Shared on WhatsApp',
  'Not Picked Up',
  'Ringing',
  'Enrolled',
  'Not Interested',
];

function formatDateTime(value?: string | null) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getDelayDays(lead: StudioBooking): number | null {
  if (!lead.nextFollowUpDate) return null;
  if (lead.leadStage === 'Enrolled' || lead.leadStage === 'Not Interested' || lead.status === 'cancelled') {
    return null;
  }
  const next = new Date(lead.nextFollowUpDate);
  if (Number.isNaN(next.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  next.setHours(0, 0, 0, 0);
  const diff = Math.round((today.getTime() - next.getTime()) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : null;
}

function cleanPhoneForWa(phone: string) {
  return phone.replace(/\D/g, '');
}

const EMPTY_COUNTS: LeadCounts = {
  totalLeads: 0,
  todayLeads: 0,
  todayFollowUp: 0,
  delayedFollowUp: 0,
  fresh: 0,
  hot: 0,
  warm: 0,
  cold: 0,
  enrolled: 0,
  cancelled: 0,
};

export function LeadsAdminView() {
  const { data: session } = useSession();
  const accessToken = session?.accessToken;

  const [leads, setLeads] = useState<StudioBooking[]>([]);
  const [counts, setCounts] = useState<LeadCounts>(EMPTY_COUNTS);
  const [facets, setFacets] = useState<{ programs: string[]; locations: string[]; sources: string[] }>({
    programs: [],
    locations: [],
    sources: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Filters & Pagination
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');
  const [selectedProgram, setSelectedProgram] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedStage, setSelectedStage] = useState('');
  const [selectedSource, setSelectedSource] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Row UI controls
  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});
  const [openStageId, setOpenStageId] = useState<string | null>(null);
  const [openActionId, setOpenActionId] = useState<string | null>(null);

  // Follow-up modal
  const [followupLead, setFollowupLead] = useState<StudioBooking | null>(null);
  const [followupStatus, setFollowupStatus] = useState('Interested');
  const [followupRemarks, setFollowupRemarks] = useState('');
  const [followupNextDate, setFollowupNextDate] = useState('');
  const [followupNextTime, setFollowupNextTime] = useState('');
  const [followupStage, setFollowupStage] = useState<LeadStage>('Follow-Up Pending');
  const [followupTemp, setFollowupTemp] = useState<LeadTemperature>('warm');
  const [savingFollowup, setSavingFollowup] = useState(false);

  // Edit modal
  const [editingLead, setEditingLead] = useState<StudioBooking | null>(null);
  const [editForm, setEditForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    programInterest: '',
    preferredLocation: '',
    preferredTiming: '',
    leadTemperature: 'fresh' as LeadTemperature,
    leadStage: 'New Enquiry' as LeadStage,
    status: 'pending' as StudioBooking['status'],
    notes: '',
  });
  const [savingEdit, setSavingEdit] = useState(false);

  // Add manual lead modal
  const [addOpen, setAddOpen] = useState(false);
  const [addForm, setAddForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    programInterest: '1-on-1 Free Trial',
    preferredLocation: 'Live Online (Worldwide)',
    preferredTiming: 'Morning Batch · 6:30 AM IST',
    leadTemperature: 'hot' as LeadTemperature,
    query: '',
  });
  const [savingAdd, setSavingAdd] = useState(false);

  // Enquiry Form Options modal (Program Interest & Preferred Location)
  const [optionsModalOpen, setOptionsModalOpen] = useState(false);
  const [programOptions, setProgramOptions] = useState<EnquiryFormOption[]>([]);
  const [locationOptions, setLocationOptions] = useState<EnquiryFormOption[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [savingOptions, setSavingOptions] = useState(false);

  const openFormOptionsModal = async () => {
    setOptionsModalOpen(true);
    setLoadingOptions(true);
    try {
      const res = await apiRequest<EnquiryFormOptionsResponse>('/bookings/form-options');
      setProgramOptions(res.data.programOptions || []);
      setLocationOptions(res.data.locationOptions || []);
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to load form options.',
      });
    } finally {
      setLoadingOptions(false);
    }
  };

  const handleSaveFormOptions = async (e: FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;
    const cleanPrograms = programOptions
      .map((item) => ({
        value: (item.value || item.label).trim(),
        label: (item.label || item.value).trim(),
        hint: (item.hint || '').trim(),
      }))
      .filter((item) => item.label && item.value);
    const cleanLocations = locationOptions
      .map((item) => ({
        value: (item.value || item.label).trim(),
        label: (item.label || item.value).trim(),
        hint: (item.hint || '').trim(),
      }))
      .filter((item) => item.label && item.value);

    if (cleanPrograms.length === 0 || cleanLocations.length === 0) {
      setNotice({
        type: 'err',
        text: 'Please keep at least one Program Interest and one Preferred Location option.',
      });
      return;
    }

    setSavingOptions(true);
    try {
      const res = await apiRequest<EnquiryFormOptionsResponse>('/bookings/form-options', {
        method: 'PUT',
        accessToken,
        body: {
          programOptions: cleanPrograms,
          locationOptions: cleanLocations,
        },
      });
      setProgramOptions(res.data.programOptions);
      setLocationOptions(res.data.locationOptions);
      setOptionsModalOpen(false);
      setNotice({
        type: 'ok',
        text: 'Updated Program Interest & Preferred Location options on the enquiry form!',
      });
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to save form options.',
      });
    } finally {
      setSavingOptions(false);
    }
  };

  const buildParams = useCallback(() => {
    const params = new URLSearchParams();
    params.set('page', String(page));
    params.set('limit', String(limit));
    if (quickFilter !== 'all') params.set('quickFilter', quickFilter);
    if (selectedProgram) params.set('programInterest', selectedProgram);
    if (selectedLocation) params.set('preferredLocation', selectedLocation);
    if (selectedStage) params.set('leadStage', selectedStage);
    if (selectedSource) params.set('source', selectedSource);
    if (searchTerm.trim()) params.set('search', searchTerm.trim());
    return params;
  }, [page, limit, quickFilter, selectedProgram, selectedLocation, selectedStage, selectedSource, searchTerm]);

  const loadLeads = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const qs = buildParams().toString();
      const res = await apiRequest<LeadsListResponse>(`/bookings/leads?${qs}`, { accessToken });
      setLeads(res.data.items || []);
      setCounts(res.data.counts || EMPTY_COUNTS);
      setFacets(res.data.filters || { programs: [], locations: [], sources: [] });
      setTotalRecords(res.data.pagination?.totalRecords ?? 0);
      setTotalPages(res.data.pagination?.totalPages ?? 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load leads.');
    } finally {
      setLoading(false);
    }
  }, [accessToken, buildParams]);

  useEffect(() => {
    if (!accessToken) return;
    let cancelled = false;
    const qs = buildParams().toString();
    apiRequest<LeadsListResponse>(`/bookings/leads?${qs}`, { accessToken })
      .then((res) => {
        if (cancelled) return;
        setLeads(res.data.items || []);
        setCounts(res.data.counts || EMPTY_COUNTS);
        setFacets(res.data.filters || { programs: [], locations: [], sources: [] });
        setTotalRecords(res.data.pagination?.totalRecords ?? 0);
        setTotalPages(res.data.pagination?.totalPages ?? 1);
        setError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Unable to load leads.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [accessToken, buildParams]);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.lead-stage-dropdown')) setOpenStageId(null);
      if (!target.closest('.lead-action-dropdown')) setOpenActionId(null);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const clearFilters = () => {
    setQuickFilter('all');
    setSelectedProgram('');
    setSelectedLocation('');
    setSelectedStage('');
    setSelectedSource('');
    setSearchTerm('');
    setPage(1);
  };

  const handleStageUpdate = async (leadId: string, leadStage: LeadStage) => {
    if (!accessToken) return;
    setOpenStageId(null);
    try {
      const statusUpdate =
        leadStage === 'Enrolled'
          ? 'confirmed'
          : leadStage === 'Not Interested'
            ? 'cancelled'
            : undefined;
      await apiRequest(`/bookings/leads/${leadId}`, {
        method: 'PATCH',
        accessToken,
        body: { leadStage, ...(statusUpdate ? { status: statusUpdate } : {}) },
      });
      setNotice({ type: 'ok', text: `Stage updated to "${leadStage}".` });
      await loadLeads();
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Stage update failed.' });
    }
  };

  const handleDeleteLead = async (lead: StudioBooking) => {
    if (!accessToken) return;
    if (!window.confirm(`Delete enquiry from "${lead.fullName}"?`)) return;
    setOpenActionId(null);
    try {
      await apiRequest(`/bookings/leads/${lead.id}`, {
        method: 'DELETE',
        accessToken,
      });
      setNotice({ type: 'ok', text: `Removed enquiry from ${lead.fullName}.` });
      await loadLeads();
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Delete failed.' });
    }
  };

  const handleDownloadCsv = async () => {
    if (!accessToken) return;
    try {
      const qs = buildParams().toString();
      const response = await fetch(`${BACKEND_API_URL}/bookings/leads/export/csv?${qs}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!response.ok) throw new Error('CSV export failed.');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vedantyogkulam-leads-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'CSV export failed.' });
    }
  };

  const openFollowupModal = (lead: StudioBooking) => {
    setFollowupLead(lead);
    setFollowupStatus(
      lead.followups?.[lead.followups.length - 1]?.status || 'Interested'
    );
    setFollowupRemarks('');
    setFollowupNextDate(
      lead.nextFollowUpDate ? new Date(lead.nextFollowUpDate).toISOString().slice(0, 10) : ''
    );
    setFollowupNextTime('');
    setFollowupStage(lead.leadStage || 'Follow-Up Pending');
    setFollowupTemp(lead.leadTemperature || 'warm');
  };

  const handleSaveFollowup = async (e: FormEvent) => {
    e.preventDefault();
    if (!accessToken || !followupLead) return;
    setSavingFollowup(true);
    try {
      await apiRequest(`/bookings/leads/${followupLead.id}/followup`, {
        method: 'POST',
        accessToken,
        body: {
          status: followupStatus,
          remarks: followupRemarks.trim(),
          nextFollowUpDate: followupNextDate || null,
          nextFollowUpTime: followupNextTime.trim(),
          leadStage: followupStage,
          leadTemperature: followupTemp,
        },
      });
      setNotice({ type: 'ok', text: `Follow-up logged for ${followupLead.fullName}.` });
      setFollowupLead(null);
      await loadLeads();
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Failed to log follow-up.' });
    } finally {
      setSavingFollowup(false);
    }
  };

  const openEditModal = (lead: StudioBooking) => {
    setEditingLead(lead);
    setEditForm({
      fullName: lead.fullName,
      phone: lead.phone,
      email: lead.email,
      programInterest: lead.programInterest,
      preferredLocation: lead.preferredLocation,
      preferredTiming: lead.preferredTiming,
      leadTemperature: lead.leadTemperature || 'fresh',
      leadStage: lead.leadStage || 'New Enquiry',
      status: lead.status,
      notes: lead.notes || '',
    });
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!accessToken || !editingLead) return;
    setSavingEdit(true);
    try {
      await apiRequest(`/bookings/leads/${editingLead.id}`, {
        method: 'PATCH',
        accessToken,
        body: editForm,
      });
      setNotice({ type: 'ok', text: `Updated lead "${editForm.fullName}".` });
      setEditingLead(null);
      await loadLeads();
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Failed to update lead.' });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleCreateManualLead = async (e: FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;
    setSavingAdd(true);
    try {
      await apiRequest('/bookings', {
        method: 'POST',
        accessToken,
        body: {
          ...addForm,
          source: 'manual',
        },
      });
      setNotice({ type: 'ok', text: `Added new lead "${addForm.fullName}".` });
      setAddOpen(false);
      setAddForm({
        fullName: '',
        phone: '',
        email: '',
        programInterest: '1-on-1 Free Trial',
        preferredLocation: 'Live Online (Worldwide)',
        preferredTiming: 'Morning Batch · 6:30 AM IST',
        leadTemperature: 'hot',
        query: '',
      });
      await loadLeads();
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Failed to add lead.' });
    } finally {
      setSavingAdd(false);
    }
  };

  const statCards: {
    id: QuickFilter;
    title: string;
    count: number;
    icon: typeof Users;
    iconBg: string;
    textCls: string;
  }[] = [
    {
      id: 'all',
      title: 'Total Leads',
      count: counts.totalLeads,
      icon: Users,
      iconBg: 'bg-forest',
      textCls: 'text-forest',
    },
    {
      id: 'todayLeads',
      title: "Today's Leads",
      count: counts.todayLeads,
      icon: Calendar,
      iconBg: 'bg-indigo-600',
      textCls: 'text-indigo-700',
    },
    {
      id: 'todayFollowUp',
      title: "Today's Follow-ups",
      count: counts.todayFollowUp,
      icon: UserCheck,
      iconBg: 'bg-emerald-600',
      textCls: 'text-emerald-700',
    },
    {
      id: 'delayedFollowUp',
      title: 'Delayed Follow-ups',
      count: counts.delayedFollowUp,
      icon: Clock,
      iconBg: 'bg-amber-600',
      textCls: 'text-amber-700',
    },
    {
      id: 'enrolled',
      title: 'Enrolled',
      count: counts.enrolled,
      icon: Check,
      iconBg: 'bg-teal-600',
      textCls: 'text-teal-700',
    },
  ];

  const hasActiveFilters =
    quickFilter !== 'all' ||
    Boolean(selectedProgram || selectedLocation || selectedStage || selectedSource || searchTerm.trim());

  return (
    <AdminStudioShell
      title="Lead Management"
      subtitle="Track every enquiry from the popup, contact page, and course forms with follow-ups, stages & CSV export."
      headerActions={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void openFormOptionsModal()}
            className="inline-flex items-center gap-1.5 rounded-full border border-sage/30 bg-white px-4 py-2 text-xs font-semibold text-forest shadow-2xs transition hover:border-forest hover:bg-sage-pale"
          >
            <SlidersHorizontal size={14} />
            <span>Form Options</span>
          </button>
          <button
            type="button"
            onClick={() => void handleDownloadCsv()}
            className="inline-flex items-center gap-1.5 rounded-full border border-sage/30 bg-white px-4 py-2 text-xs font-semibold text-forest shadow-2xs transition hover:border-forest hover:bg-sage-pale"
          >
            <Download size={14} />
            <span>Export CSV ({totalRecords})</span>
          </button>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#10356b]"
          >
            <Plus size={14} />
            <span>Add Lead</span>
          </button>
        </div>
      }
    >
      {notice && (
        <div
          className={`mb-4 flex items-center justify-between rounded-2xl border px-4 py-3 text-xs font-semibold ${
            notice.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          <span>{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss notice">
            <X size={14} />
          </button>
        </div>
      )}

      {/* 1. Clickable KPI Stat Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          const active = quickFilter === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => {
                setQuickFilter(card.id);
                setPage(1);
              }}
              className={`group flex flex-col items-center rounded-2xl border p-4 text-center transition-all duration-200 ${
                active
                  ? 'border-forest bg-white shadow-[0_12px_30px_rgba(35,59,48,0.12)] ring-2 ring-forest/15'
                  : 'border-sage/20 bg-white/85 shadow-2xs hover:-translate-y-0.5 hover:border-sage/40 hover:bg-white'
              }`}
            >
              <span
                className={`mb-2.5 flex h-10 w-10 items-center justify-center rounded-full text-white shadow-xs transition-transform duration-200 group-hover:scale-110 ${card.iconBg}`}
              >
                <Icon size={18} />
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/55">
                {card.title}
              </span>
              <span className={`mt-1 font-display text-2xl font-bold tabular-nums ${card.textCls}`}>
                {card.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* 2. Dropdown Filters & Quick Pills */}
      <div className="mt-5 rounded-2xl border border-sage/20 bg-white p-4 shadow-2xs">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <select
            value={selectedProgram}
            onChange={(e) => {
              setSelectedProgram(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-sage/25 bg-cream/40 px-3 py-2 text-xs font-medium text-ink focus:border-forest focus:outline-none"
          >
            <option value="">All Programs</option>
            {facets.programs.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            value={selectedLocation}
            onChange={(e) => {
              setSelectedLocation(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-sage/25 bg-cream/40 px-3 py-2 text-xs font-medium text-ink focus:border-forest focus:outline-none"
          >
            <option value="">All Locations</option>
            {facets.locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>

          <select
            value={selectedStage}
            onChange={(e) => {
              setSelectedStage(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-sage/25 bg-cream/40 px-3 py-2 text-xs font-medium text-ink focus:border-forest focus:outline-none"
          >
            <option value="">All Lead Stages</option>
            {LEAD_STAGE_CONFIG.map((s) => (
              <option key={s.label} value={s.label}>
                {s.label}
              </option>
            ))}
          </select>

          <select
            value={selectedSource}
            onChange={(e) => {
              setSelectedSource(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-sage/25 bg-cream/40 px-3 py-2 text-xs font-medium text-ink focus:border-forest focus:outline-none"
          >
            <option value="">All Sources</option>
            {facets.sources.map((src) => (
              <option key={src} value={src}>
                {SOURCE_LABELS[src] || src}
              </option>
            ))}
          </select>
        </div>

        {/* Quick Pills */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-sage/15 pt-3.5">
          {[
            { id: 'all' as const, label: 'All', count: counts.totalLeads, icon: Users },
            { id: 'fresh' as const, label: 'Fresh', count: counts.fresh, icon: Sparkles },
            { id: 'hot' as const, label: 'Hot', count: counts.hot, icon: Flame },
            { id: 'warm' as const, label: 'Warm', count: counts.warm, icon: Sparkles },
            { id: 'cold' as const, label: 'Cold', count: counts.cold, icon: Snowflake },
            { id: 'todayFollowUp' as const, label: 'Today Follow-up', count: counts.todayFollowUp, icon: Calendar },
            { id: 'delayedFollowUp' as const, label: 'Delayed', count: counts.delayedFollowUp, icon: Clock },
            { id: 'enrolled' as const, label: 'Enrolled', count: counts.enrolled, icon: Check },
            { id: 'cancelled' as const, label: 'Not Interested', count: counts.cancelled, icon: XCircle },
          ].map((pill) => {
            const PillIcon = pill.icon;
            const active = quickFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => {
                  setQuickFilter(pill.id);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-forest bg-forest text-white shadow-xs'
                    : 'border-sage/25 bg-white text-ink/75 hover:border-forest/40 hover:bg-sage-pale/40'
                }`}
              >
                <PillIcon size={12} />
                <span>{pill.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-sage-pale text-forest'
                  }`}
                >
                  {pill.count}
                </span>
              </button>
            );
          })}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="ml-auto inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700"
            >
              <X size={12} />
              <span>Clear Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* 3. Search & Entries Bar + Table */}
      <div className="mt-5 overflow-hidden rounded-2xl border border-sage/20 bg-white shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sage/15 bg-cream/40 px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-ink/65">
            <span className="font-semibold uppercase tracking-wider">Show</span>
            <select
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
              className="rounded-lg border border-sage/25 bg-white px-2.5 py-1 text-xs font-semibold text-ink focus:border-forest focus:outline-none"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span>entries</span>
          </div>

          <div className="relative flex w-full max-w-xs items-center">
            <Search size={14} className="pointer-events-none absolute left-3 text-ink/40" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, phone, email, query..."
              className="w-full rounded-xl border border-sage/25 bg-white py-2 pl-8 pr-8 text-xs text-ink placeholder:text-ink/40 focus:border-forest focus:outline-none"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setPage(1);
                }}
                aria-label="Clear search"
                className="absolute right-2.5 text-ink/45 hover:text-ink"
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-ink/60">
            <Loader2 size={18} className="animate-spin text-forest" />
            <span>Loading leads...</span>
          </div>
        ) : error ? (
          <div className="p-8 text-center text-sm text-rose-600">{error}</div>
        ) : leads.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-lg font-semibold text-ink">No leads found</p>
            <p className="mt-1 text-xs text-ink/55">
              Enquiries submitted from the booking modal or contact page will appear here immediately.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse border-t border-sage/20 text-left text-xs">
                <thead className="border-b border-sage/25 bg-sage-pale/65 text-[11px] font-bold uppercase tracking-[0.08em] text-forest">
                  <tr>
                    <th className="border-r border-sage/20 px-4 py-3.5">Lead Details</th>
                    <th className="border-r border-sage/20 px-4 py-3.5">Program &amp; Batch</th>
                    <th className="border-r border-sage/20 px-4 py-3.5">Follow-up</th>
                    <th className="border-r border-sage/20 px-4 py-3.5">Stage</th>
                    <th className="px-4 py-3.5 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sage/20">
                  {leads.map((lead, idx) => {
                    const isExpanded = !collapsedIds[lead.id];
                    const temp = TEMP_BADGE[lead.leadTemperature || 'fresh'];
                    const stageMeta =
                      LEAD_STAGE_CONFIG.find((s) => s.label === (lead.leadStage || 'New Enquiry')) ||
                      LEAD_STAGE_CONFIG[0];
                    const followups = lead.followups || [];
                    const lastFollowup = followups[followups.length - 1] || null;
                    const delayDays = getDelayDays(lead);
                    const waDigits = cleanPhoneForWa(lead.phone);

                    return (
                      <tr
                        key={lead.id}
                        className="align-top transition-colors odd:bg-white even:bg-cream/25 hover:bg-sage-pale/25"
                      >
                        {/* Col 1: Lead Details */}
                        <td className="max-w-[310px] border-r border-sage/20 px-4 py-3.5">
                          <div className="flex items-start gap-2">
                            <span className="mt-0.5 font-mono text-[11px] font-semibold text-ink/45">
                              {(page - 1) * limit + idx + 1}.
                            </span>
                            <div className="min-w-0 flex-1">
                              <button
                                type="button"
                                onClick={() =>
                                  setCollapsedIds((prev) => ({ ...prev, [lead.id]: !prev[lead.id] }))
                                }
                                className="inline-flex items-center gap-1.5 text-left text-sm font-bold text-ink hover:text-forest"
                              >
                                <span className="truncate">{lead.fullName}</span>
                                <ChevronDown
                                  size={14}
                                  className={`shrink-0 text-ink/45 transition-transform ${
                                    isExpanded ? 'rotate-180' : ''
                                  }`}
                                />
                              </button>

                              {isExpanded && (
                                <div className="mt-1.5 space-y-1.5">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${temp.cls}`}>
                                      {temp.label}
                                    </span>
                                    <span className="rounded border border-sage/25 bg-cream px-2 py-0.5 text-[10px] font-semibold text-forest">
                                      {SOURCE_LABELS[lead.source || 'booking_modal'] || lead.source}
                                    </span>
                                  </div>

                                  {lead.phone && (
                                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-blue-700">
                                      <a href={`tel:${lead.phone}`} className="inline-flex items-center gap-1 hover:underline">
                                        <Phone size={12} />
                                        <span>{lead.phone}</span>
                                      </a>
                                      {waDigits && (
                                        <a
                                          href={`https://wa.me/${waDigits}?text=${encodeURIComponent(
                                            `Namaste ${lead.fullName}, thank you for contacting VedantYogkulam regarding ${lead.programInterest}.`
                                          )}`}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 hover:bg-emerald-100"
                                        >
                                          <MessageCircle size={11} />
                                          WhatsApp
                                        </a>
                                      )}
                                    </div>
                                  )}

                                  <div className="flex items-center gap-1 text-xs text-ink/70">
                                    <Mail size={11} className="shrink-0 text-ink/45" />
                                    <a href={`mailto:${lead.email}`} className="truncate hover:underline">
                                      {lead.email}
                                    </a>
                                  </div>

                                  {lead.query && (
                                    <p className="rounded-lg border border-sage/15 bg-cream/60 px-2.5 py-1.5 text-[11px] leading-relaxed text-ink/75">
                                      {lead.query}
                                    </p>
                                  )}

                                  {lead.notes && (
                                    <p className="text-[11px] italic text-forest/80">
                                      Note: {lead.notes}
                                    </p>
                                  )}

                                  <p className="text-[10.5px] text-ink/45">
                                    Created: {formatDateTime(lead.createdAt)}
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Col 2: Program & Batch */}
                        <td className="border-r border-sage/20 px-4 py-3.5">
                          <p className="font-semibold text-ink">{lead.programInterest}</p>
                          <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-ink/65">
                            <MapPin size={11} className="text-coral" />
                            <span>{lead.preferredLocation}</span>
                          </p>
                          <p className="mt-0.5 text-[11px] text-ink/55">{lead.preferredTiming}</p>
                        </td>

                        {/* Col 3: Follow-up */}
                        <td className="max-w-[240px] border-r border-sage/20 px-4 py-3.5">
                          <button
                            type="button"
                            onClick={() => openFollowupModal(lead)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-forest px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#10356b]"
                          >
                            <Calendar size={12} />
                            <span>Follow Up ({followups.length})</span>
                          </button>

                          {lastFollowup ? (
                            <div className="mt-2 space-y-0.5 text-[11px] text-ink/70">
                              <p>
                                Last: <span className="font-semibold text-ink">{formatDateTime(lastFollowup.createdAt)}</span>
                              </p>
                              <p>
                                By: <span className="font-semibold text-forest">{lastFollowup.doneByName}</span>
                              </p>
                              <p>
                                Status: <span className="font-semibold text-blue-700">{lastFollowup.status}</span>
                              </p>
                              {lastFollowup.remarks && (
                                <p className="line-clamp-2 text-ink/60" title={lastFollowup.remarks}>
                                  {lastFollowup.remarks}
                                </p>
                              )}
                            </div>
                          ) : (
                            <p className="mt-2 text-[11px] italic text-ink/45">Follow-up required</p>
                          )}

                          {delayDays !== null && (
                            <span className="mt-1.5 inline-flex items-center gap-1 rounded bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                              <Clock size={10} />
                              Delay: {delayDays} day{delayDays > 1 ? 's' : ''}
                            </span>
                          )}
                        </td>

                        {/* Col 4: Stage */}
                        <td className="border-r border-sage/20 px-4 py-3.5">
                          <div className="lead-stage-dropdown relative inline-block">
                            <button
                              type="button"
                              onClick={() => setOpenStageId(openStageId === lead.id ? null : lead.id)}
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold shadow-2xs transition hover:opacity-90 ${stageMeta.pill}`}
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-white" />
                              <span>{stageMeta.label}</span>
                              <ChevronDown size={12} />
                            </button>

                            {openStageId === lead.id && (
                              <div className="absolute left-0 z-40 mt-1.5 w-44 rounded-xl border border-sage/20 bg-white p-1 shadow-xl">
                                {LEAD_STAGE_CONFIG.map((opt) => (
                                  <button
                                    key={opt.label}
                                    type="button"
                                    onClick={() => void handleStageUpdate(lead.id, opt.label)}
                                    className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                                      lead.leadStage === opt.label
                                        ? `${opt.light} font-semibold`
                                        : 'text-ink/75 hover:bg-cream'
                                    }`}
                                  >
                                    <span className={`h-2 w-2 rounded-full ${opt.dot}`} />
                                    <span className="flex-1">{opt.label}</span>
                                    {lead.leadStage === opt.label && <Check size={12} />}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        </td>

                        {/* Col 5: Action */}
                        <td className="px-4 py-3.5 text-center">
                          <div className="lead-action-dropdown relative inline-block text-left">
                            <button
                              type="button"
                              onClick={() => setOpenActionId(openActionId === lead.id ? null : lead.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-sage/30 bg-white px-3 py-1.5 text-xs font-semibold text-forest shadow-2xs hover:bg-cream"
                            >
                              <span>Action</span>
                              <ChevronDown size={13} />
                            </button>

                            {openActionId === lead.id && (
                              <div className="absolute right-0 z-40 mt-1.5 w-44 rounded-xl border border-sage/20 bg-white p-1 shadow-xl">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenActionId(null);
                                    openFollowupModal(lead);
                                  }}
                                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-ink hover:bg-cream"
                                >
                                  <Calendar size={13} className="text-forest" />
                                  <span>Add Follow-up</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenActionId(null);
                                    openEditModal(lead);
                                  }}
                                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-ink hover:bg-cream"
                                >
                                  <Edit3 size={13} className="text-blue-600" />
                                  <span>Edit &amp; Notes</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleStageUpdate(lead.id, 'Enrolled')}
                                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                                >
                                  <Check size={13} />
                                  <span>Mark Enrolled</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteLead(lead)}
                                  className="mt-1 flex w-full items-center gap-2 rounded-lg border-t border-sage/15 px-2.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                                >
                                  <Trash2 size={13} />
                                  <span>Delete Lead</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="divide-y divide-sage/15 md:hidden">
              {leads.map((lead) => {
                const temp = TEMP_BADGE[lead.leadTemperature || 'fresh'];
                const stageMeta =
                  LEAD_STAGE_CONFIG.find((s) => s.label === (lead.leadStage || 'New Enquiry')) ||
                  LEAD_STAGE_CONFIG[0];
                const delayDays = getDelayDays(lead);
                const followups = lead.followups || [];
                const waDigits = cleanPhoneForWa(lead.phone);

                return (
                  <div key={lead.id} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-bold text-ink">{lead.fullName}</span>
                          <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${temp.cls}`}>
                            {temp.label}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-ink/60">
                          {lead.programInterest} · {lead.preferredLocation}
                        </p>
                      </div>
                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${stageMeta.pill}`}>
                        {stageMeta.label}
                      </span>
                    </div>

                    {lead.phone && (
                      <div className="flex items-center gap-3 text-xs font-semibold text-blue-700">
                        <a href={`tel:${lead.phone}`} className="inline-flex items-center gap-1">
                          <Phone size={12} />
                          {lead.phone}
                        </a>
                        {waDigits && (
                          <a
                            href={`https://wa.me/${waDigits}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-emerald-700"
                          >
                            <MessageCircle size={12} />
                            WhatsApp
                          </a>
                        )}
                      </div>
                    )}

                    {lead.query && (
                      <p className="rounded-lg bg-cream/70 px-3 py-2 text-xs text-ink/75">{lead.query}</p>
                    )}

                    {delayDays !== null && (
                      <p className="text-[11px] font-bold text-rose-600">
                        Delay: {delayDays} day{delayDays > 1 ? 's' : ''} overdue
                      </p>
                    )}

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => openFollowupModal(lead)}
                        className="rounded-lg bg-forest px-2 py-2 text-[11px] font-semibold text-white"
                      >
                        Follow Up ({followups.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(lead)}
                        className="rounded-lg border border-sage/30 bg-white px-2 py-2 text-[11px] font-semibold text-ink"
                      >
                        Edit / Stage
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleStageUpdate(lead.id, 'Enrolled')}
                        className="rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-2 text-[11px] font-semibold text-emerald-700"
                      >
                        Mark Enrolled
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sage/15 bg-cream/40 px-4 py-3 text-xs text-ink/65">
              <p>
                Showing <b>{(page - 1) * limit + 1}</b> to{' '}
                <b>{Math.min(page * limit, totalRecords)}</b> of <b>{totalRecords}</b> leads
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-sage/30 bg-white px-3 py-1.5 font-semibold text-ink disabled:opacity-40"
                >
                  <ChevronLeft size={14} />
                  Previous
                </button>
                <span className="px-2 font-mono font-semibold text-forest">
                  {page} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-sage/30 bg-white px-3 py-1.5 font-semibold text-ink disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Modal 1: Add Follow-up + Timeline */}
      {followupLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-sage/15 pb-3">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">
                  Follow-up · {followupLead.fullName}
                </h2>
                <p className="text-xs text-ink/60">
                  {followupLead.programInterest} · {followupLead.phone || followupLead.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFollowupLead(null)}
                className="rounded-full p-1 text-ink/50 hover:bg-cream hover:text-ink"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveFollowup} className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold text-ink/75">Follow-up Outcome</label>
                  <select
                    value={followupStatus}
                    onChange={(e) => setFollowupStatus(e.target.value)}
                    className="w-full rounded-xl border border-sage/30 px-3 py-2 text-xs font-medium focus:border-forest focus:outline-none"
                  >
                    {FOLLOWUP_STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-semibold text-ink/75">Lead Stage</label>
                  <select
                    value={followupStage}
                    onChange={(e) => setFollowupStage(e.target.value as LeadStage)}
                    className="w-full rounded-xl border border-sage/30 px-3 py-2 text-xs font-medium focus:border-forest focus:outline-none"
                  >
                    {LEAD_STAGE_CONFIG.map((s) => (
                      <option key={s.label} value={s.label}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-semibold text-ink/75">Next Follow-up Date</label>
                  <input
                    type="date"
                    value={followupNextDate}
                    onChange={(e) => setFollowupNextDate(e.target.value)}
                    className="w-full rounded-xl border border-sage/30 px-3 py-2 text-xs focus:border-forest focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-ink/75">Time (optional)</label>
                  <input
                    type="time"
                    value={followupNextTime}
                    onChange={(e) => setFollowupNextTime(e.target.value)}
                    className="w-full rounded-xl border border-sage/30 px-3 py-2 text-xs focus:border-forest focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-ink/75">Temperature</label>
                  <select
                    value={followupTemp}
                    onChange={(e) => setFollowupTemp(e.target.value as LeadTemperature)}
                    className="w-full rounded-xl border border-sage/30 px-3 py-2 text-xs font-medium focus:border-forest focus:outline-none"
                  >
                    <option value="fresh">Fresh</option>
                    <option value="hot">Hot</option>
                    <option value="warm">Warm</option>
                    <option value="cold">Cold</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-ink/75">Remarks</label>
                <textarea
                  rows={3}
                  value={followupRemarks}
                  onChange={(e) => setFollowupRemarks(e.target.value)}
                  placeholder="Summary of call / WhatsApp conversation..."
                  className="w-full rounded-xl border border-sage/30 px-3 py-2 text-xs focus:border-forest focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFollowupLead(null)}
                  className="rounded-xl border border-sage/30 px-4 py-2 font-semibold text-ink/75"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingFollowup}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-forest px-4 py-2 font-semibold text-white disabled:opacity-60"
                >
                  {savingFollowup && <Loader2 size={13} className="animate-spin" />}
                  <span>Save Follow-up</span>
                </button>
              </div>
            </form>

            {/* Follow-up Timeline */}
            {(followupLead.followups || []).length > 0 && (
              <div className="mt-5 border-t border-sage/15 pt-4">
                <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-forest">
                  Follow-up History ({followupLead.followups?.length})
                </p>
                <div className="space-y-2.5">
                  {[...(followupLead.followups || [])].reverse().map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-sage/15 bg-cream/50 px-3 py-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-forest">{item.status}</span>
                        <span className="text-[10.5px] text-ink/50">
                          {formatDateTime(item.createdAt)} · {item.doneByName}
                        </span>
                      </div>
                      {item.remarks && <p className="mt-1 text-ink/75">{item.remarks}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal 2: Edit Lead & Internal Notes */}
      {editingLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-sage/15 pb-3">
              <h2 className="font-display text-lg font-bold text-ink">Edit Lead Details</h2>
              <button
                type="button"
                onClick={() => setEditingLead(null)}
                className="rounded-full p-1 text-ink/50 hover:bg-cream"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold text-ink/75">Full Name</label>
                  <input
                    required
                    value={editForm.fullName}
                    onChange={(e) => setEditForm((f) => ({ ...f, fullName: e.target.value }))}
                    className="w-full rounded-xl border border-sage/30 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-ink/75">Phone</label>
                  <input
                    value={editForm.phone}
                    onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))}
                    className="w-full rounded-xl border border-sage/30 px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-ink/75">Email</label>
                <input
                  type="email"
                  required
                  value={editForm.email}
                  onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))}
                  className="w-full rounded-xl border border-sage/30 px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold text-ink/75">Program Interest</label>
                  <input
                    value={editForm.programInterest}
                    onChange={(e) => setEditForm((f) => ({ ...f, programInterest: e.target.value }))}
                    className="w-full rounded-xl border border-sage/30 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-ink/75">Preferred Location</label>
                  <input
                    value={editForm.preferredLocation}
                    onChange={(e) => setEditForm((f) => ({ ...f, preferredLocation: e.target.value }))}
                    className="w-full rounded-xl border border-sage/30 px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-semibold text-ink/75">Temperature</label>
                  <select
                    value={editForm.leadTemperature}
                    onChange={(e) =>
                      setEditForm((f) => ({ ...f, leadTemperature: e.target.value as LeadTemperature }))
                    }
                    className="w-full rounded-xl border border-sage/30 px-3 py-2"
                  >
                    <option value="fresh">Fresh</option>
                    <option value="hot">Hot</option>
                    <option value="warm">Warm</option>
                    <option value="cold">Cold</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-ink/75">Lead Stage</label>
                  <select
                    value={editForm.leadStage}
                    onChange={(e) =>
                      setEditForm((f) => ({ ...f, leadStage: e.target.value as LeadStage }))
                    }
                    className="w-full rounded-xl border border-sage/30 px-3 py-2"
                  >
                    {LEAD_STAGE_CONFIG.map((s) => (
                      <option key={s.label} value={s.label}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-ink/75">Booking Status</label>
                  <select
                    value={editForm.status}
                    onChange={(e) =>
                      setEditForm((f) => ({ ...f, status: e.target.value as StudioBooking['status'] }))
                    }
                    className="w-full rounded-xl border border-sage/30 px-3 py-2"
                  >
                    <option value="pending">pending</option>
                    <option value="confirmed">confirmed</option>
                    <option value="completed">completed</option>
                    <option value="cancelled">cancelled</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-ink/75">Internal Teacher Notes</label>
                <textarea
                  rows={3}
                  value={editForm.notes}
                  onChange={(e) => setEditForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="Private notes about student goals, batch preference, health considerations..."
                  className="w-full rounded-xl border border-sage/30 px-3 py-2"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingLead(null)}
                  className="rounded-xl border border-sage/30 px-4 py-2 font-semibold text-ink/75"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-forest px-4 py-2 font-semibold text-white disabled:opacity-60"
                >
                  {savingEdit && <Loader2 size={13} className="animate-spin" />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 3: Add Manual Lead */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-sage/15 pb-3">
              <h2 className="font-display text-lg font-bold text-ink">Add Manual Lead</h2>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="rounded-full p-1 text-ink/50 hover:bg-cream"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateManualLead} className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold text-ink/75">Full Name *</label>
                  <input
                    required
                    value={addForm.fullName}
                    onChange={(e) => setAddForm((f) => ({ ...f, fullName: e.target.value }))}
                    className="w-full rounded-xl border border-sage/30 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-ink/75">Phone / WhatsApp</label>
                  <input
                    value={addForm.phone}
                    onChange={(e) => setAddForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl border border-sage/30 px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold text-ink/75">Email *</label>
                  <input
                    type="email"
                    required
                    value={addForm.email}
                    onChange={(e) => setAddForm((f) => ({ ...f, email: e.target.value }))}
                    className="w-full rounded-xl border border-sage/30 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-ink/75">Temperature</label>
                  <select
                    value={addForm.leadTemperature}
                    onChange={(e) =>
                      setAddForm((f) => ({ ...f, leadTemperature: e.target.value as LeadTemperature }))
                    }
                    className="w-full rounded-xl border border-sage/30 px-3 py-2"
                  >
                    <option value="fresh">Fresh</option>
                    <option value="hot">Hot</option>
                    <option value="warm">Warm</option>
                    <option value="cold">Cold</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold text-ink/75">Program Interest</label>
                  <input
                    value={addForm.programInterest}
                    onChange={(e) => setAddForm((f) => ({ ...f, programInterest: e.target.value }))}
                    className="w-full rounded-xl border border-sage/30 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-ink/75">Preferred Location</label>
                  <input
                    value={addForm.preferredLocation}
                    onChange={(e) => setAddForm((f) => ({ ...f, preferredLocation: e.target.value }))}
                    className="w-full rounded-xl border border-sage/30 px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-ink/75">Query / Notes</label>
                <textarea
                  rows={2}
                  value={addForm.query}
                  onChange={(e) => setAddForm((f) => ({ ...f, query: e.target.value }))}
                  className="w-full rounded-xl border border-sage/30 px-3 py-2"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="rounded-xl border border-sage/30 px-4 py-2 font-semibold text-ink/75"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingAdd}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-forest px-4 py-2 font-semibold text-white disabled:opacity-60"
                >
                  {savingAdd && <Loader2 size={13} className="animate-spin" />}
                  <span>Create Lead</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 4: Manage Enquiry Form Options (Program Interest & Preferred Location) */}
      {optionsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-sage/15 pb-3">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">
                  Enquiry Form Dropdown Options
                </h2>
                <p className="text-xs text-ink/60">
                  Add, edit, or remove Program Interest &amp; Preferred Location options shown in
                  the enquiry modal.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOptionsModalOpen(false)}
                className="rounded-full p-1 text-ink/50 hover:bg-cream"
              >
                <X size={18} />
              </button>
            </div>

            {loadingOptions ? (
              <div className="flex items-center justify-center gap-2 py-12 text-xs text-ink/60">
                <Loader2 size={16} className="animate-spin text-forest" />
                <span>Loading form options...</span>
              </div>
            ) : (
              <form onSubmit={handleSaveFormOptions} className="mt-4 space-y-6 text-xs">
                {/* Program Interest Options */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-forest">
                      Program Interest Options ({programOptions.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        setProgramOptions((prev) => [
                          ...prev,
                          { label: '', value: '', hint: '' },
                        ])
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-sage-pale px-2.5 py-1 font-semibold text-forest hover:bg-forest hover:text-white"
                    >
                      <Plus size={12} />
                      <span>Add Program</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    {programOptions.map((item, idx) => (
                      <div
                        key={`prog-${idx}`}
                        className="grid grid-cols-1 gap-2 rounded-xl border border-sage/20 bg-cream/40 p-2.5 sm:grid-cols-[1fr_1fr_1fr_auto]"
                      >
                        <input
                          required
                          placeholder="Display Label (e.g. 1-on-1 Trial)"
                          value={item.label}
                          onChange={(e) => {
                            const val = e.target.value;
                            setProgramOptions((prev) =>
                              prev.map((row, i) =>
                                i === idx
                                  ? { ...row, label: val, value: row.value || val }
                                  : row
                              )
                            );
                          }}
                          className="rounded-lg border border-sage/25 bg-white px-2.5 py-1.5 text-xs"
                        />
                        <input
                          required
                          placeholder="Saved Value (e.g. 1-on-1 Free Trial)"
                          value={item.value}
                          onChange={(e) => {
                            const val = e.target.value;
                            setProgramOptions((prev) =>
                              prev.map((row, i) => (i === idx ? { ...row, value: val } : row))
                            );
                          }}
                          className="rounded-lg border border-sage/25 bg-white px-2.5 py-1.5 text-xs"
                        />
                        <input
                          placeholder="Short Hint (optional)"
                          value={item.hint || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setProgramOptions((prev) =>
                              prev.map((row, i) => (i === idx ? { ...row, hint: val } : row))
                            );
                          }}
                          className="rounded-lg border border-sage/25 bg-white px-2.5 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setProgramOptions((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label="Remove program option"
                          className="inline-flex items-center justify-center rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-rose-600 hover:bg-rose-600 hover:text-white"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Preferred Location Options */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-forest">
                      Preferred Location Options ({locationOptions.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        setLocationOptions((prev) => [
                          ...prev,
                          { label: '', value: '', hint: '' },
                        ])
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-sage-pale px-2.5 py-1 font-semibold text-forest hover:bg-forest hover:text-white"
                    >
                      <Plus size={12} />
                      <span>Add Location</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    {locationOptions.map((item, idx) => (
                      <div
                        key={`loc-${idx}`}
                        className="grid grid-cols-1 gap-2 rounded-xl border border-sage/20 bg-cream/40 p-2.5 sm:grid-cols-[1fr_1fr_1fr_auto]"
                      >
                        <input
                          required
                          placeholder="Display Label (e.g. Live Online)"
                          value={item.label}
                          onChange={(e) => {
                            const val = e.target.value;
                            setLocationOptions((prev) =>
                              prev.map((row, i) =>
                                i === idx
                                  ? { ...row, label: val, value: row.value || val }
                                  : row
                              )
                            );
                          }}
                          className="rounded-lg border border-sage/25 bg-white px-2.5 py-1.5 text-xs"
                        />
                        <input
                          required
                          placeholder="Saved Value (e.g. Live Online)"
                          value={item.value}
                          onChange={(e) => {
                            const val = e.target.value;
                            setLocationOptions((prev) =>
                              prev.map((row, i) => (i === idx ? { ...row, value: val } : row))
                            );
                          }}
                          className="rounded-lg border border-sage/25 bg-white px-2.5 py-1.5 text-xs"
                        />
                        <input
                          placeholder="Short Hint (optional)"
                          value={item.hint || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setLocationOptions((prev) =>
                              prev.map((row, i) => (i === idx ? { ...row, hint: val } : row))
                            );
                          }}
                          className="rounded-lg border border-sage/25 bg-white px-2.5 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setLocationOptions((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label="Remove location option"
                          className="inline-flex items-center justify-center rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-rose-600 hover:bg-rose-600 hover:text-white"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-2 border-t border-sage/15 pt-3">
                  <button
                    type="button"
                    onClick={() => setOptionsModalOpen(false)}
                    className="rounded-xl border border-sage/30 px-4 py-2 font-semibold text-ink/75"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingOptions}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-forest px-5 py-2 font-semibold text-white disabled:opacity-60"
                  >
                    {savingOptions && <Loader2 size={13} className="animate-spin" />}
                    <span>Save Options</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </AdminStudioShell>
  );
}

