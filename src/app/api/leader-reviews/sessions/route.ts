import { NextResponse } from "next/server";

import { createLeaderReviewSession } from "@/application/leader-reviews";
import { leaderReviewSessionInputSchema, validatedInput } from "@/application/schemas";
import { divisions, leaderReviewSessions, users } from "@/infrastructure/container";
import { apiError } from "@/presentation/server/api-error";
import { currentActor } from "@/presentation/server/actor";

export async function POST(request: Request) {
  try {
    const actor = await currentActor();
    const input = validatedInput(leaderReviewSessionInputSchema, await request.json());
    return NextResponse.json(await createLeaderReviewSession(leaderReviewSessions, users, divisions, actor, input), { status: 201 });
  } catch (error) { return apiError(error); }
}
