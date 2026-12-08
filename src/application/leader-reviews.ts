import { requireActiveActor, requireAdmin, requireUserWorkspace } from "./access";
import { AppError } from "./errors";
import type { DivisionRepository, LeaderReviewRepository, LeaderReviewSessionRepository, UserRepository } from "./ports";
import { LEADER_REVIEW_MAX_SCORE, LEADER_REVIEW_MIN_REVIEWERS, type Actor, type LeaderReview, type LeaderReviewSession } from "@/domain/models";

export type LeaderReviewInput = { revieweeId: string; scores: number[]; feedback?: string };
export type LeaderReviewSessionInput = { divisionId: string; title: string; criteria: string[]; participantIds: string[] };
export type LeaderReviewSessionUpdate = Pick<LeaderReviewSession, "title" | "criteria" | "participantIds" | "status">;

async function findSession(sessions: LeaderReviewSessionRepository, sessionId: string) {
  const session = (await sessions.list()).find((item) => item.id === sessionId);
  if (!session) throw new AppError("Sesi penilaian tidak ditemukan.", "NOT_FOUND");
  return session;
}

function requireReviewer(actor: Actor, session: LeaderReviewSession) {
  requireActiveActor(actor);
  if (actor.role !== "user") throw new AppError("Penilaian hanya diisi oleh anggota divisi sesi.", "FORBIDDEN");
  requireUserWorkspace(actor);
  if (actor.divisionId !== session.divisionId) throw new AppError("Sesi penilaian ini bukan untuk divisi Anda.", "FORBIDDEN");
}

export async function submitLeaderReview(sessions: LeaderReviewSessionRepository, reviews: LeaderReviewRepository, users: UserRepository, actor: Actor, sessionId: string, input: LeaderReviewInput) {
  const session = await findSession(sessions, sessionId);
  requireReviewer(actor, session);
  if (session.status !== "open") throw new AppError("Sesi penilaian sudah ditutup.", "CONFLICT");
  if (input.revieweeId === actor.id) throw new AppError("Anda tidak dapat menilai diri sendiri.", "VALIDATION");
  const reviewee = await users.findById(input.revieweeId);
  if (!session.participantIds.includes(input.revieweeId) || !reviewee || reviewee.status !== "active" || reviewee.divisionId !== session.divisionId) throw new AppError("Peserta penilaian tidak ditemukan.", "NOT_FOUND");
  if (input.scores.length !== session.criteria.length || input.scores.some((score) => !Number.isInteger(score) || score < 1 || score > LEADER_REVIEW_MAX_SCORE)) throw new AppError(`Isi nilai 1–${LEADER_REVIEW_MAX_SCORE} untuk setiap kriteria.`, "VALIDATION");
  const review: LeaderReview = { id: crypto.randomUUID(), sessionId: session.id, reviewerId: actor.id, revieweeId: reviewee.id, scores: input.scores, feedback: input.feedback?.trim() || undefined, createdAt: new Date().toISOString() };
  return reviews.create(review);
}

export function requireLeaderReviewMonitor(actor: Actor, divisionId: string) {
  requireActiveActor(actor);
  if (actor.role === "admin") return;
  if (actor.role !== "bod" || actor.divisionId !== divisionId) throw new AppError("Hasil penilaian hanya tersedia untuk SuperAdmin dan BOD divisi sesi.", "FORBIDDEN");
}

function latestReviews(reviews: LeaderReview[], sessionId: string) {
  const latest = new Map<string, LeaderReview>();
  for (const review of reviews) if (review.sessionId === sessionId) latest.set(`${review.reviewerId}:${review.revieweeId}`, review);
  return [...latest.values()];
}

const round = (value: number | null) => value === null ? null : Math.round(value * 100) / 100;
const mean = (values: number[]) => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
const byName = (left: { name: string }, right: { name: string }) => left.name.localeCompare(right.name, "id-ID");

export async function leaderReviewResults(sessions: LeaderReviewSessionRepository, reviews: LeaderReviewRepository, users: UserRepository, actor: Actor, sessionId: string) {
  const session = await findSession(sessions, sessionId);
  requireLeaderReviewMonitor(actor, session.divisionId);
  const [allUsers, allReviews] = await Promise.all([users.list(), reviews.list()]);
  const current = latestReviews(allReviews, session.id).filter((review) => review.reviewerId !== review.revieweeId && session.participantIds.includes(review.revieweeId));
  // Raw means of leaders with visible results, so the team average is rounded only once.
  const visible: { criteria: (number | null)[]; average: number | null }[] = [];
  const participants = allUsers.filter((user) => session.participantIds.includes(user.id)).map((user) => {
    const received = current.filter((review) => review.revieweeId === user.id);
    if (received.length < LEADER_REVIEW_MIN_REVIEWERS) return { id: user.id, name: user.name, criteria: session.criteria.map(() => null), average: null, reviewerCount: received.length, feedback: [] };
    const criteria = session.criteria.map((_, index) => mean(received.map((review) => review.scores[index])));
    const scored = criteria.filter((value): value is number => value !== null);
    // Sorted text, so the order of feedback does not reveal who submitted first.
    const feedback = received.map((review) => review.feedback).filter((text): text is string => Boolean(text)).sort((left, right) => left.localeCompare(right, "id-ID"));
    visible.push({ criteria, average: mean(scored) });
    return { id: user.id, name: user.name, criteria: criteria.map(round), average: round(mean(scored)), reviewerCount: received.length, feedback };
  }).sort(byName);
  const progress = allUsers.filter((user) => user.role === "user" && user.status === "active" && user.divisionId === session.divisionId).map((user) => ({
    id: user.id,
    name: user.name,
    completed: current.filter((review) => review.reviewerId === user.id).length,
    total: session.participantIds.filter((id) => id !== user.id).length,
  })).sort(byName);
  const numbers = (values: (number | null)[]) => values.filter((value): value is number => value !== null);
  const team = {
    criteria: session.criteria.map((_, index) => round(mean(numbers(visible.map((leader) => leader.criteria[index]))))),
    average: round(mean(numbers(visible.map((leader) => leader.average)))),
    leaderCount: visible.length,
  };
  return { session, participants, progress, team };
}

async function validSessionFields(users: UserRepository, divisionId: string, input: Pick<LeaderReviewSession, "title" | "criteria" | "participantIds">, existingParticipantIds: string[] = []) {
  const title = input.title.trim();
  const criteria = input.criteria.map((criterion) => criterion.trim());
  if (!title) throw new AppError("Nama sesi wajib diisi.", "VALIDATION");
  if (!criteria.length || criteria.some((criterion) => !criterion) || new Set(criteria.map((criterion) => criterion.toLocaleLowerCase("id-ID"))).size !== criteria.length) throw new AppError("Isi minimal satu kriteria dan pastikan tidak ada kriteria kosong atau ganda.", "VALIDATION");
  const participantIds = [...new Set(input.participantIds)];
  const members = new Set((await users.list()).filter((user) => user.role === "user" && user.status === "active" && user.divisionId === divisionId).map((user) => user.id));
  // Participants already in the session stay valid even if their account changed later.
  if (participantIds.length < 2 || participantIds.some((id) => !members.has(id) && !existingParticipantIds.includes(id))) throw new AppError("Pilih minimal dua peserta dari anggota aktif divisi sesi.", "VALIDATION");
  return { title, criteria, participantIds };
}

function requireNoOtherOpenSession(all: LeaderReviewSession[], divisionId: string, exceptId?: string) {
  if (all.some((session) => session.divisionId === divisionId && session.status === "open" && session.id !== exceptId)) throw new AppError("Divisi ini masih memiliki sesi penilaian yang dibuka. Tutup sesi tersebut terlebih dahulu.", "CONFLICT");
}

export async function createLeaderReviewSession(sessions: LeaderReviewSessionRepository, users: UserRepository, divisions: DivisionRepository, actor: Actor, input: LeaderReviewSessionInput) {
  requireAdmin(actor);
  const division = (await divisions.list()).find((item) => item.id === input.divisionId);
  if (!division || division.status !== "active") throw new AppError("Pilih divisi aktif untuk sesi penilaian.", "VALIDATION");
  const fields = await validSessionFields(users, division.id, input);
  requireNoOtherOpenSession(await sessions.list(), division.id);
  const now = new Date().toISOString();
  return sessions.create({ id: crypto.randomUUID(), divisionId: division.id, ...fields, status: "open", createdBy: actor.id, createdAt: now, updatedAt: now });
}

export async function updateLeaderReviewSession(sessions: LeaderReviewSessionRepository, reviews: LeaderReviewRepository, users: UserRepository, actor: Actor, sessionId: string, input: LeaderReviewSessionUpdate) {
  requireAdmin(actor);
  const all = await sessions.list();
  const session = all.find((item) => item.id === sessionId);
  if (!session) throw new AppError("Sesi penilaian tidak ditemukan.", "NOT_FOUND");
  const fields = await validSessionFields(users, session.divisionId, input, session.participantIds);
  if (fields.criteria.join("") !== session.criteria.join("") && (await reviews.list()).some((review) => review.sessionId === session.id)) throw new AppError("Kriteria tidak dapat diubah setelah penilaian masuk.", "CONFLICT");
  if (input.status === "open") requireNoOtherOpenSession(all, session.divisionId, session.id);
  return sessions.update({ ...session, ...fields, status: input.status, updatedAt: new Date().toISOString() });
}

export async function leaderReviewForm(sessions: LeaderReviewSessionRepository, reviews: LeaderReviewRepository, users: UserRepository, actor: Actor) {
  requireUserWorkspace(actor);
  const session = (await sessions.list()).find((item) => item.divisionId === actor.divisionId && item.status === "open");
  if (!session) return null;
  const [allUsers, allReviews] = await Promise.all([users.list(), reviews.list()]);
  const mine = latestReviews(allReviews, session.id).filter((review) => review.reviewerId === actor.id);
  const targets = allUsers.filter((user) => user.id !== actor.id && session.participantIds.includes(user.id) && user.status === "active" && user.divisionId === session.divisionId)
    // Presentation order as arranged by SuperAdmin on the session.
    .sort((left, right) => session.participantIds.indexOf(left.id) - session.participantIds.indexOf(right.id)).map((user) => {
    const review = mine.find((item) => item.revieweeId === user.id);
    return review ? { id: user.id, name: user.name, review: { scores: review.scores, feedback: review.feedback } } : { id: user.id, name: user.name };
  });
  return { session: { id: session.id, title: session.title, criteria: session.criteria }, targets };
}
