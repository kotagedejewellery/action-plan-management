import { beforeEach, expect, it, vi } from "vitest";
import type { LeaderReview, LeaderReviewSession, User } from "@/domain/models";

vi.mock("@/auth", () => ({ auth: vi.fn() }));
vi.mock("@/infrastructure/container", () => ({
  users: { list: vi.fn(), findById: vi.fn() },
  divisions: { list: vi.fn() },
  leaderReviewSessions: { list: vi.fn(), create: vi.fn(), update: vi.fn() },
  leaderReviews: { list: vi.fn(), create: vi.fn() },
}));

import { auth } from "@/auth";
import { divisions, leaderReviews, leaderReviewSessions, users } from "@/infrastructure/container";
import { POST as createSession } from "@/app/api/leader-reviews/sessions/route";
import { PATCH as updateSession } from "@/app/api/leader-reviews/sessions/[sessionId]/route";
import { POST as submitReview } from "@/app/api/leader-reviews/sessions/[sessionId]/reviews/route";
import { GET as results } from "@/app/api/leader-reviews/sessions/[sessionId]/results/route";

const account = (id: string, role: User["role"], divisionId?: string): User => ({ id, role, divisionId, name: `Nama ${id}`, email: `${id}@example.test`, passwordHash: "synthetic-hash", status: "active", sheetName: role === "user" ? `sheet_${id}` : "", createdAt: "", updatedAt: "" });
const records = [account("sa", "admin"), account("joko", "bod"), ...["a", "b", "c", "d"].map((id) => account(id, "user", "executive"))];
const session: LeaderReviewSession = { id: "raker", divisionId: "executive", title: "Raker", criteria: ["Data"], participantIds: ["a", "b"], status: "open", createdBy: "sa", createdAt: "", updatedAt: "" };
const stored: LeaderReview[] = [];
const context = { params: Promise.resolve({ sessionId: "raker" }) };
const json = (body: unknown, method = "POST") => new Request("http://localhost/api/leader-reviews", { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
const login = (id: string) => vi.mocked(auth).mockResolvedValue({ user: { id, role: "user" } } as never);

beforeEach(() => {
  vi.resetAllMocks();
  stored.length = 0;
  vi.mocked(users.list).mockResolvedValue(records);
  vi.mocked(users.findById).mockImplementation(async (id) => records.find((user) => user.id === id) ?? null);
  vi.mocked(divisions.list).mockResolvedValue([{ id: "executive", name: "Executive Team", bodUserId: "lead", monitorUserIds: ["joko"], status: "active", createdAt: "", updatedAt: "" }]);
  vi.mocked(leaderReviewSessions.list).mockResolvedValue([session]);
  vi.mocked(leaderReviewSessions.update).mockImplementation(async (item) => item);
  vi.mocked(leaderReviews.list).mockImplementation(async () => stored);
  vi.mocked(leaderReviews.create).mockImplementation(async (review) => { stored.push(review); return review; });
});

it("lets a member submit a review and keeps results away from members", async () => {
  login("a");
  const response = await submitReview(json({ revieweeId: "b", scores: [5], feedback: "Jelas" }), context);
  expect(response.status).toBe(201);
  expect(stored).toEqual([expect.objectContaining({ reviewerId: "a", revieweeId: "b", scores: [5] })]);
  expect((await results(new Request("http://localhost"), context)).status).toBe(403);
});

it("returns anonymous results to a BOD Monitor of the session division but refuses their reviews", async () => {
  login("joko");
  stored.push(...["a", "c", "d"].map((reviewerId) => ({ id: `r-${reviewerId}`, sessionId: "raker", reviewerId, revieweeId: "b", scores: [4], feedback: reviewerId === "a" ? "Rapi" : undefined, createdAt: "" })));
  const response = await results(new Request("http://localhost"), context);
  expect(response.status).toBe(200);
  const body = await response.json();
  expect(body.participants.find((item: { id: string }) => item.id === "b")).toMatchObject({ average: 4, feedback: ["Rapi"] });
  expect(JSON.stringify(body)).not.toMatch(/reviewerId|passwordHash|synthetic-hash/);
  expect((await submitReview(json({ revieweeId: "b", scores: [5] }), context)).status).toBe(403);
});

it("validates request bodies and restricts session management to SuperAdmin", async () => {
  login("a");
  expect((await submitReview(json({ revieweeId: "b", scores: "lima" }), context)).status).toBe(400);
  expect((await createSession(json({ divisionId: "executive", title: "Raker", criteria: ["Data"], participantIds: ["a", "b"] }))).status).toBe(403);
  login("sa");
  const closed = await updateSession(json({ title: "Raker", criteria: ["Data"], participantIds: ["a", "b"], status: "closed" }, "PATCH"), context);
  expect(closed.status).toBe(200);
  expect(await closed.json()).toMatchObject({ status: "closed" });
});
