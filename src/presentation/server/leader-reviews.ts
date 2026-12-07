import type { Actor } from "@/domain/models";
import { leaderReviewSessions } from "@/infrastructure/container";

// Menu visibility only; every page and API still enforces access server-side.
export async function hasLeaderReviewAccess(actor: Actor) {
  if (actor.role === "admin") return true;
  if (!actor.divisionId) return false;
  try {
    return (await leaderReviewSessions.list()).some((session) => session.divisionId === actor.divisionId && (actor.role === "bod" || session.status === "open"));
  } catch {
    return false;
  }
}
