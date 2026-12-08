"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import type { leaderReviewForm, leaderReviewResults } from "@/application/leader-reviews";
import { LEADER_REVIEW_MAX_SCORE, LEADER_REVIEW_MIN_REVIEWERS, type Division, type LeaderReviewSession, type SafeUser } from "@/domain/models";
import { useFeedback } from "./feedback";
import { ChevronDown, Close } from "./icons";
import { ConfirmDialog, DialogFrame, PageHeading } from "./workspace-ui";

export type LeaderReviewFormData = NonNullable<Awaited<ReturnType<typeof leaderReviewForm>>>;
export type LeaderReviewResultsData = Awaited<ReturnType<typeof leaderReviewResults>>;

export const DEFAULT_LEADER_REVIEW_CRITERIA = ["Ketepatan data", "Analisis masalah", "Rencana tindak lanjut", "Kepemimpinan & tanggung jawab", "Penyampaian & waktu", "Tanya jawab"];
// One-line hints from the agreed rubric; custom criteria show no hint.
const CRITERION_HINTS: Record<string, string> = {
  "ketepatan data": "Angka, KPI, dan fakta jelas, konsisten, bersumber, dan dikuasai tanpa membaca slide.",
  "analisis masalah": "Menjelaskan mengapa target tercapai atau tidak: akar masalah, bukan gejala.",
  "rencana tindak lanjut": "Solusi konkret: apa, siapa, kapan; prioritas jelas; risiko dan rencana cadangan.",
  "kepemimpinan & tanggung jawab": "Sudut pandang tim, koordinasi lintas divisi, dan kepemilikan atas hasil.",
  "penyampaian & waktu": "Runtut, langsung ke inti, tepat waktu, percaya diri, dan slide mudah dibaca.",
  "tanya jawab": "Menjawab inti pertanyaan dengan alasan yang berdasar, tenang, dan tidak defensif.",
};
const criterionHint = (criterion: string) => CRITERION_HINTS[criterion.trim().toLocaleLowerCase("id-ID")];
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

  useEffect(() => {
    if (!dirty) return;
    function warnUnload(event: BeforeUnloadEvent) { event.preventDefault(); event.returnValue = ""; }
    // In-app links navigate without beforeunload, so ask before following them too.
    function confirmLink(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(link instanceof HTMLAnchorElement) || link.target === "_blank" || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (window.confirm("Penilaian yang belum disimpan akan hilang. Tetap tinggalkan halaman?")) return;
      event.preventDefault();
      event.stopPropagation();
    }
    window.addEventListener("beforeunload", warnUnload);
    document.addEventListener("click", confirmLink, true);
    return () => { window.removeEventListener("beforeunload", warnUnload); document.removeEventListener("click", confirmLink, true); };
  }, [dirty]);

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
    // Below lg the form sits under the peer list; bring it into view.
    if (!window.matchMedia("(min-width: 1024px)").matches) requestAnimationFrame(() => document.getElementById("leader-review-target")?.scrollIntoView({ block: "start" }));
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
    <div className="mt-6 grid gap-6 lg:grid-cols-[300px_minmax(0,760px)]">
      <nav aria-label="Daftar rekan yang dinilai" className="h-fit divide-y rounded-2xl border bg-white">{targets.map((target) => <button key={target.id} type="button" aria-current={target.id === selectedId ? "true" : undefined} onClick={() => choose(target.id)} className={`flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left first:rounded-t-2xl last:rounded-b-2xl focus-visible:outline-offset-[-2px] ${target.id === selectedId ? "bg-[#e3f3f0]/70" : "hover:bg-[#f7faf9]"}`}><span className={`min-w-0 truncate text-sm ${target.id === selectedId ? "font-semibold text-[#173c3a]" : "font-medium text-[#294846]"}`}>{target.name}</span>{target.review ? <span className="shrink-0 rounded-full bg-[#dff3e6] px-2.5 py-1 text-xs font-semibold text-[#206b43]">Sudah dinilai</span> : <span className="shrink-0 text-xs text-[#667c7c]">Belum</span>}</button>)}</nav>
      {selected && <form onSubmit={submit} aria-busy={saving} aria-labelledby="leader-review-target" className="rounded-2xl border bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 id="leader-review-target" className="text-xl font-semibold tracking-[-0.025em] text-[#173c3a]">{selected.name}</h2></div>
        <div aria-hidden="true" className="mt-5 flex items-end justify-between gap-4 pb-2 text-xs text-[#516967]"><span className="hidden sm:inline">Kriteria</span><span className="flex w-[252px] justify-between font-medium"><span>1 Kurang</span><span>3 Cukup</span><span>5 Sangat baik</span></span></div><fieldset disabled={saving} className="divide-y border-y">{form.session.criteria.map((criterion, index) => { const hint = criterionHint(criterion); return <fieldset key={criterion} aria-describedby={hint ? `criterion-hint-${index}` : undefined} className="py-4"><legend className="sr-only">{criterion}</legend><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6"><div className="min-w-0"><p aria-hidden="true" className="text-sm font-medium text-[#294846]">{criterion}</p>{hint && <p id={`criterion-hint-${index}`} className="mt-1 text-xs leading-5 text-[#667c7c]">{hint}</p>}</div><div className="flex shrink-0 gap-2">{SCORES.map((score) => <label key={score} className="cursor-pointer"><input type="radio" name={`score-${index}`} value={score} checked={scores[index] === score} onChange={() => setScores((current) => current.map((value, position) => position === index ? score : value))} className="peer sr-only" aria-label={`${criterion}: ${score}`} /><span className="grid size-11 place-items-center rounded-xl border text-sm font-semibold tabular-nums text-[#294846] hover:bg-[#f1f5f4] peer-checked:border-[#137d79] peer-checked:bg-[#137d79] peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#137d79]">{score}</span></label>)}</div></div></fieldset>; })}</fieldset>
        <label className="mt-5 block text-sm font-medium text-[#294846]">Masukan <span className="font-normal text-[#667c7c]">(opsional)</span><textarea className={`${field} min-h-28 py-2.5 leading-6`} value={feedback} onChange={(event) => setFeedback(event.target.value)} maxLength={2000} disabled={saving} placeholder="Hal yang sudah baik dan yang perlu ditingkatkan dari presentasi ini." /></label>
        {error && <p role="alert" className="mt-4 rounded-xl bg-[#fff1d7] p-3 text-sm text-[#9a5b16]">{error}</p>}
        <div className="sticky bottom-0 -mx-5 -mb-5 mt-5 flex flex-wrap items-center justify-end gap-x-4 gap-y-2 rounded-b-2xl border-t bg-white px-5 py-3 shadow-[0_-10px_24px_-20px_rgba(23,60,58,0.35)] sm:-mx-6 sm:-mb-6 sm:px-6"><p className="mr-auto text-xs leading-5 text-[#516967]"><strong data-testid="leader-review-scored" className="font-semibold tabular-nums text-[#173c3a]">{scores.filter(Boolean).length} dari {form.session.criteria.length}</strong> kriteria dinilai<span className="hidden sm:inline"> · {selected.review ? "Menyimpan ulang akan mengganti penilaian sebelumnya." : "Penilaian dapat diubah selama sesi dibuka."}</span></p><button className={primaryButton} disabled={saving}>{saving ? "Menyimpan…" : selected.review ? "Perbarui penilaian" : "Simpan penilaian"}</button></div>
      </form>}
    </div>}
  </section>;
}

type ResultsParticipant = LeaderReviewResultsData["participants"][number];
type ResultsMember = LeaderReviewResultsData["progress"][number];
const memberDone = (member: ResultsMember) => member.total > 0 && member.completed >= member.total;
const waitingLabel = (participant: ResultsParticipant) => participant.reviewerCount === 0 ? "Belum dinilai" : `Menunggu ${LEADER_REVIEW_MIN_REVIEWERS} penilai (${participant.reviewerCount}/${LEADER_REVIEW_MIN_REVIEWERS})`;

// Competition ranking (1, 2, 2, 4) over leaders with visible results.
function rankLeaders(participants: ResultsParticipant[]) {
  const shown = participants.filter((participant) => participant.average !== null);
  return new Map(shown.map((participant) => [participant.id, 1 + shown.filter((other) => other.average! > participant.average!).length]));
}

// Semicolon separator and decimal comma so Excel with Indonesian settings opens it in columns.
function resultsCsv({ session, participants, team }: LeaderReviewResultsData) {
  const ranks = rankLeaders(participants);
  const decimal = (value: number | null) => value === null ? "" : value.toFixed(2).replace(".", ",");
  const cell = (value: string | number) => {
    // Free-text feedback must never run as a spreadsheet formula.
    const text = /^[=+\-@\t\r]/.test(String(value)) ? `'${value}` : String(value);
    return /[;"\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const ordered = [...participants].sort((left, right) => (ranks.get(left.id) ?? Infinity) - (ranks.get(right.id) ?? Infinity) || left.name.localeCompare(right.name, "id"));
  const rows = [
    ["Peringkat", "Leader", "Rata-rata", ...session.criteria, "Penilai", "Status", "Masukan"],
    ...ordered.map((participant) => [ranks.get(participant.id) ?? "", participant.name, decimal(participant.average), ...participant.criteria.map(decimal), participant.reviewerCount, participant.average === null ? waitingLabel(participant) : "Ditampilkan", participant.feedback.join("\n")]),
    ["", "Rata-rata tim", decimal(team.average), ...team.criteria.map(decimal), "", `${team.leaderCount} leader ditampilkan`, ""],
  ];
  return `\uFEFF${rows.map((row) => row.map(cell).join(";")).join("\r\n")}`;
}

function downloadCsv(results: LeaderReviewResultsData) {
  const url = URL.createObjectURL(new Blob([resultsCsv(results)], { type: "text/csv;charset=utf-8" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: `Penilaian Leader - ${results.session.title.replace(/[\\/:*?"<>|]/g, "")}.csv` });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

// Lowest and highest team criterion, marked only when they differ.
function teamMark(values: (number | null)[], index: number) {
  const scored = values.filter((value): value is number => value !== null);
  const value = values[index];
  if (value === null || scored.length < 2 || Math.min(...scored) === Math.max(...scored)) return null;
  return value === Math.min(...scored) ? "terendah" : value === Math.max(...scored) ? "tertinggi" : null;
}

function ScoreBar({ value, className = "" }: { value: number | null; className?: string }) {
  return <span aria-hidden="true" className={`block h-2 overflow-hidden rounded-full bg-[#e4ecea] ${className}`}><span className="block h-full rounded-full bg-[#137d79]" style={{ width: `${(value ?? 0) / LEADER_REVIEW_MAX_SCORE * 100}%` }} /></span>;
}

function SessionPicker({ sessions, selectedId, divisionNames }: { sessions: LeaderReviewSession[]; selectedId: string; divisionNames?: Record<string, string> }) {
  if (sessions.length < 2) return null;
  return <label className="block"><span className="sr-only">Pilih sesi penilaian</span><select value={selectedId} onChange={(event) => window.location.assign(`/leader-reviews?sessionId=${encodeURIComponent(event.target.value)}`)} className="h-11 max-w-full rounded-xl border bg-white px-3 text-sm font-medium text-[#173c3a] sm:max-w-[26rem]">{sessions.map((session) => <option key={session.id} value={session.id}>{[session.title, divisionNames?.[session.divisionId], session.status === "open" ? "Dibuka" : "Ditutup"].filter(Boolean).join(" · ")}</option>)}</select></label>;
}

function LeaderResultDetail({ participant, criteria, onClose }: { participant: ResultsParticipant; criteria: string[]; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; }, [onClose]);
  useEffect(() => {
    const element = dialog.current!;
    const desktop = window.matchMedia("(min-width: 1280px)");
    const previousOverflow = document.body.style.overflow;
    function showPanel() {
      if (element.open) element.close();
      element.setAttribute("aria-modal", String(!desktop.matches));
      document.body.style.overflow = desktop.matches ? previousOverflow : "hidden";
      if (desktop.matches) element.show(); else element.showModal();
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") { event.preventDefault(); close.current(); }
      if (event.key === "Tab" && !desktop.matches) {
        const targets = Array.from(element.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]")).filter((target) => target.getClientRects().length > 0);
        const first = targets[0];
        const last = targets[targets.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    }
    showPanel();
    desktop.addEventListener("change", showPanel);
    document.addEventListener("keydown", handleKey);
    return () => {
      desktop.removeEventListener("change", showPanel);
      document.removeEventListener("keydown", handleKey);
      element.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);
  const shown = participant.average !== null;

  return <dialog ref={dialog} aria-labelledby="leader-result-title" onCancel={(event) => { event.preventDefault(); onClose(); }} className="fixed inset-x-0 top-auto bottom-0 z-50 m-0 max-h-[85dvh] w-full max-w-none overflow-hidden rounded-t-2xl border-0 bg-white p-0 text-[#173c3a] shadow-[0_-12px_40px_-20px_rgba(23,60,58,0.35)] backdrop:bg-[#173c3a]/30 xl:inset-y-0 xl:left-auto xl:h-dvh xl:max-h-none xl:w-[440px] xl:rounded-none xl:border-l xl:shadow-[-12px_0_40px_-20px_rgba(23,60,58,0.3)]">
    <div className="flex max-h-[85dvh] flex-col xl:h-full xl:max-h-none">
      <header className="flex items-start justify-between gap-4 border-b p-5 sm:p-6"><div className="min-w-0"><h2 id="leader-result-title" className="break-words text-lg font-semibold">{participant.name}</h2><p className="mt-1 text-sm text-[#516967]">{participant.reviewerCount} penilai{shown ? ` · ${participant.feedback.length} masukan` : ""}</p></div><button type="button" autoFocus onClick={onClose} aria-label="Tutup rincian" className="grid size-11 shrink-0 place-items-center rounded-xl text-[#516967] hover:bg-[#eef4f3]"><Close className="size-5" /></button></header>
      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain p-5 sm:p-6">
        {shown ? <p className="flex items-baseline gap-2"><span className="text-4xl font-semibold tracking-[-0.03em] tabular-nums">{formatScore(participant.average)}</span><span className="text-sm text-[#667c7c]">rata-rata dari {LEADER_REVIEW_MAX_SCORE}</span></p> : <p className="rounded-xl bg-[#f7faf9] p-4 text-sm leading-6 text-[#516967]"><strong className="font-semibold text-[#294846]">{waitingLabel(participant)}.</strong> Nilai dan masukan tampil setelah minimal {LEADER_REVIEW_MIN_REVIEWERS} penilai agar penilai tidak dapat dikenali.</p>}
        {shown && <section><h3 className="text-sm font-semibold">Nilai per kriteria</h3><ul className="mt-3 space-y-3.5">{criteria.map((criterion, index) => <li key={criterion}><div className="flex items-baseline justify-between gap-3 text-sm"><span className="text-[#294846]">{criterion}</span><span className="font-semibold tabular-nums">{formatScore(participant.criteria[index])}</span></div><ScoreBar value={participant.criteria[index]} className="mt-1.5" /></li>)}</ul></section>}
        {shown && <section><h3 className="text-sm font-semibold">Masukan</h3>{participant.feedback.length ? <ul className="mt-3 space-y-2">{participant.feedback.map((text, index) => <li key={index} className="whitespace-pre-line rounded-lg bg-[#f7faf9] px-3 py-2.5 text-sm leading-6 text-[#294846]">{text}</li>)}</ul> : <p className="mt-2 text-sm text-[#516967]">Belum ada masukan tertulis.</p>}</section>}
      </div>
    </div>
  </dialog>;
}

export function LeaderReviewResultsPanel({ initial, sessions = [], divisionName, divisionNames, actions }: { initial: LeaderReviewResultsData; sessions?: LeaderReviewSession[]; divisionName?: string; divisionNames?: Record<string, string>; actions?: ReactNode }) {
  const { notify } = useFeedback();
  const [results, setResults] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<"results" | "progress">("results");
  const [sort, setSort] = useState<"name" | "score">("name");
  const [detailId, setDetailId] = useState<string | null>(null);
  const { session, participants, progress } = results;
  const finished = progress.filter(memberDone).length;
  const pending = progress.length - finished;
  const shownCount = participants.filter((participant) => participant.average !== null).length;
  const rows = sort === "name" ? participants : [...participants].sort((left, right) => (right.average ?? -1) - (left.average ?? -1) || right.reviewerCount - left.reviewerCount || left.name.localeCompare(right.name, "id"));
  const members = [...progress].sort((left, right) => Number(memberDone(left)) - Number(memberDone(right)) || left.completed / (left.total || 1) - right.completed / (right.total || 1) || left.name.localeCompare(right.name, "id"));
  const detail = participants.find((participant) => participant.id === detailId);
  const { team } = results;
  const ranks = rankLeaders(participants);
  const rank = (participant: ResultsParticipant) => sort === "score" ? ranks.get(participant.id) : undefined;
  function closeDetail() {
    const id = detailId;
    setDetailId(null);
    // The desktop panel stays open while other rows are chosen; return focus to the leader shown last.
    requestAnimationFrame(() => Array.from(document.querySelectorAll<HTMLElement>("[data-leader-trigger]")).find((element) => element.dataset.leaderTrigger === id && element.getClientRects().length > 0)?.focus());
  }
  const [exporting, setExporting] = useState(false);
  async function exportCsv() {
    setExporting(true);
    try {
      // Export what is current now, not what was loaded when the page opened.
      const fresh = await requestJson<LeaderReviewResultsData>(`/api/leader-reviews/sessions/${session.id}/results`, { method: "GET" }, "Hasil penilaian belum dapat dimuat.");
      setResults(fresh);
      downloadCsv(fresh);
    } catch (caught) { notify("error", "CSV belum dibuat", caught instanceof Error ? caught.message : "Coba lagi."); }
    finally { setExporting(false); }
  }
  async function refresh() {
    setLoading(true);
    try { setResults(await requestJson<LeaderReviewResultsData>(`/api/leader-reviews/sessions/${session.id}/results`, { method: "GET" }, "Hasil penilaian belum dapat dimuat.")); }
    catch (caught) { notify("error", "Hasil belum diperbarui", caught instanceof Error ? caught.message : "Coba lagi."); }
    finally { setLoading(false); }
  }
  function moveTab(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === "Home" ? "results" : event.key === "End" ? "progress" : tab === "results" ? "progress" : "results";
    setTab(next);
    document.getElementById(`leader-tab-${next}`)?.focus();
  }
  const tabClass = (active: boolean) => `inline-flex min-h-12 items-center gap-2 px-1 text-sm font-semibold ${active ? "text-[#173c3a] shadow-[inset_0_-2px_0_#137d79]" : "text-[#516967] hover:text-[#173c3a] hover:shadow-[inset_0_-2px_0_#dce5e4]"}`;

  return <section aria-labelledby="leader-review-results" aria-busy={loading} className="mt-6 rounded-2xl border bg-white">
    <header className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4"><div className="min-w-0"><div className="flex flex-wrap items-center gap-3"><h2 id="leader-review-results" className="break-words text-xl font-semibold tracking-[-0.025em] text-[#173c3a]">{session.title}</h2><SessionStatus status={session.status} /></div><p className="mt-1 text-sm text-[#516967]">{divisionName ? `${divisionName} · ` : ""}{session.participantIds.length} peserta · {session.criteria.length} kriteria · nama penilai tidak ditampilkan</p></div><div className="flex flex-wrap gap-2"><SessionPicker sessions={sessions} selectedId={session.id} divisionNames={divisionNames} /><button type="button" className={secondaryButton} onClick={() => void refresh()} disabled={loading}>{loading ? "Memuat…" : "Perbarui data"}</button><button type="button" className={secondaryButton} onClick={() => void exportCsv()} disabled={exporting || loading}>{exporting ? "Menyiapkan…" : "Unduh CSV"}</button>{actions}</div></div>
      <dl className="mt-5 grid max-w-3xl gap-x-10 gap-y-4 sm:grid-cols-2">
        <div><dt className="text-xs text-[#667c7c]">Selesai menilai semua rekan</dt><dd className="mt-1 text-sm text-[#516967]"><span data-testid="leader-stat-finished"><strong className="text-base font-semibold tabular-nums text-[#173c3a]">{finished}</strong> dari {progress.length} anggota</span><span className="mt-2 block"><Progress value={progress.length ? Math.round(finished / progress.length * 100) : 0} label="Anggota yang selesai menilai" /></span></dd></div>
        <div><dt className="text-xs text-[#667c7c]">Hasil leader sudah tampil (min. {LEADER_REVIEW_MIN_REVIEWERS} penilai)</dt><dd className="mt-1 text-sm text-[#516967]"><span data-testid="leader-stat-shown"><strong className="text-base font-semibold tabular-nums text-[#173c3a]">{shownCount}</strong> dari {participants.length} leader</span><span className="mt-2 block"><Progress value={participants.length ? Math.round(shownCount / participants.length * 100) : 0} label="Leader dengan hasil tampil" /></span></dd></div>
      </dl>
    </header>
    <div role="tablist" aria-label="Tampilan hasil penilaian" onKeyDown={moveTab} className="flex gap-6 border-b px-5 sm:px-6">
      <button type="button" role="tab" id="leader-tab-results" aria-selected={tab === "results"} aria-controls="leader-panel-results" tabIndex={tab === "results" ? 0 : -1} onClick={() => setTab("results")} className={tabClass(tab === "results")}>Hasil</button>
      <button type="button" role="tab" id="leader-tab-progress" aria-selected={tab === "progress"} aria-controls="leader-panel-progress" tabIndex={tab === "progress" ? 0 : -1} onClick={() => setTab("progress")} className={tabClass(tab === "progress")}>Progres pengisian{pending > 0 && <span className="rounded-full bg-[#fff1d7] px-2 py-0.5 text-xs font-semibold tabular-nums text-[#9a5b16]">{pending} belum selesai</span>}</button>
    </div>
    {tab === "results" ? <div role="tabpanel" id="leader-panel-results" aria-labelledby="leader-tab-results" tabIndex={0} className="focus-visible:outline-offset-[-2px]">
      {!participants.some((participant) => participant.reviewerCount > 0) ? <div className="p-5 sm:p-6"><div className="rounded-xl bg-[#f7faf9] p-6"><p className="text-sm font-semibold text-[#294846]">Belum ada penilaian masuk.</p><p className="mt-1 text-sm leading-6 text-[#516967]">Nilai tiap leader tampil setelah {LEADER_REVIEW_MIN_REVIEWERS} rekan menilai. Pantau pengisian anggota di tab Progres pengisian.</p></div></div> : <>
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6"><p className="max-w-2xl text-xs leading-5 text-[#667c7c]">Skala 1–{LEADER_REVIEW_MAX_SCORE}. Nilai dan masukan tampil setelah minimal {LEADER_REVIEW_MIN_REVIEWERS} penilai. Pilih nama leader untuk melihat rincian dan masukan.</p><div role="group" aria-label="Urutkan hasil" className="inline-flex rounded-xl border p-0.5">{([["name", "Nama"], ["score", "Nilai tertinggi"]] as const).map(([value, label]) => <button key={value} type="button" aria-pressed={sort === value} onClick={() => setSort(value)} className={`min-h-10 rounded-[10px] px-3 text-xs font-semibold ${sort === value ? "bg-[#e3f3f0] text-[#173c3a]" : "text-[#516967] hover:bg-[#f1f5f4]"}`}>{label}</button>)}</div></div>
        <div className="hidden overflow-x-auto border-t md:block"><table className="w-full min-w-[760px] text-left text-sm">
          <thead><tr className="border-b text-xs text-[#667c7c]"><th scope="col" className="sticky left-0 z-10 bg-white py-3 pr-4 pl-5 align-bottom font-medium sm:pl-6">{sort === "score" && <span className="mr-2 inline-block w-5 text-right">#</span>}Leader</th><th scope="col" className="px-3 py-3 align-bottom font-semibold text-[#294846]">Rata-rata</th>{session.criteria.map((criterion) => <th key={criterion} scope="col" className="max-w-28 min-w-20 px-3 py-3 text-right align-bottom font-medium leading-4">{criterion}</th>)}<th scope="col" className="px-3 py-3 text-right align-bottom font-medium">Penilai</th><th scope="col" className="py-3 pr-5 pl-3 text-right align-bottom font-medium sm:pr-6">Masukan</th></tr></thead>
          <tbody className="divide-y">{rows.map((participant) => { const selected = participant.id === detailId; return <tr key={participant.id} onClick={() => setDetailId(participant.id)} className={`group cursor-pointer ${selected ? "bg-[#eef7f5]" : "hover:bg-[#f7faf9]"}`}>
            <th scope="row" className={`sticky left-0 py-3 pr-4 pl-5 font-medium sm:pl-6 ${selected ? "bg-[#eef7f5]" : "bg-white group-hover:bg-[#f7faf9]"}`}><span className="flex items-center">{sort === "score" && <span className="mr-2 w-5 shrink-0 text-right text-xs font-semibold tabular-nums text-[#667c7c]">{rank(participant) ?? ""}<span className="sr-only">{rank(participant) ? "" : "Tanpa peringkat"}</span></span>}<button type="button" aria-haspopup="dialog" data-leader-trigger={participant.id} title={participant.name} className="max-w-48 truncate text-left text-[#173c3a] underline-offset-4 hover:underline">{participant.name}</button></span></th>
            {participant.average === null ? <td colSpan={session.criteria.length + 1} className="px-3 py-3 text-[#667c7c]">{waitingLabel(participant)}</td> : <><td className="px-3 py-3"><span className="flex items-center gap-2.5"><ScoreBar value={participant.average} className="w-16 shrink-0" /><strong className="font-semibold tabular-nums text-[#173c3a]">{formatScore(participant.average)}</strong></span></td>{participant.criteria.map((score, index) => <td key={session.criteria[index]} className="px-3 py-3 text-right tabular-nums text-[#516967]">{formatScore(score)}</td>)}</>}
            <td className="px-3 py-3 text-right tabular-nums text-[#516967]">{participant.reviewerCount}</td><td className="py-3 pr-5 pl-3 text-right tabular-nums text-[#516967] sm:pr-6">{participant.average === null ? "—" : participant.feedback.length}</td>
          </tr>; })}</tbody>
          {team.leaderCount > 0 && <tfoot><tr className="border-t-2 bg-[#f7faf9]"><th scope="row" className="sticky left-0 bg-[#f7faf9] py-3 pr-4 pl-5 text-left font-semibold text-[#173c3a] sm:pl-6">{sort === "score" && <span className="mr-2 inline-block w-5" />}Rata-rata tim<span className="block text-xs font-normal text-[#667c7c]">{sort === "score" && <span className="mr-2 inline-block w-5" />}dari {team.leaderCount} leader ditampilkan</span></th><td className="px-3 py-3"><span className="flex items-center gap-2.5"><ScoreBar value={team.average} className="w-16 shrink-0" /><strong className="font-semibold tabular-nums text-[#173c3a]">{formatScore(team.average)}</strong></span></td>{team.criteria.map((score, index) => { const mark = teamMark(team.criteria, index); return <td key={session.criteria[index]} className="px-3 py-3 text-right align-top font-semibold tabular-nums text-[#173c3a]">{formatScore(score)}{mark && <span className={`block text-xs font-medium ${mark === "terendah" ? "text-[#9a5b16]" : "text-[#206b43]"}`}>{mark}</span>}</td>; })}<td colSpan={2} /></tr></tfoot>}
        </table></div>
        <ul aria-label="Hasil per leader" className="divide-y border-t md:hidden">{rows.map((participant) => <li key={participant.id}><button type="button" aria-haspopup="dialog" data-leader-trigger={participant.id} onClick={() => setDetailId(participant.id)} className="flex w-full flex-col gap-2 px-5 py-4 text-left hover:bg-[#f7faf9]"><span className="flex w-full items-baseline justify-between gap-3"><span title={participant.name} className="min-w-0 truncate text-sm font-semibold text-[#173c3a]">{rank(participant) && <span className="mr-2 text-xs tabular-nums text-[#667c7c]">#{rank(participant)}</span>}{participant.name}</span>{participant.average !== null && <strong className="text-base font-semibold tabular-nums text-[#173c3a]">{formatScore(participant.average)}</strong>}</span>{participant.average !== null ? <><ScoreBar value={participant.average} className="w-full" /><span className="text-xs text-[#667c7c]">{participant.reviewerCount} penilai · {participant.feedback.length} masukan</span></> : <span className="text-xs text-[#667c7c]">{waitingLabel(participant)}</span>}</button></li>)}</ul>
        {team.leaderCount > 0 && <section aria-labelledby="leader-team-mobile" className="border-t bg-[#f7faf9] px-5 py-4 md:hidden"><div className="flex items-baseline justify-between gap-3"><h3 id="leader-team-mobile" className="text-sm font-semibold text-[#173c3a]">Rata-rata tim</h3><strong className="text-base font-semibold tabular-nums text-[#173c3a]">{formatScore(team.average)}</strong></div><p className="text-xs text-[#667c7c]">dari {team.leaderCount} leader ditampilkan</p><ul className="mt-3 space-y-3">{session.criteria.map((criterion, index) => { const mark = teamMark(team.criteria, index); return <li key={criterion}><div className="flex items-baseline justify-between gap-3 text-sm"><span className="text-[#294846]">{criterion}{mark && <span className={`ml-2 text-xs font-medium ${mark === "terendah" ? "text-[#9a5b16]" : "text-[#206b43]"}`}>{mark}</span>}</span><span className="font-semibold tabular-nums text-[#173c3a]">{formatScore(team.criteria[index])}</span></div><ScoreBar value={team.criteria[index]} className="mt-1.5" /></li>; })}</ul></section>}
      </>}
    </div> : <div role="tabpanel" id="leader-panel-progress" aria-labelledby="leader-tab-progress" tabIndex={0} className="p-5 focus-visible:outline-offset-[-2px] sm:p-6">
      <p className="text-xs leading-5 text-[#667c7c]">Jumlah rekan yang sudah dinilai setiap anggota; isi penilaiannya tidak ditampilkan. Anggota yang belum selesai tampil lebih dulu.</p>
      <ul className="mt-2 grid gap-x-10 lg:grid-cols-2">{members.map((member) => <li key={member.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 border-b py-3"><span className="truncate text-sm font-medium text-[#294846]">{member.name}</span>{memberDone(member) ? <span className="rounded-full bg-[#dff3e6] px-2.5 py-0.5 text-xs font-semibold text-[#206b43]">Selesai</span> : <span className="text-xs tabular-nums text-[#516967]">{member.completed} dari {member.total} sudah dinilai</span>}<span className="col-span-2"><Progress value={member.total ? Math.round(member.completed / member.total * 100) : 0} label={`Progres ${member.name}`} /></span></li>)}</ul>
    </div>}
    {detail && <LeaderResultDetail participant={detail} criteria={session.criteria} onClose={closeDetail} />}
  </section>;
}

export function LeaderReviewMonitorWorkspace({ sessions, results, divisionName }: { sessions: LeaderReviewSession[]; results: LeaderReviewResultsData; divisionName?: string }) {
  return <section><PageHeading title="Penilaian Leader" description={`Hasil penilaian presentasi antar-anggota${divisionName ? ` ${divisionName}` : ""}. Nama penilai tidak ditampilkan.`} /><LeaderReviewResultsPanel key={results.session.id} initial={results} sessions={sessions} divisionName={divisionName} /></section>;
}

type SessionDraft = { divisionId: string; title: string; criteria: string[]; participantIds: string[]; status: LeaderReviewSession["status"] };

export function LeaderReviewAdminWorkspace({ sessions: initialSessions, divisions, members, reviewedSessionIds = [], results }: { sessions: LeaderReviewSession[]; divisions: Division[]; members: SafeUser[]; reviewedSessionIds?: string[]; results: LeaderReviewResultsData | null }) {
  const { notify } = useFeedback();
  const [sessions, setSessions] = useState(initialSessions);
  const [editing, setEditing] = useState<LeaderReviewSession | "new" | null>(null);
  const [toggling, setToggling] = useState<LeaderReviewSession | null>(null);
  const [busy, setBusy] = useState(false);
  const divisionName = (id: string) => divisions.find((division) => division.id === id)?.name ?? "Divisi tidak ditemukan";
  const current = sessions.find((session) => session.id === results?.session.id);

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
    {!sessions.length && <div className="mt-6 rounded-2xl border bg-white p-6 text-sm leading-6 text-[#516967]">Belum ada sesi penilaian. Buat sesi untuk divisi Executive Team, pilih peserta presentasi, lalu anggota akan melihat menu Penilaian Leader.</div>}
    {results && <LeaderReviewResultsPanel key={`${results.session.id}:${results.session.updatedAt}`} initial={results} sessions={sessions} divisionName={divisionName(results.session.divisionId)} divisionNames={Object.fromEntries(divisions.map((division) => [division.id, division.name]))} actions={current && <><button type="button" className={secondaryButton} onClick={() => setToggling(current)}>{current.status === "open" ? "Tutup sesi" : "Buka lagi"}</button><button type="button" className={secondaryButton} onClick={() => setEditing(current)} aria-label={`Kelola ${current.title}`}>Kelola</button></>} />}
    {editing && <SessionForm session={editing === "new" ? undefined : editing} criteriaLocked={editing !== "new" && reviewedSessionIds.includes(editing.id)} divisions={divisions.filter((division) => division.status === "active")} members={members} onCancel={() => setEditing(null)} onSave={save} />}
    {toggling && <ConfirmDialog title={toggling.status === "open" ? "Tutup sesi penilaian?" : "Buka lagi sesi penilaian?"} description={toggling.status === "open" ? `Anggota tidak dapat lagi mengisi atau mengubah penilaian pada ${toggling.title}. Hasil tetap tersimpan.` : `Anggota ${divisionName(toggling.divisionId)} dapat kembali mengisi dan mengubah penilaian pada ${toggling.title}.`} confirmLabel={toggling.status === "open" ? "Tutup sesi" : "Buka lagi"} confirming={busy} onCancel={() => setToggling(null)} onConfirm={() => void toggle()} />}
  </section>;
}

function SessionForm({ session, criteriaLocked = false, divisions, members, onCancel, onSave }: { session?: LeaderReviewSession; criteriaLocked?: boolean; divisions: Division[]; members: SafeUser[]; onCancel: () => void; onSave: (draft: SessionDraft, existing?: LeaderReviewSession) => Promise<void> }) {
  // A-Z by default; SuperAdmin then arranges the presentation order.
  const membersOf = (divisionId: string) => members.filter((member) => member.role === "user" && member.divisionId === divisionId && member.status === "active").sort((left, right) => left.name.localeCompare(right.name, "id"));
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
  // Selected participants first, in presentation order; the rest after them.
  const ordered = [...participantIds.map((id) => candidates.find((member) => member.id === id)).filter((member): member is SafeUser => Boolean(member)), ...candidates.filter((member) => !participantIds.includes(member.id))];
  function move(id: string, step: -1 | 1) {
    setParticipantIds((current) => {
      const from = current.indexOf(id);
      const to = from + step;
      if (from < 0 || to < 0 || to >= current.length) return current;
      const next = [...current];
      [next[from], next[to]] = [next[to], next[from]];
      return next;
    });
    // Moving the row drops keyboard focus; restore it, or use the other arrow at either end.
    requestAnimationFrame(() => {
      const buttons = (direction: string) => document.querySelector<HTMLButtonElement>(`[data-move-id="${CSS.escape(id)}"][data-move="${direction}"]`);
      const same = buttons(step < 0 ? "up" : "down");
      (same && !same.disabled ? same : buttons(step < 0 ? "down" : "up"))?.focus();
    });
  }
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
      <fieldset className="rounded-xl border border-[#dce5e4] bg-[#f7faf9] p-4"><legend className="px-1 text-sm font-semibold text-[#294846]">Peserta presentasi</legend><div className="mt-1 flex items-center justify-between gap-3"><p className="text-xs leading-5 text-[#667c7c]">{participantIds.length} dari {candidates.length} anggota dipilih. Urutan nomor menjadi urutan presentasi dan urutan penilaian anggota.</p><button type="button" className="shrink-0 text-xs font-semibold text-[#137d79] underline underline-offset-4" onClick={() => setParticipantIds((current) => eligible.every((member) => current.includes(member.id)) ? [] : [...current, ...eligible.map((member) => member.id).filter((id) => !current.includes(id))])}>{eligible.every((member) => participantIds.includes(member.id)) ? "Kosongkan" : "Pilih semua"}</button></div><ol className="mt-3 max-h-72 space-y-1 overflow-y-auto">{ordered.map((member) => { const position = participantIds.indexOf(member.id); return <li key={member.id} className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-white"><label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-1"><input type="checkbox" checked={position >= 0} onChange={() => setParticipantIds((current) => current.includes(member.id) ? current.filter((id) => id !== member.id) : [...current, member.id])} className="size-4 shrink-0 accent-[#137d79]" /><span className="w-5 shrink-0 text-right text-xs tabular-nums text-[#667c7c]">{position >= 0 ? `${position + 1}.` : ""}</span><span className="min-w-0 text-sm text-[#294846]">{member.name}{formerParticipants.includes(member) && <span className="text-[#9a5b16]"> — nonaktif atau pindah divisi</span>}</span></label>{position >= 0 && <span className="flex shrink-0 gap-1"><button type="button" data-move-id={member.id} data-move="up" aria-label={`Naikkan urutan ${member.name}`} disabled={position === 0} onClick={() => move(member.id, -1)} className="grid size-9 place-items-center rounded-lg text-[#516967] hover:bg-[#eef4f3] disabled:opacity-30"><ChevronDown className="size-4 rotate-180" /></button><button type="button" data-move-id={member.id} data-move="down" aria-label={`Turunkan urutan ${member.name}`} disabled={position === participantIds.length - 1} onClick={() => move(member.id, 1)} className="grid size-9 place-items-center rounded-lg text-[#516967] hover:bg-[#eef4f3] disabled:opacity-30"><ChevronDown className="size-4" /></button></span>}</li>; })}</ol>{!candidates.length && <p className="text-sm text-[#516967]">Belum ada anggota aktif pada divisi ini.</p>}</fieldset>
    </fieldset>
    {error && <p role="alert" className="rounded-xl bg-[#fff1d7] p-3 text-sm text-[#9a5b16]">{error}</p>}
    <div className="flex justify-end gap-3 border-t pt-5"><button type="button" className={secondaryButton} disabled={saving} onClick={onCancel}>Batal</button><button className={primaryButton} disabled={saving || participantIds.length < 2 || !criteria.length}>{saving ? "Menyimpan…" : session ? "Simpan sesi" : "Buka sesi"}</button></div></form>
  </DialogFrame>;
}
