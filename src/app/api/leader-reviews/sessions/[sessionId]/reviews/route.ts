import { NextResponse } from "next/server";

import { submitLeaderReview } from "@/application/leader-reviews";
import { leaderReviewInputSchema, validatedInput } from "@/application/schemas";
import { leaderReviews, leaderReviewSessions, users } from "@/infrastructure/container";
import { apiError } from "@/presentation/server/api-error";
import { currentActor } from "@/presentation/server/actor";

export async function POST(request: Request, { params }: { params: Promise<{ sessionId: string }> }) {
  try {
    const actor = await currentActor();
    const input = validatedInput(leaderReviewInputSchema, await request.json());
    const review = await submitLeaderReview(leaderReviewSessions, leaderReviews, users, actor, (await params).sessionId, input);
    return NextResponse.json({ revieweeId: review.revieweeId, scores: review.scores, feedback: review.feedback }, { status: 201 });
  } catch (error) { return apiError(error); }
}
