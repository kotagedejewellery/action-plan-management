import { describe, expect, it } from "vitest";

import { createLeaderReviewSession, leaderReviewForm, leaderReviewResults, submitLeaderReview, updateLeaderReviewSession } from "@/application/leader-reviews";
import type { DivisionRepository, LeaderReviewRepository, LeaderReviewSessionRepository, UserRepository } from "@/application/ports";
import type { Actor, Division, LeaderReview, LeaderReviewSession, User } from "@/domain/models";

const executive: Division = { id: "executive", name: "Executive Team", bodUserId: "lead", monitorUserIds: ["joko"], status: "active", createdAt: "", updatedAt: "" };
const marketing: Division = { id: "marketing", name: "Branding Marketing", bodUserId: "lead-bm", status: "active", createdAt: "", updatedAt: "" };
const person = (id: string, divisionId = executive.id, overrides: Partial<User> = {}): User => ({ id, name: `Leader ${id.toUpperCase()}`, email: `${id}@example.test`, passwordHash: "hash", role: "user", status: "active", divisionId, sheetName: `sheet_${id}`, createdAt: "", updatedAt: "", ...overrides });
const accounts = [person("a"), person("b"), person("c"), person("d"), person("m", marketing.id), person("off", executive.id, { status: "inactive" }), person("lead", executive.id, { role: "bod", sheetName: "" }), person("joko", executive.id, { role: "bod", sheetName: "" }), person("sa", undefined, { role: "admin", sheetName: "" })];
const actor = (id: string): Actor => {
  const user = accounts.find((item) => item.id === id)!;
  return { id: user.id, name: user.name, email: user.email, role: user.role, status: user.status, sheetName: user.sheetName, divisionId: user.role === "admin" ? undefined : user.divisionId };
};
const openSession: LeaderReviewSession = { id: "raker", divisionId: executive.id, title: "Raker Desember 2026", criteria: ["Ketepatan data", "Kejelasan penyampaian"], participantIds: ["a", "b", "c"], status: "open", createdBy: "sa", createdAt: "2026-12-07T00:00:00.000Z", updatedAt: "2026-12-07T00:00:00.000Z" };

function setup(initialSessions: LeaderReviewSession[] = [openSession]) {
  const sessionRows = [...initialSessions];
  const reviewRows: LeaderReview[] = [];
  const sessions: LeaderReviewSessionRepository = {
    list: async () => sessionRows,
    create: async (session) => { sessionRows.push(session); return session; },
    update: async (session) => { sessionRows.splice(sessionRows.findIndex((item) => item.id === session.id), 1, session); return session; },
  };
  const reviews: LeaderReviewRepository = { list: async () => reviewRows, create: async (review) => { reviewRows.push(review); return review; } };
  const users: UserRepository = { list: async () => accounts, findById: async (id) => accounts.find((item) => item.id === id) ?? null, findByEmail: async () => null, create: async (item) => item, update: async (item) => item, remove: async () => undefined, createActionPlanSheet: async () => undefined };
  const divisions: DivisionRepository = { list: async () => [executive, marketing], create: async (item) => item, update: async (item) => item };
  return { sessions, reviews, users, divisions, sessionRows, reviewRows };
}

describe("submitting a leader review", () => {
  it("stores a member's scores and feedback for a fellow participant", async () => {
    const fixture = setup();
    await submitLeaderReview(fixture.sessions, fixture.reviews, fixture.users, actor("a"), "raker", { revieweeId: "b", scores: [4, 5], feedback: "  Data lengkap  " });
    expect(fixture.reviewRows).toEqual([expect.objectContaining({ sessionId: "raker", reviewerId: "a", revieweeId: "b", scores: [4, 5], feedback: "Data lengkap" })]);
  });

  it("rejects self review, non-participants, other divisions, monitors and admins", async () => {
    const fixture = setup();
    const submit = (by: string, revieweeId: string) => submitLeaderReview(fixture.sessions, fixture.reviews, fixture.users, actor(by), "raker", { revieweeId, scores: [3, 3] });
    await expect(submit("a", "a")).rejects.toMatchObject({ code: "VALIDATION" });
    await expect(submit("a", "m")).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(submit("m", "a")).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(submit("joko", "a")).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(submit("sa", "a")).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(fixture.reviewRows).toEqual([]);
  });

  it("requires one whole score from 1 to 5 for every criterion", async () => {
    const fixture = setup();
    for (const scores of [[4], [4, 6], [0, 3], [3.5, 3]]) {
      await expect(submitLeaderReview(fixture.sessions, fixture.reviews, fixture.users, actor("a"), "raker", { revieweeId: "b", scores })).rejects.toMatchObject({ code: "VALIDATION" });
    }
    expect(fixture.reviewRows).toEqual([]);
  });

  it("refuses reviews once the session is closed", async () => {
    const fixture = setup([{ ...openSession, status: "closed" }]);
    await expect(submitLeaderReview(fixture.sessions, fixture.reviews, fixture.users, actor("a"), "raker", { revieweeId: "b", scores: [3, 3] })).rejects.toMatchObject({ code: "CONFLICT" });
  });
});

describe("leader review results", () => {
  async function reviewed() {
    const fixture = setup();
    const submit = (by: string, revieweeId: string, scores: number[], feedback?: string) => submitLeaderReview(fixture.sessions, fixture.reviews, fixture.users, actor(by), "raker", { revieweeId, scores, feedback });
    await submit("a", "b", [4, 5], "Versi lama");
    await submit("a", "b", [2, 3], "Perjelas sumber data");
    await submit("c", "b", [5, 5]);
    await submit("d", "b", [3, 4], "Contoh data kurang");
    await submit("b", "a", [3, 4], "Waktu presentasi pas");
    return fixture;
  }

  it("averages the latest review of each reviewer once three reviewers have scored, without revealing who wrote what", async () => {
    const fixture = await reviewed();
    const results = await leaderReviewResults(fixture.sessions, fixture.reviews, fixture.users, actor("sa"), "raker");
    expect(results.participants.find((item) => item.id === "b")).toEqual({ id: "b", name: "Leader B", criteria: [3.33, 4], average: 3.67, reviewerCount: 3, feedback: ["Contoh data kurang", "Perjelas sumber data"] });
    expect(JSON.stringify(results.participants)).not.toMatch(/reviewerId|@example|Versi lama/);
  });

  it("withholds scores and feedback of a participant with fewer than three reviewers", async () => {
    const fixture = await reviewed();
    const results = await leaderReviewResults(fixture.sessions, fixture.reviews, fixture.users, actor("sa"), "raker");
    expect(results.participants.find((item) => item.id === "a")).toEqual({ id: "a", name: "Leader A", criteria: [null, null], average: null, reviewerCount: 1, feedback: [] });
    expect(results.participants.find((item) => item.id === "c")).toEqual({ id: "c", name: "Leader C", criteria: [null, null], average: null, reviewerCount: 0, feedback: [] });
    expect(JSON.stringify(results)).not.toMatch(/Waktu presentasi pas/);
  });

  it("averages the team per criterion over leaders with visible results, rounding once", async () => {
    const fixture = await reviewed();
    const submit = (by: string, scores: number[]) => submitLeaderReview(fixture.sessions, fixture.reviews, fixture.users, actor(by), "raker", { revieweeId: "a", scores });
    await submit("c", [4, 4]);
    await submit("d", [5, 3]);
    const results = await leaderReviewResults(fixture.sessions, fixture.reviews, fixture.users, actor("sa"), "raker");
    // Leader B [3.333, 4] and Leader A [4, 3.667]; Leader C has no reviews and stays out.
    expect(results.team).toEqual({ criteria: [3.67, 3.83], average: 3.75, leaderCount: 2 });
  });

  it("has no team average before any leader reaches three reviewers", async () => {
    const fixture = setup();
    const results = await leaderReviewResults(fixture.sessions, fixture.reviews, fixture.users, actor("sa"), "raker");
    expect(results.team).toEqual({ criteria: [null, null], average: null, leaderCount: 0 });
  });

  it("reports how many participants each active member has reviewed", async () => {
    const fixture = await reviewed();
    const results = await leaderReviewResults(fixture.sessions, fixture.reviews, fixture.users, actor("sa"), "raker");
    expect(results.progress).toEqual([
      { id: "a", name: "Leader A", completed: 1, total: 2 },
      { id: "b", name: "Leader B", completed: 1, total: 2 },
      { id: "c", name: "Leader C", completed: 1, total: 2 },
      { id: "d", name: "Leader D", completed: 1, total: 3 },
    ]);
  });

  it("shows results only to SuperAdmin and the BOD of the session division", async () => {
    const fixture = await reviewed();
    const read = (by: Actor) => leaderReviewResults(fixture.sessions, fixture.reviews, fixture.users, by, "raker");
    await expect(read(actor("lead"))).resolves.toMatchObject({ session: { id: "raker" } });
    await expect(read(actor("joko"))).resolves.toMatchObject({ session: { id: "raker" } });
    await expect(read({ ...actor("lead"), id: "lead-bm", divisionId: marketing.id })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(read(actor("a"))).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
});

describe("managing leader review sessions", () => {
  const input = { divisionId: executive.id, title: " Raker Desember 2026 ", criteria: [" Ketepatan data ", "Kejelasan penyampaian"], participantIds: ["a", "b", "c"] };

  it("lets only SuperAdmin open a session for active members of one division", async () => {
    const fixture = setup([]);
    await expect(createLeaderReviewSession(fixture.sessions, fixture.users, fixture.divisions, actor("joko"), input)).rejects.toMatchObject({ code: "FORBIDDEN" });
    const created = await createLeaderReviewSession(fixture.sessions, fixture.users, fixture.divisions, actor("sa"), input);
    expect(created).toMatchObject({ divisionId: executive.id, title: "Raker Desember 2026", criteria: ["Ketepatan data", "Kejelasan penyampaian"], participantIds: ["a", "b", "c"], status: "open", createdBy: "sa" });
    expect(fixture.sessionRows).toHaveLength(1);
  });

  it("rejects participants outside the division, inactive members, BOD accounts and fewer than two participants", async () => {
    const fixture = setup([]);
    for (const participantIds of [["a", "m"], ["a", "off"], ["a", "lead"], ["a"]]) {
      await expect(createLeaderReviewSession(fixture.sessions, fixture.users, fixture.divisions, actor("sa"), { ...input, participantIds })).rejects.toMatchObject({ code: "VALIDATION" });
    }
    await expect(createLeaderReviewSession(fixture.sessions, fixture.users, fixture.divisions, actor("sa"), { ...input, criteria: ["Data", " data "] })).rejects.toMatchObject({ code: "VALIDATION" });
    expect(fixture.sessionRows).toEqual([]);
  });

  it("keeps a single open session per division", async () => {
    const fixture = setup();
    await expect(createLeaderReviewSession(fixture.sessions, fixture.users, fixture.divisions, actor("sa"), input)).rejects.toMatchObject({ code: "CONFLICT" });
    await updateLeaderReviewSession(fixture.sessions, fixture.reviews, fixture.users, actor("sa"), "raker", { ...openSession, status: "closed" });
    await expect(createLeaderReviewSession(fixture.sessions, fixture.users, fixture.divisions, actor("sa"), input)).resolves.toMatchObject({ status: "open" });
    await expect(updateLeaderReviewSession(fixture.sessions, fixture.reviews, fixture.users, actor("sa"), "raker", { ...openSession, status: "open" })).rejects.toMatchObject({ code: "CONFLICT" });
  });

  it("locks the criteria once a review has been submitted", async () => {
    const fixture = setup();
    await updateLeaderReviewSession(fixture.sessions, fixture.reviews, fixture.users, actor("sa"), "raker", { ...openSession, criteria: ["Ketepatan data", "Kejelasan", "Tindak lanjut"] });
    await submitLeaderReview(fixture.sessions, fixture.reviews, fixture.users, actor("a"), "raker", { revieweeId: "b", scores: [4, 4, 4] });
    await expect(updateLeaderReviewSession(fixture.sessions, fixture.reviews, fixture.users, actor("sa"), "raker", { ...openSession, criteria: ["Ketepatan data"] })).rejects.toMatchObject({ code: "CONFLICT" });
    await expect(updateLeaderReviewSession(fixture.sessions, fixture.reviews, fixture.users, actor("sa"), "raker", { ...openSession, criteria: ["Ketepatan data", "Kejelasan", "Tindak lanjut"], title: "Raker Akhir Tahun" })).resolves.toMatchObject({ title: "Raker Akhir Tahun" });
  });
});

describe("leader review form", () => {
  it("lists fellow participants with the member's latest review and never other members' reviews", async () => {
    const fixture = setup();
    await submitLeaderReview(fixture.sessions, fixture.reviews, fixture.users, actor("a"), "raker", { revieweeId: "b", scores: [2, 2] });
    await submitLeaderReview(fixture.sessions, fixture.reviews, fixture.users, actor("a"), "raker", { revieweeId: "b", scores: [4, 5], feedback: "Bagus" });
    await submitLeaderReview(fixture.sessions, fixture.reviews, fixture.users, actor("c"), "raker", { revieweeId: "b", scores: [1, 1] });
    const form = await leaderReviewForm(fixture.sessions, fixture.reviews, fixture.users, actor("a"));
    expect(form?.session.id).toBe("raker");
    expect(form?.targets).toEqual([
      { id: "b", name: "Leader B", review: { scores: [4, 5], feedback: "Bagus" } },
      { id: "c", name: "Leader C" },
    ]);
  });

  it("lists fellow participants in the presentation order set on the session", async () => {
    const fixture = setup([{ ...openSession, participantIds: ["c", "a", "b"] }]);
    const form = await leaderReviewForm(fixture.sessions, fixture.reviews, fixture.users, actor("a"));
    expect(form?.targets.map((target) => target.id)).toEqual(["c", "b"]);
  });

  it("keeps the presentation order SuperAdmin saves on the session", async () => {
    const fixture = setup();
    await expect(updateLeaderReviewSession(fixture.sessions, fixture.reviews, fixture.users, actor("sa"), "raker", { ...openSession, participantIds: ["b", "c", "a"] })).resolves.toMatchObject({ participantIds: ["b", "c", "a"] });
  });

  it("returns no form for members of a division without an open session", async () => {
    const fixture = setup();
    await expect(leaderReviewForm(fixture.sessions, fixture.reviews, fixture.users, actor("m"))).resolves.toBeNull();
  });
});

describe("sessions whose participants changed after opening", () => {
  const withInactive = () => {
    const fixture = setup([{ ...openSession, participantIds: ["a", "b", "c", "off"] }]);
    return fixture;
  };

  it("can still be closed and reopened when a participant became inactive", async () => {
    const fixture = withInactive();
    const session = { ...openSession, participantIds: ["a", "b", "c", "off"] };
    await expect(updateLeaderReviewSession(fixture.sessions, fixture.reviews, fixture.users, actor("sa"), "raker", { ...session, status: "closed" })).resolves.toMatchObject({ status: "closed", participantIds: ["a", "b", "c", "off"] });
    await expect(updateLeaderReviewSession(fixture.sessions, fixture.reviews, fixture.users, actor("sa"), "raker", { ...session, status: "open" })).resolves.toMatchObject({ status: "open" });
  });

  it("lets SuperAdmin drop the inactive participant but not add new ineligible ones", async () => {
    const fixture = withInactive();
    await expect(updateLeaderReviewSession(fixture.sessions, fixture.reviews, fixture.users, actor("sa"), "raker", { ...openSession, participantIds: ["a", "b", "c"] })).resolves.toMatchObject({ participantIds: ["a", "b", "c"] });
    await expect(updateLeaderReviewSession(fixture.sessions, fixture.reviews, fixture.users, actor("sa"), "raker", { ...openSession, participantIds: ["a", "b", "m"] })).rejects.toMatchObject({ code: "VALIDATION" });
  });
});
