import { NextResponse } from "next/server";

import { leaderReviewResults } from "@/application/leader-reviews";
import { leaderReviews, leaderReviewSessions, users } from "@/infrastructure/container";
import { apiError } from "@/presentation/server/api-error";
import { currentActor } from "@/presentation/server/actor";

export async function GET(_request: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  try {
    const actor = await currentActor();
    return NextResponse.json(await leaderReviewResults(leaderReviewSessions, leaderReviews, users, actor, (await params).sessionId), { headers: { "cache-control": "no-store" } });
  } catch (error) { return apiError(error); }
}
