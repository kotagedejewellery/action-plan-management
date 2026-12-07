"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { leaderReviewForm, leaderReviewResults } from "@/application/leader-reviews";
import { LEADER_REVIEW_MAX_SCORE, LEADER_REVIEW_MIN_REVIEWERS, type Division, type LeaderReviewSession, type SafeUser } from "@/domain/models";
import { useFeedback } from "./feedback";
import { ChevronDown } from "./icons";
import { ConfirmDialog, DialogFrame, PageHeading } from "./workspace-ui";

export type LeaderReviewFormData = NonNullable<Awaited<ReturnType<typeof leaderReviewForm>>>;
export type LeaderReviewResultsData = Awaited<ReturnType<typeof leaderReviewResults>>;

export const DEFAULT_LEADER_REVIEW_CRITERIA = ["Ketepatan data", "Analisis masalah", "Rencana tindak lanjut", "Kepemimpinan & tanggung jawab", "Penyampaian & waktu", "Tanya jawab"];
const SCORES = Array.from({ length: LEADER_REVIEW_MAX_SCORE }, (_, index) => index + 1);
const field = "mt-2 block w-full rounded-xl border bg-white px-3 text-sm font-normal text-[#173c3a]";
const secondaryButton = "min-h-11 rounded-xl border bg-white px-4 text-sm font-semibold text-[#176d69] hover:bg-[#f1f5f4] disabled:opacity-60";
const primaryButton = "min-h-11 rounded-xl bg-[#137d79] px-4 text-sm font-semibold text-white hover:bg-[#0e6865] disabled:opacity-60";
const scoreFormat = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const formatScore = (value: number | null) => value === null ? "—" : scoreFormat.format(value);

async function requestJson<T>(url: string, init: RequestInit, fallback: string): Promise<T> {
  const response = await fetch(url, { ...init, headers: { "content-type": "application/json" } });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error ?? fallback);
  return body as T;
}

function Progress({ value, label }: { value: number; label: string }) {
  return <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} className="h-1.5 overflow-hidden rounded-full bg-[#e4ecea]"><div className="h-full rounded-full bg-[#137d79] transition-[width] duration-200 ease-out motion-reduce:transition-none" style={{ width: `${value}%` }} /></div>;
}

function SessionStatus({ status }: { status: LeaderReviewSession["status"] }) {
  const open = status === "open";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${open ? "bg-[#dff3e6] text-[#206b43]" : "bg-[#eef2f1] text-[#516967]"}`}>{open ? "Dibuka" : "Ditutup"}</span>;
}

export function LeaderReviewEmpty({ title, text }: { title: string; text: string }) {
  return <section><PageHeading title="Penilaian Leader" description="Penilaian presentasi antar-leader per sesi." /><div className="mt-8 rounded-2xl border bg-white p-6"><h2 className="text-lg font-semibold text-[#173c3a]">{title}</h2><p className="mt-1.5 max-w-2xl text-sm leading-6 text-[#516967]">{text}</p></div></section>;
}

export function LeaderReviewFormWorkspace({ form }: { form: LeaderReviewFormData }) {
  const { notify } = useFeedback();
  const [targets, setTargets] = useState(form.targets);
  const [selectedId, setSelectedId] = useState(() => (form.targets.find((target) => !target.review) ?? form.targets[0])?.id ?? "");
  const selected = targets.find((target) => target.id === selectedId);
  const [scores, setScores] = useState<number[]>(() => selected?.review?.scores ?? form.session.criteria.map(() => 0));
  const [feedback, setFeedback] = useState(selected?.review?.feedback ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const done = targets.filter((target) => target.review).length;
  const dirty = Boolean(selected) && (scores.join(",") !== (selected?.review?.scores ?? form.session.criteria.map(() => 0)).join(",") || feedback !== (selected?.review?.feedback ?? ""));

  function open(id: string, list = targets) {
    const target = list.find((item) => item.id === id);
    setSelectedId(id);
    setScores(target?.review?.scores ?? form.session.criteria.map(() => 0));
    setFeedback(target?.review?.feedback ?? "");
    setError("");
  }
  function choose(id: string) {
    if (id === selectedId || saving) return;
    if (dirty && !window.confirm("Penilaian yang belum disimpan akan hilang. Lanjut pindah rekan?")) return;
    open(id);
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!selected) return;
    const missing = form.session.criteria.filter((_, index) => !scores[index]);
    if (missing.length) { setError(`Pilih nilai untuk: ${missing.join(", ")}.`); return; }
    setSaving(true); setError("");
    try {
      const saved = await requestJson<{ scores: number[]; feedback?: string }>(`/api/leader-reviews/sessions/${form.session.id}/reviews`, { method: "POST", body: JSON.stringify({ revieweeId: selected.id, scores, feedback: feedback.trim() || undefined }) }, "Penilaian belum dapat disimpan.");
      const next = targets.map((target) => target.id === selected.id ? { ...target, review: { scores: saved.scores, feedback: saved.feedback } } : target);
      setTargets(next);
      notify("success", "Penilaian tersimpan", `Penilaian untuk ${selected.name} dapat diubah selama sesi dibuka.`);
      const after = next.slice(next.findIndex((target) => target.id === selected.id) + 1).concat(next).find((target) => !target.review);
      open(after?.id ?? selected.id, next);
      requestAnimationFrame(() => {
        const heading = document.getElementById("leader-review-target");
        if (heading && heading.getBoundingClientRect().top < 0) heading.scrollIntoView({ block: "start" });
      });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Penilaian belum dapat disimpan.");
    } finally { setSaving(false); }
  }

  return <section>
    <PageHeading title="Penilaian Leader" description={`${form.session.title}. Nilai presentasi setiap rekan 1–${LEADER_REVIEW_MAX_SCORE} per kriteria dan beri masukan. Nama Anda tidak ditampilkan pada hasil.`} />
    <div className="mt-6 max-w-md"><p className="mb-2 text-sm text-[#516967]"><strong className="font-semibold tabular-nums text-[#173c3a]">{done} dari {targets.length}</strong> rekan sudah dinilai</p><Progress value={targets.length ? Math.round(done / targets.length * 100) : 0} label="Progres penilaian Anda" /></div>
    {!targets.length ? <div className="mt-6 rounded-2xl border bg-white p-6 text-sm leading-6 text-[#516967]">Belum ada rekan yang dapat dinilai pada sesi ini. Hubungi SuperAdmin bila daftar peserta perlu diperbarui.</div> :
    <div className="mt-6 grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
      <nav aria-label="Daftar rekan yang dinilai" className="h-fit divide-y rounded-2xl border bg-white">{targets.map((target) => <button key={target.id} type="button" aria-current={target.id === selectedId ? "true" : undefined} onClick={() => choose(target.id)} className={`flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left first:rounded-t-2xl last:rounded-b-2xl focus-visible:outline-offset-[-2px] ${target.id === selectedId ? "bg-[#e3f3f0]/70" : "hover:bg-[#f7faf9]"}`}><span className={`min-w-0 truncate text-sm ${target.id === selectedId ? "font-semibold text-[#173c3a]" : "font-medium text-[#294846]"}`}>{target.name}</span>{target.review ? <span className="shrink-0 rounded-full bg-[#dff3e6] px-2.5 py-1 text-xs font-semibold text-[#206b43]">Sudah dinilai</span> : <span className="shrink-0 text-xs text-[#667c7c]">Belum</span>}</button>)}</nav>
      {selected && <form onSubmit={submit} aria-busy={saving} aria-labelledby="leader-review-target" className="rounded-2xl border bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 id="leader-review-target" className="text-xl font-semibold tracking-[-0.025em] text-[#173c3a]">{selected.name}</h2><p className="text-xs text-[#667c7c]">1 = kurang · 3 = cukup · 5 = sangat baik</p></div>
        <fieldset disabled={saving} className="mt-5 divide-y border-y">{form.session.criteria.map((criterion, index) => <fieldset key={criterion} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"><legend className="float-left text-sm font-medium text-[#294846] sm:max-w-[45%]">{criterion}</legend><div className="flex gap-2">{SCORES.map((score) => <label key={score} className="cursor-pointer"><input type="radio" name={`score-${index}`} value={score} checked={scores[index] === score} onChange={() => setScores((current) => current.map((value, position) => position === index ? score : value))} className="peer sr-only" aria-label={`${criterion}: ${score}`} /><span className="grid size-11 place-items-center rounded-xl border text-sm font-semibold tabular-nums text-[#294846] hover:bg-[#f1f5f4] peer-checked:border-[#137d79] peer-checked:bg-[#137d79] peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#137d79]">{score}</span></label>)}</div></fieldset>)}</fieldset>
        <label className="mt-5 block text-sm font-medium text-[#294846]">Masukan <span className="font-normal text-[#667c7c]">(opsional)</span><textarea className={`${field} min-h-28 py-2.5 leading-6`} value={feedback} onChange={(event) => setFeedback(event.target.value)} maxLength={2000} disabled={saving} placeholder="Hal yang sudah baik dan yang perlu ditingkatkan dari presentasi ini." /></label>
        {error && <p role="alert" className="mt-4 rounded-xl bg-[#fff1d7] p-3 text-sm text-[#9a5b16]">{error}</p>}
        <div className="mt-5 flex flex-wrap items-center justify-end gap-3"><p className="mr-auto text-xs text-[#667c7c]">{selected.review ? "Menyimpan ulang akan mengganti penilaian sebelumnya." : "Penilaian dapat diubah selama sesi dibuka."}</p><button className={primaryButton} disabled={saving}>{saving ? "Menyimpan…" : selected.review ? "Perbarui penilaian" : "Simpan penilaian"}</button></div>
      </form>}
    </div>}
  </section>;
}

export function LeaderReviewResultsPanel({ initial }: { initial: LeaderReviewResultsData }) {
  const { notify } = useFeedback();
  const [results, setResults] = useState(initial);
  const [loading, setLoading] = useState(false);
  const { session, participants, progress } = results;
  const finished = progress.filter((member) => member.total > 0 && member.completed >= member.total).length;
  async function refresh() {
    setLoading(true);
    try { setResults(await requestJson<LeaderReviewResultsData>(`/api/leader-reviews/sessions/${session.id}/results`, { method: "GET" }, "Hasil penilaian belum dapat dimuat.")); }
    catch (caught) { notify("error", "Hasil belum diperbarui", caught instanceof Error ? caught.message : "Coba lagi."); }
    finally { setLoading(false); }
  }
  return <section aria-labelledby="leader-review-results" aria-busy={loading} className="mt-8 rounded-2xl border bg-white">
    <div className="flex flex-wrap items-start justify-between gap-4 border-b p-5"><div><div className="flex flex-wrap items-center gap-3"><h2 id="leader-review-results" className="text-xl font-semibold tracking-[-0.025em] text-[#173c3a]">{session.title}</h2><SessionStatus status={session.status} /></div><p className="mt-1.5 text-sm text-[#516967]"><strong className="font-semibold tabular-nums text-[#173c3a]">{finished} dari {progress.length}</strong> anggota sudah menilai semua rekan. Nama penilai tidak ditampilkan.</p></div><button type="button" className={secondaryButton} onClick={() => void refresh()} disabled={loading}>{loading ? "Memuat…" : "Perbarui data"}</button></div>
    <div className="p-5"><h3 className="text-sm font-semibold text-[#294846]">Nilai rata-rata</h3><p className="mt-1 text-xs text-[#667c7c]">Skala 1–{LEADER_REVIEW_MAX_SCORE}, rata-rata dari seluruh kriteria, diurutkan menurut nama. Nilai dan masukan tampil setelah minimal {LEADER_REVIEW_MIN_REVIEWERS} penilai agar penilai tidak dapat dikenali.</p>
      <ul className="mt-4 space-y-3">{participants.map((participant) => <li key={participant.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 sm:grid-cols-[200px_minmax(0,1fr)_200px]"><span className="truncate text-sm font-medium text-[#294846]">{participant.name}</span><span className="col-span-2 row-start-2 h-2.5 overflow-hidden rounded-full bg-[#e4ecea] sm:col-span-1 sm:row-start-auto" aria-hidden="true"><span className="block h-full rounded-full bg-[#137d79]" style={{ width: `${(participant.average ?? 0) / LEADER_REVIEW_MAX_SCORE * 100}%` }} /></span><span className="text-right text-sm tabular-nums text-[#516967]">{participant.reviewerCount === 0 ? "Belum dinilai" : participant.average === null ? `Menunggu ${LEADER_REVIEW_MIN_REVIEWERS} penilai (${participant.reviewerCount}/${LEADER_REVIEW_MIN_REVIEWERS})` : <><strong className="font-semibold text-[#173c3a]">{formatScore(participant.average)}</strong> · {participant.reviewerCount} penilai</>}</span></li>)}</ul>
    </div>
    <div className="border-t p-5"><h3 className="text-sm font-semibold text-[#294846]">Rincian per kriteria</h3><div className="mt-3 overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead><tr className="border-b text-xs text-[#667c7c]"><th scope="col" className="py-2.5 pr-4 font-medium">Leader</th>{session.criteria.map((criterion) => <th key={criterion} scope="col" className="px-3 py-2.5 text-right font-medium">{criterion}</th>)}<th scope="col" className="py-2.5 pl-3 text-right font-semibold text-[#294846]">Rata-rata</th></tr></thead><tbody className="divide-y">{participants.map((participant) => <tr key={participant.id}><th scope="row" className="py-3 pr-4 font-medium text-[#294846]">{participant.name}</th>{participant.criteria.map((score, index) => <td key={session.criteria[index]} className="px-3 py-3 text-right tabular-nums text-[#516967]">{formatScore(score)}</td>)}<td className="py-3 pl-3 text-right font-semibold tabular-nums text-[#173c3a]">{formatScore(participant.average)}</td></tr>)}</tbody></table></div></div>
    <div className="border-t p-5"><h3 className="text-sm font-semibold text-[#294846]">Masukan</h3><div className="mt-3 divide-y rounded-xl border">{participants.map((participant) => <details key={participant.id} className="group"><summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm hover:bg-[#f7faf9] [&::-webkit-details-marker]:hidden"><span className="font-medium text-[#294846]">{participant.name}</span><span className="text-xs tabular-nums text-[#667c7c]">{participant.reviewerCount < LEADER_REVIEW_MIN_REVIEWERS ? "Belum ditampilkan" : `${participant.feedback.length} masukan`} <ChevronDown className="ml-1 inline-block size-4 align-[-3px] transition-transform group-open:rotate-180 motion-reduce:transition-none" /></span></summary>{participant.feedback.length ? <ul className="space-y-2 px-4 pb-4">{participant.feedback.map((text, index) => <li key={index} className="whitespace-pre-line rounded-lg bg-[#f7faf9] px-3 py-2.5 text-sm leading-6 text-[#294846]">{text}</li>)}</ul> : <p className="px-4 pb-4 text-sm text-[#667c7c]">{participant.reviewerCount < LEADER_REVIEW_MIN_REVIEWERS ? `Masukan ditampilkan setelah minimal ${LEADER_REVIEW_MIN_REVIEWERS} penilai.` : "Belum ada masukan tertulis."}</p>}</details>)}</div></div>
    <details className="group border-t"><summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 text-sm font-semibold text-[#294846] hover:bg-[#f7faf9] [&::-webkit-details-marker]:hidden">Progres pengisian per anggota<ChevronDown className="size-4 text-[#667c7c] transition-transform group-open:rotate-180 motion-reduce:transition-none" /></summary><ul className="grid gap-x-8 gap-y-2 px-5 pb-5 sm:grid-cols-2">{progress.map((member) => <li key={member.id} className="flex items-center justify-between gap-3 text-sm"><span className="truncate text-[#294846]">{member.name}</span><span className={`tabular-nums ${member.completed >= member.total && member.total > 0 ? "font-semibold text-[#206b43]" : "text-[#667c7c]"}`}>{member.completed}/{member.total}</span></li>)}</ul></details>
  </section>;
}

function SessionPicker({ sessions, selectedId }: { sessions: LeaderReviewSession[]; selectedId?: string }) {
  if (sessions.length < 2) return null;
  return <nav aria-label="Pilih sesi penilaian" className="mt-6 flex flex-wrap gap-2">{sessions.map((session) => <Link key={session.id} href={`/leader-reviews?sessionId=${session.id}`} aria-current={session.id === selectedId ? "page" : undefined} className={`rounded-xl border px-3 py-2 text-sm font-medium ${session.id === selectedId ? "border-[#137d79] bg-[#e3f3f0] text-[#173c3a]" : "bg-white text-[#516967] hover:bg-[#f1f5f4]"}`}>{session.title}</Link>)}</nav>;
}

export function LeaderReviewMonitorWorkspace({ sessions, results, divisionName }: { sessions: LeaderReviewSession[]; results: LeaderReviewResultsData; divisionName?: string }) {
  return <section><PageHeading title="Penilaian Leader" description={`Hasil penilaian presentasi antar-anggota${divisionName ? ` ${divisionName}` : ""}. Nama penilai tidak ditampilkan.`} /><SessionPicker sessions={sessions} selectedId={results.session.id} /><LeaderReviewResultsPanel key={results.session.id} initial={results} /></section>;
}

type SessionDraft = { divisionId: string; title: string; criteria: string[]; participantIds: string[]; status: LeaderReviewSession["status"] };

export function LeaderReviewAdminWorkspace({ sessions: initialSessions, divisions, members, reviewedSessionIds = [], results }: { sessions: LeaderReviewSession[]; divisions: Division[]; members: SafeUser[]; reviewedSessionIds?: string[]; results: LeaderReviewResultsData | null }) {
  const { notify } = useFeedback();
  const [sessions, setSessions] = useState(initialSessions);
  const [editing, setEditing] = useState<LeaderReviewSession | "new" | null>(null);
  const [toggling, setToggling] = useState<LeaderReviewSession | null>(null);
  const [busy, setBusy] = useState(false);
  const divisionName = (id: string) => divisions.find((division) => division.id === id)?.name ?? "Divisi tidak ditemukan";

  async function save(draft: SessionDraft, existing?: LeaderReviewSession) {
    const saved = await requestJson<LeaderReviewSession>(existing ? `/api/leader-reviews/sessions/${existing.id}` : "/api/leader-reviews/sessions", { method: existing ? "PATCH" : "POST", body: JSON.stringify(existing ? { title: draft.title, criteria: draft.criteria, participantIds: draft.participantIds, status: draft.status } : { divisionId: draft.divisionId, title: draft.title, criteria: draft.criteria, participantIds: draft.participantIds }) }, "Sesi belum dapat disimpan.");
    setSessions((current) => existing ? current.map((item) => item.id === saved.id ? saved : item) : [saved, ...current]);
    setEditing(null);
    notify("success", existing ? "Sesi diperbarui" : "Sesi dibuka", existing ? `${saved.title} telah diperbarui.` : `${saved.title} sudah dapat diisi anggota ${divisionName(saved.divisionId)}.`);
    window.location.assign(`/leader-reviews?sessionId=${saved.id}`);
  }
  async function toggle() {
    if (!toggling) return;
    setBusy(true);
    try { await save({ ...toggling, status: toggling.status === "open" ? "closed" : "open" }, toggling); setToggling(null); }
    catch (caught) { notify("error", "Status sesi belum diubah", caught instanceof Error ? caught.message : "Coba lagi."); }
    finally { setBusy(false); }
  }

  return <section>
    <PageHeading title="Penilaian Leader" description="Buka sesi penilaian presentasi untuk satu divisi. Anggota divisi saling menilai; hasil hanya terlihat oleh SuperAdmin dan BOD divisi, tanpa nama penilai." action={<button type="button" className={primaryButton} onClick={() => setEditing("new")}>Buat sesi</button>} />
    <div className="mt-6 divide-y rounded-2xl border bg-white">{sessions.map((session) => <article key={session.id} className={`flex flex-wrap items-center justify-between gap-4 p-5 ${session.id === results?.session.id ? "bg-[#f7faf9]" : ""}`}><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-3"><h2 className="break-words text-lg font-semibold text-[#173c3a]">{session.title}</h2><SessionStatus status={session.status} /></div><p className="mt-1 text-sm text-[#516967]">{divisionName(session.divisionId)} · {session.participantIds.length} peserta · {session.criteria.length} kriteria</p></div><div className="flex flex-wrap gap-2"><Link href={`/leader-reviews?sessionId=${session.id}`} aria-current={session.id === results?.session.id ? "page" : undefined} className={`${secondaryButton} inline-flex items-center`}>Lihat hasil</Link><button type="button" className={secondaryButton} onClick={() => setToggling(session)}>{session.status === "open" ? "Tutup sesi" : "Buka lagi"}</button><button type="button" className={secondaryButton} onClick={() => setEditing(session)} aria-label={`Kelola ${session.title}`}>Kelola</button></div></article>)}{!sessions.length && <div className="p-6 text-sm leading-6 text-[#516967]">Belum ada sesi penilaian. Buat sesi untuk divisi Executive Team, pilih peserta presentasi, lalu anggota akan melihat menu Penilaian Leader.</div>}</div>
    {results && <LeaderReviewResultsPanel key={`${results.session.id}:${results.session.updatedAt}`} initial={results} />}
    {editing && <SessionForm session={editing === "new" ? undefined : editing} criteriaLocked={editing !== "new" && reviewedSessionIds.includes(editing.id)} divisions={divisions.filter((division) => division.status === "active")} members={members} onCancel={() => setEditing(null)} onSave={save} />}
    {toggling && <ConfirmDialog title={toggling.status === "open" ? "Tutup sesi penilaian?" : "Buka lagi sesi penilaian?"} description={toggling.status === "open" ? `Anggota tidak dapat lagi mengisi atau mengubah penilaian pada ${toggling.title}. Hasil tetap tersimpan.` : `Anggota ${divisionName(toggling.divisionId)} dapat kembali mengisi dan mengubah penilaian pada ${toggling.title}.`} confirmLabel={toggling.status === "open" ? "Tutup sesi" : "Buka lagi"} confirming={busy} onCancel={() => setToggling(null)} onConfirm={() => void toggle()} />}
  </section>;
}

function SessionForm({ session, criteriaLocked = false, divisions, members, onCancel, onSave }: { session?: LeaderReviewSession; criteriaLocked?: boolean; divisions: Division[]; members: SafeUser[]; onCancel: () => void; onSave: (draft: SessionDraft, existing?: LeaderReviewSession) => Promise<void> }) {
  const membersOf = (divisionId: string) => members.filter((member) => member.role === "user" && member.divisionId === divisionId && member.status === "active");
  const initialDivision = session?.divisionId ?? divisions.find((division) => /executive/i.test(division.name))?.id ?? divisions[0]?.id ?? "";
  const [divisionId, setDivisionId] = useState(initialDivision);
  const [title, setTitle] = useState(session?.title ?? "");
  const [criteriaText, setCriteriaText] = useState((session?.criteria ?? DEFAULT_LEADER_REVIEW_CRITERIA).join("\n"));
  const [participantIds, setParticipantIds] = useState(session?.participantIds ?? membersOf(initialDivision).map((member) => member.id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const eligible = membersOf(divisionId);
  // Participants whose account changed after the session opened stay listed so they can be removed.
  const formerParticipants = members.filter((member) => session?.participantIds.includes(member.id) && !eligible.some((item) => item.id === member.id));
  const candidates = [...eligible, ...formerParticipants];
  const criteria = criteriaText.split("\n").map((line) => line.trim()).filter(Boolean);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true); setError("");
    try { await onSave({ divisionId, title, criteria, participantIds, status: session?.status ?? "open" }, session); }
    catch (caught) { setError(caught instanceof Error ? caught.message : "Sesi belum dapat disimpan."); }
    finally { setSaving(false); }
  }
  return <DialogFrame title={session ? "Kelola sesi penilaian" : "Buat sesi penilaian"} description={session ? "Perubahan berlaku untuk sesi ini. Kriteria terkunci setelah penilaian pertama masuk." : "Sesi baru langsung dibuka untuk anggota divisi. Kriteria terkunci setelah penilaian pertama masuk."} onClose={() => { if (!saving) onCancel(); }}>
    <form onSubmit={submit} className="mt-6 space-y-4" aria-busy={saving}><fieldset disabled={saving} className="space-y-4">
      <label className="block text-sm font-medium text-[#294846]">Nama sesi<input className={`${field} h-11`} value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={120} placeholder="Raker Desember 2026" /></label>
      {!session && <label className="block text-sm font-medium text-[#294846]">Divisi<select className={`${field} h-11`} value={divisionId} onChange={(event) => { setDivisionId(event.target.value); setParticipantIds(membersOf(event.target.value).map((member) => member.id)); }} required>{divisions.map((division) => <option key={division.id} value={division.id}>{division.name}</option>)}</select></label>}
      <label className="block text-sm font-medium text-[#294846]">Kriteria penilaian<span className="mt-0.5 block text-xs font-normal text-[#667c7c]">{criteriaLocked ? "Terkunci karena penilaian sudah masuk; nilai yang ada tetap sejajar dengan kriteria ini." : `Satu kriteria per baris, maksimal 10. Setiap kriteria dinilai 1–${LEADER_REVIEW_MAX_SCORE}.`}</span><textarea className={`${field} min-h-44 py-2.5 leading-6 read-only:bg-[#f7faf9] read-only:text-[#516967]`} value={criteriaText} onChange={(event) => setCriteriaText(event.target.value)} readOnly={criteriaLocked} required /></label>
      <fieldset className="rounded-xl border border-[#dce5e4] bg-[#f7faf9] p-4"><legend className="px-1 text-sm font-semibold text-[#294846]">Peserta presentasi</legend><div className="mt-1 flex items-center justify-between gap-3"><p className="text-xs leading-5 text-[#667c7c]">{participantIds.length} dari {candidates.length} anggota dipilih. Semua anggota aktif divisi dapat menilai.</p><button type="button" className="shrink-0 text-xs font-semibold text-[#137d79] underline underline-offset-4" onClick={() => setParticipantIds(eligible.every((member) => participantIds.includes(member.id)) ? [] : eligible.map((member) => member.id))}>{eligible.every((member) => participantIds.includes(member.id)) ? "Kosongkan" : "Pilih semua"}</button></div><div className="mt-3 max-h-56 space-y-1 overflow-y-auto">{candidates.map((member) => <label key={member.id} className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-white"><input type="checkbox" checked={participantIds.includes(member.id)} onChange={() => setParticipantIds((current) => current.includes(member.id) ? current.filter((id) => id !== member.id) : [...current, member.id])} className="size-4 accent-[#137d79]" /><span className="text-sm text-[#294846]">{member.name}{formerParticipants.includes(member) && <span className="text-[#9a5b16]"> — nonaktif atau pindah divisi</span>}</span></label>)}{!candidates.length && <p className="text-sm text-[#516967]">Belum ada anggota aktif pada divisi ini.</p>}</div></fieldset>
    </fieldset>
    {error && <p role="alert" className="rounded-xl bg-[#fff1d7] p-3 text-sm text-[#9a5b16]">{error}</p>}
    <div className="flex justify-end gap-3 border-t pt-5"><button type="button" className={secondaryButton} disabled={saving} onClick={onCancel}>Batal</button><button className={primaryButton} disabled={saving || participantIds.length < 2 || !criteria.length}>{saving ? "Menyimpan…" : session ? "Simpan sesi" : "Buka sesi"}</button></div></form>
  </DialogFrame>;
}
