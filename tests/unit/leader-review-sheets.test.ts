import { beforeEach, expect, it, vi } from "vitest";
import type { LeaderReview, LeaderReviewSession } from "@/domain/models";

const google = vi.hoisted(() => ({ get: vi.fn(), batchGet: vi.fn(), update: vi.fn(), append: vi.fn(), metadata: vi.fn(), batchUpdate: vi.fn() }));
vi.mock("@/infrastructure/google-sheets/client", () => ({ spreadsheetId: () => "synthetic-sheet", sheetsClient: () => ({ spreadsheets: { values: { get: google.get, batchGet: google.batchGet, update: google.update, append: google.append }, get: google.metadata, batchUpdate: google.batchUpdate } }) }));

beforeEach(() => { vi.resetModules(); vi.resetAllMocks(); google.update.mockResolvedValue({}); google.append.mockResolvedValue({}); google.batchUpdate.mockResolvedValue({}); });

const sessionHeaders = ["id", "division_id", "title", "criteria", "participant_ids", "status", "created_by", "created_at", "updated_at"];
const reviewHeaders = ["id", "session_id", "reviewer_id", "reviewee_id", "scores", "feedback", "created_at"];
const session: LeaderReviewSession = { id: "raker", divisionId: "executive", title: "Raker", criteria: ["Data", "Waktu"], participantIds: ["a", "b"], status: "open", createdBy: "sa", createdAt: "created", updatedAt: "updated" };
const sessionRow = ["raker", "executive", "Raker", '["Data","Waktu"]', '["a","b"]', "open", "sa", "created", "updated"];
const missingSheet = () => { google.get.mockRejectedValue({ code: 400 }); google.metadata.mockResolvedValue({ data: { sheets: [{ properties: { title: "Users" } }] } }); };

it("reads nothing and writes nothing while the leader review sheets do not exist", async () => {
  missingSheet();
  const { GoogleSheetsLeaderReviewSessionRepository, GoogleSheetsLeaderReviewRepository } = await import("@/infrastructure/google-sheets/repositories");
  await expect(new GoogleSheetsLeaderReviewSessionRepository().list()).resolves.toEqual([]);
  await expect(new GoogleSheetsLeaderReviewRepository().list()).resolves.toEqual([]);
  expect(google.update).not.toHaveBeenCalled(); expect(google.append).not.toHaveBeenCalled(); expect(google.batchUpdate).not.toHaveBeenCalled();
});

it("creates the session sheet with its header on first use, then appends the session", async () => {
  missingSheet();
  const { GoogleSheetsLeaderReviewSessionRepository } = await import("@/infrastructure/google-sheets/repositories");
  await new GoogleSheetsLeaderReviewSessionRepository().create(session);
  expect(google.batchUpdate).toHaveBeenCalledWith(expect.objectContaining({ requestBody: { requests: [{ addSheet: { properties: { title: "Leader Review Sessions", gridProperties: { frozenRowCount: 1 } } } }] } }));
  expect(google.update).toHaveBeenCalledWith(expect.objectContaining({ range: "'Leader Review Sessions'!A1:I1", requestBody: { values: [sessionHeaders] } }));
  expect(google.append).toHaveBeenCalledWith(expect.objectContaining({ range: "'Leader Review Sessions'!A:I", requestBody: { values: [sessionRow] } }));
});

it("parses sessions and refuses a sheet whose header differs, without writing", async () => {
  google.get.mockResolvedValue({ data: { values: [sessionHeaders, sessionRow] } });
  const { GoogleSheetsLeaderReviewSessionRepository } = await import("@/infrastructure/google-sheets/repositories");
  await expect(new GoogleSheetsLeaderReviewSessionRepository().list()).resolves.toEqual([session]);
  vi.resetModules();
  google.get.mockResolvedValue({ data: { values: [["id", "something_else"], sessionRow] } });
  const fresh = await import("@/infrastructure/google-sheets/repositories");
  await expect(new fresh.GoogleSheetsLeaderReviewSessionRepository().list()).rejects.toMatchObject({ code: "VALIDATION" });
  await expect(new fresh.GoogleSheetsLeaderReviewSessionRepository().create(session)).rejects.toMatchObject({ code: "VALIDATION" });
  expect(google.update).not.toHaveBeenCalled(); expect(google.append).not.toHaveBeenCalled();
});

it("updates only the row of the changed session", async () => {
  google.get.mockResolvedValue({ data: { values: [sessionHeaders, ["other", ...sessionRow.slice(1)], sessionRow] } });
  const { GoogleSheetsLeaderReviewSessionRepository } = await import("@/infrastructure/google-sheets/repositories");
  await new GoogleSheetsLeaderReviewSessionRepository().update({ ...session, status: "closed", updatedAt: "later" });
  expect(google.update).toHaveBeenCalledTimes(1);
  expect(google.update).toHaveBeenCalledWith(expect.objectContaining({ range: "'Leader Review Sessions'!A3:I3", requestBody: { values: [[...sessionRow.slice(0, 5), "closed", "sa", "created", "later"]] } }));
});

it("appends reviews and reads their scores back", async () => {
  const review: LeaderReview = { id: "r1", sessionId: "raker", reviewerId: "a", revieweeId: "b", scores: [4, 5], feedback: "Bagus", createdAt: "created" };
  const row = ["r1", "raker", "a", "b", "[4,5]", "Bagus", "created"];
  google.get.mockResolvedValue({ data: { values: [reviewHeaders, row] } });
  const { GoogleSheetsLeaderReviewRepository } = await import("@/infrastructure/google-sheets/repositories");
  const repository = new GoogleSheetsLeaderReviewRepository();
  await expect(repository.list()).resolves.toEqual([review]);
  await repository.create(review);
  expect(google.append).toHaveBeenCalledWith(expect.objectContaining({ range: "'Leader Reviews'!A:G", requestBody: { values: [row] } }));
  expect(google.batchUpdate).not.toHaveBeenCalled();
});

it("remembers a missing sheet briefly so navigation does not repeat Google requests", async () => {
  missingSheet();
  const { GoogleSheetsLeaderReviewSessionRepository } = await import("@/infrastructure/google-sheets/repositories");
  const repository = new GoogleSheetsLeaderReviewSessionRepository();
  await repository.list(); await repository.list(); await repository.list();
  expect(google.get).toHaveBeenCalledTimes(1);
  expect(google.metadata).toHaveBeenCalledTimes(1);
});

it("prepares the Leader Reviews tab when a session is created, before anyone reviews", async () => {
  missingSheet();
  const { GoogleSheetsLeaderReviewSessionRepository } = await import("@/infrastructure/google-sheets/repositories");
  await new GoogleSheetsLeaderReviewSessionRepository().create(session);
  const added = google.batchUpdate.mock.calls.map(([request]) => request.requestBody.requests[0].addSheet.properties.title);
  expect(added).toEqual(["Leader Review Sessions", "Leader Reviews"]);
  expect(google.update).toHaveBeenCalledWith(expect.objectContaining({ range: "'Leader Reviews'!A1:G1", requestBody: { values: [reviewHeaders] } }));
});

it("creates the Leader Reviews tab once when the first reviews arrive at the same moment", async () => {
  const existing = new Set<string>();
  google.get.mockImplementation(async ({ range }: { range: string }) => {
    if (!existing.has(range.split("'")[1])) throw { code: 400 };
    return { data: { values: [reviewHeaders] } };
  });
  google.metadata.mockImplementation(async () => ({ data: { sheets: [...existing].map((title) => ({ properties: { title } })) } }));
  google.batchUpdate.mockImplementation(async ({ requestBody }: { requestBody: { requests: { addSheet: { properties: { title: string } } }[] } }) => {
    const title = requestBody.requests[0].addSheet.properties.title;
    if (existing.has(title)) throw Object.assign(new Error("A sheet with this name already exists. googleapis.com"), { code: 400 });
    existing.add(title);
    return {};
  });
  const { GoogleSheetsLeaderReviewRepository } = await import("@/infrastructure/google-sheets/repositories");
  const repository = new GoogleSheetsLeaderReviewRepository();
  const review = (id: string): LeaderReview => ({ id, sessionId: "raker", reviewerId: id, revieweeId: "b", scores: [3], createdAt: "created" });
  const results = await Promise.allSettled(["a", "c", "d"].map((id) => repository.create(review(id))));
  expect(results.map((result) => result.status)).toEqual(["fulfilled", "fulfilled", "fulfilled"]);
  expect(google.batchUpdate).toHaveBeenCalledTimes(1);
  expect(google.append).toHaveBeenCalledTimes(3);
});
