import { leaderReviewForm, leaderReviewResults } from "@/application/leader-reviews";
import { toSafeUser } from "@/domain/models";
import { divisions, leaderReviews, leaderReviewSessions, users } from "@/infrastructure/container";
import { DivisionUnavailable } from "@/presentation/components/division-unavailable";
import { LeaderReviewAdminWorkspace, LeaderReviewEmpty, LeaderReviewFormWorkspace, LeaderReviewMonitorWorkspace } from "@/presentation/components/leader-review-workspace";
import { currentActor } from "@/presentation/server/actor";

export default async function LeaderReviewsPage({ searchParams }: { searchParams: Promise<{ sessionId?: string }> }) {
  const actor = await currentActor();
  if (actor.role !== "admin" && !actor.divisionId) return <DivisionUnavailable />;

  if (actor.role === "user") {
    const form = await leaderReviewForm(leaderReviewSessions, leaderReviews, users, actor);
    return form ? <LeaderReviewFormWorkspace form={form} /> : <LeaderReviewEmpty title="Belum ada sesi yang dibuka" text="Penilaian presentasi akan muncul di sini ketika SuperAdmin membuka sesi untuk divisi Anda." />;
  }

  const { sessionId } = await searchParams;
  const visible = (await leaderReviewSessions.list())
    .filter((session) => actor.role === "admin" || session.divisionId === actor.divisionId)
    .sort((left, right) => Number(right.status === "open") - Number(left.status === "open") || right.createdAt.localeCompare(left.createdAt));
  const selected = visible.find((session) => session.id === sessionId) ?? visible[0];
  const results = selected ? await leaderReviewResults(leaderReviewSessions, leaderReviews, users, actor, selected.id) : null;

  if (actor.role === "bod") return results ? <LeaderReviewMonitorWorkspace sessions={visible} results={results} divisionName={actor.divisionName} /> : <LeaderReviewEmpty title="Belum ada sesi penilaian" text="Hasil penilaian presentasi divisi Anda akan tampil di sini setelah SuperAdmin membuka sesi." />;

  const [allDivisions, allUsers, allReviews] = await Promise.all([divisions.list(), users.list(), leaderReviews.list()]);
  const participantIds = new Set(visible.flatMap((session) => session.participantIds));
  const members = allUsers.filter((user) => (user.role === "user" && user.status === "active" && user.divisionId) || participantIds.has(user.id)).map(toSafeUser);
  const reviewedSessionIds = [...new Set(allReviews.map((review) => review.sessionId))];
  return <LeaderReviewAdminWorkspace key={results?.session.id ?? "none"} sessions={visible} divisions={allDivisions} members={members} reviewedSessionIds={reviewedSessionIds} results={results} />;
}
