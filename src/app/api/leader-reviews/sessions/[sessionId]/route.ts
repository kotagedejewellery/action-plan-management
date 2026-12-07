import { NextResponse } from "next/server";

import { updateLeaderReviewSession } from "@/application/leader-reviews";
import { leaderReviewSessionUpdateSchema, validatedInput } from "@/application/schemas";
import { leaderReviews, leaderReviewSessions, users } from "@/infrastructure/container";
import { apiError } from "@/presentation/server/api-error";
import { currentActor } from "@/presentation/server/actor";

export async function PATCH(request: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  try {
    const actor = await currentActor();
    const input = validatedInput(leaderReviewSessionUpdateSchema, await request.json());
    return NextResponse.json(await updateLeaderReviewSession(leaderReviewSessions, leaderReviews, users, actor, (await params).sessionId, input));
  } catch (error) { return apiError(error); }
}
