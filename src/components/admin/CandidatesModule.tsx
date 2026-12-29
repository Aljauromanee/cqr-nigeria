import { useCallback, useEffect, useState } from 'react';
import { Download, Eye, Search, Trash2, X } from 'lucide-react';
import { apiRequest, formatDate } from '../../lib/api.ts';
import type { Candidate, CandidateStatus } from '../../types/cqrn.ts';
import { NIGERIAN_STATES } from '../../types/cqrn.ts';
import { useSite } from '../../context/SiteContext.tsx';

function statusBadgeClass(status: CandidateStatus): string {
  if (status === 'Approved') return 'text-[#15803D] bg-[#F0FDF4] border-[#16A34A]/25';
  if (status === 'Rejected') return 'text-[#B91C1C] bg-[#FEF2F2] border-[#DC2626]/25';
  return 'text-[#B45309] bg-[#FFFBEB] border-[#D97706]/25';
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export function CandidatesModule({ onDataChange }: { onDataChange: () => void }) {
  const { toast } = useSite();
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState<Candidate | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const loadCandidates = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (stateFilter) params.set('state', stateFilter);
      if (statusFilter) params.set('status', statusFilter);
      const data = await apiRequest<{ candidates: Candidate[] }>(
        `/api/candidates?${params.toString()}`,
        {},
        true,
      );
      setCandidates(data.candidates);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to load candidates.', 'error');
    } finally {
      setLoading(false);
    }
  }, [q, stateFilter, statusFilter, toast]);

  useEffect(() => {
    void loadCandidates();
  }, [loadCandidates]);

  async function updateStatus(id: string, status: CandidateStatus, notes?: string) {
    setSaving(true);
    try {
      const data = await apiRequest<{ candidate: Candidate }>(
        `/api/candidates/${id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ status, reviewNotes: notes }),
        },
        true,
      );
      setCandidates((prev) => prev.map((c) => (c.id === id ? data.candidate : c)));
      if (selected?.id === id) setSelected(data.candidate);
      onDataChange();
      toast(`Candidate marked as ${status}.`, 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to update candidate.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function deleteCandidate(id: string) {
    try {
      await apiRequest(`/api/candidates/${id}`, { method: 'DELETE' }, true);
      setCandidates((prev) => prev.filter((c) => c.id !== id));
      if (selected?.id === id) setSelected(null);
      onDataChange();
      toast('Candidate record deleted.', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to delete candidate.', 'error');
    }
  }

  function exportCsv() {
    if (candidates.length === 0) {
      toast('No candidate records to export.', 'info');
      return;
    }
    const headers = [
      'Reference Number',
      'Full Name',
      'Gender',
      'Date of Birth',
      'Nationality',
      'State of Origin',
      'LGA',
      'Phone',
      'Email',
      'Guardian Name',
      'Guardian Phone',
      'Institution',
      'Institution State',
      'Teacher Name',
      'Memorization Status',
      'Years of Learning',
      'Status',
      'Submitted Date',
    ];
    const rows = candidates.map((c) =>
      [
        c.referenceNumber,
        c.fullName,
        c.gender,
        c.dateOfBirth,
        c.nationality,
        c.stateOfOrigin,
        c.lga,
        c.phoneNumber,
        c.email,
        c.guardianName,
        c.guardianPhone,
        c.institutionName,
        c.institutionState,
        c.teacherName,
        c.memorizationStatus,
        c.yearsOfLearning,
        c.status,
        c.createdAt,
      ]
        .map(escapeCsvCell)
        .join(','),
    );
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cqrn-candidates-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#07346B]">Candidate Management</h2>
          <p className="text-sm text-[#687586]">
            Review, approve, reject, filter, and export candidate registration records.
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-[#0756A5]/25 bg-white px-4 py-2 text-xs font-semibold text-[#07346B] hover:bg-[#EAF4FF] shrink-0"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#0756A5]/12 bg-white p-4 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#687586]" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, ref, email..."
            className="w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] py-2 pl-9 pr-3 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={stateFilter}
          onChange={(e) => setStateFilter(e.target.value)}
          className="rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
        >
          <option value="">All States</option>
          {NIGERIAN_STATES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-[#0756A5]/12 bg-white">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#687586]">Loading candidates...</div>
        ) : candidates.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-display text-base font-semibold text-[#07346B]">
              No candidate registrations found
            </p>
            <p className="mt-1 text-sm text-[#687586]">
              Registrations submitted on /register will appear here automatically.
            </p>
          </div>
        ) : (
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#0756A5]/10 bg-[#F7FAFD] text-xs font-semibold text-[#687586]">
                <th className="px-4 py-3">Reference</th>
                <th className="px-4 py-3">Full Name</th>
                <th className="px-4 py-3">State</th>
                <th className="px-4 py-3">Institution</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Submitted</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0756A5]/10">
              {candidates.map((c) => (
                <tr key={c.id} className="hover:bg-[#F7FAFD]">
                  <td className="px-4 py-3 font-mono text-xs text-[#07346B] tabular-nums">
                    {c.referenceNumber}
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#202B3C]">{c.fullName}</td>
                  <td className="px-4 py-3 text-[#687586]">{c.stateOfOrigin}</td>
                  <td className="px-4 py-3 text-[#687586] max-w-[180px] truncate">
                    {c.institutionName}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded border px-2 py-0.5 text-xs font-semibold ${statusBadgeClass(c.status)}`}
                    >
                      {c.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#687586] tabular-nums">
                    {formatDate(c.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelected(c);
                          setReviewNotes(c.reviewNotes || '');
                        }}
                        className="rounded border border-[#0756A5]/20 p-1.5 text-[#07346B] hover:bg-[#EAF4FF]"
                        title="View details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteCandidate(c.id)}
                        className="rounded border border-[#DC2626]/20 p-1.5 text-[#DC2626] hover:bg-[#FEF2F2]"
                        title="Delete record"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Candidate Detail Modal */}
      {selected ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 sm:p-8 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#0756A5]/10 pb-4">
              <div>
                <p className="font-mono text-xs text-[#0756A5]">{selected.referenceNumber}</p>
                <h3 className="mt-1 font-display text-xl font-bold text-[#07346B]">
                  {selected.fullName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-[#687586] hover:bg-[#F7FAFD]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 text-sm">
              {selected.passportPhotoUrl ? (
                <div className="sm:col-span-2 flex items-center gap-4">
                  <img
                    src={selected.passportPhotoUrl}
                    alt={`${selected.fullName} passport`}
                    className="h-24 w-24 rounded-lg border border-[#0756A5]/15 object-cover"
                  />
                  {selected.supportingDocUrl ? (
                    <a
                      href={selected.supportingDocUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-[#0756A5]/25 px-3 py-2 text-xs font-semibold text-[#0756A5] hover:bg-[#EAF4FF]"
                    >
                      Open Supporting Document ({selected.supportingDocName || 'File'})
                    </a>
                  ) : null}
                </div>
              ) : selected.supportingDocUrl ? (
                <div className="sm:col-span-2">
                  <a
                    href={selected.supportingDocUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-[#0756A5]/25 px-3 py-2 text-xs font-semibold text-[#0756A5] hover:bg-[#EAF4FF]"
                  >
                    Open Supporting Document ({selected.supportingDocName || 'File'})
                  </a>
                </div>
              ) : null}

              <div>
                <p className="text-xs text-[#687586]">Gender / Date of Birth</p>
                <p className="font-medium text-[#202B3C]">
                  {selected.gender} · {selected.dateOfBirth}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#687586]">Nationality</p>
                <p className="font-medium text-[#202B3C]">{selected.nationality}</p>
              </div>
              <div>
                <p className="text-xs text-[#687586]">State / LGA</p>
                <p className="font-medium text-[#202B3C]">
                  {selected.stateOfOrigin} · {selected.lga}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#687586]">Phone / Email</p>
                <p className="font-medium text-[#202B3C] break-all">
                  {selected.phoneNumber} · {selected.email}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-[#687586]">Residential Address</p>
                <p className="font-medium text-[#202B3C]">{selected.residentialAddress}</p>
              </div>
              <div>
                <p className="text-xs text-[#687586]">Parent / Guardian</p>
                <p className="font-medium text-[#202B3C]">
                  {selected.guardianName || '—'} {selected.guardianPhone ? `(${selected.guardianPhone})` : ''}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#687586]">Teacher’s Name</p>
                <p className="font-medium text-[#202B3C]">{selected.teacherName}</p>
              </div>
              <div>
                <p className="text-xs text-[#687586]">Institution</p>
                <p className="font-medium text-[#202B3C]">
                  {selected.institutionName} ({selected.institutionState})
                </p>
              </div>
              <div>
                <p className="text-xs text-[#687586]">Memorization / Years</p>
                <p className="font-medium text-[#202B3C]">
                  {selected.memorizationStatus} · {selected.yearsOfLearning} yrs
                </p>
              </div>
              {selected.additionalInfo ? (
                <div className="sm:col-span-2">
                  <p className="text-xs text-[#687586]">Additional Information</p>
                  <p className="text-[#202B3C]">{selected.additionalInfo}</p>
                </div>
              ) : null}
            </div>

            <div className="mt-6 border-t border-[#0756A5]/10 pt-5">
              <label htmlFor="review-notes" className="block text-xs font-semibold text-[#687586]">
                Review Notes (internal)
              </label>
              <textarea
                id="review-notes"
                rows={2}
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
              />

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void updateStatus(selected.id, 'Approved', reviewNotes)}
                  className="rounded-lg bg-[#15803D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] disabled:opacity-60"
                >
                  Approve Application
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void updateStatus(selected.id, 'Pending', reviewNotes)}
                  className="rounded-lg border border-[#D97706]/40 bg-[#FFFBEB] px-4 py-2 text-xs font-semibold text-[#B45309] hover:bg-[#FEF3C7] disabled:opacity-60"
                >
                  Set Pending
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void updateStatus(selected.id, 'Rejected', reviewNotes)}
                  className="rounded-lg bg-[#DC2626] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-60"
                >
                  Reject Application
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
