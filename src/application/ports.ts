import type { ActionPlan, ActionPlanApproval, ActionPlanAttachment, ActionPlanStatus, CollaborativeNote, Division, LeaderReview, LeaderReviewSession, NoteImage, NoteWorkspace, NoteWorkspaceMember, User, WeeklyPlan } from "@/domain/models";

export interface LeaderReviewSessionRepository {
  list(): Promise<LeaderReviewSession[]>;
  create(session: LeaderReviewSession): Promise<LeaderReviewSession>;
  update(session: LeaderReviewSession): Promise<LeaderReviewSession>;
}

export interface LeaderReviewRepository {
  list(): Promise<LeaderReview[]>;
  create(review: LeaderReview): Promise<LeaderReview>;
}

export interface DivisionRepository {
  list(): Promise<Division[]>;
  create(division: Division): Promise<Division>;
  update(division: Division): Promise<Division>;
}

export interface ActionPlanApprovalRepository {
  list(): Promise<ActionPlanApproval[]>;
  create(approval: ActionPlanApproval): Promise<ActionPlanApproval>;
}

export interface UserRepository {
  list(): Promise<User[]>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  create(user: User): Promise<User>;
  update(user: User): Promise<User>;
  remove(id: string): Promise<void>;
  createActionPlanSheet(sheetName: string): Promise<void>;
}

export interface ActionPlanRepository {
  list(sheetName: string): Promise<ActionPlan[]>;
  findById(sheetName: string, id: string): Promise<ActionPlan | null>;
  create(sheetName: string, plan: ActionPlan): Promise<ActionPlan>;
  createMany(sheetName: string, plans: ActionPlan[]): Promise<ActionPlan[]>;
  update(sheetName: string, plan: ActionPlan): Promise<ActionPlan>;
  softDelete(sheetName: string, id: string, deletedAt: string, deletedBy: string): Promise<void>;
  hardDelete(sheetName: string, id: string): Promise<void>;
}

export interface WeeklyPlanRepository {
  list(): Promise<WeeklyPlan[]>;
  findById(id: string): Promise<WeeklyPlan | null>;
  create(plan: WeeklyPlan): Promise<WeeklyPlan>;
  update(plan: WeeklyPlan): Promise<WeeklyPlan>;
  softDelete(id: string, deletedAt: string, deletedBy: string): Promise<void>;
  hardDelete(id: string): Promise<void>;
}

export interface AttachmentStorage {
  upload(input: { name: string; mimeType: string; content: Buffer; folder: { userId: string; userName: string; actionPlanId: string } }): Promise<ActionPlanAttachment>;
  download(id: string): Promise<Buffer>;
  trash(id: string): Promise<void>;
  hardDelete(id: string): Promise<void>;
}

export interface StatusRepository {
  list(): Promise<ActionPlanStatus[]>;
  create(status: ActionPlanStatus): Promise<ActionPlanStatus>;
  update(status: ActionPlanStatus): Promise<ActionPlanStatus>;
}

export interface NoteWorkspaceRepository {
  listForUser(userId: string): Promise<NoteWorkspace[]>;
  findById(id: string): Promise<NoteWorkspace | null>;
  createWithOwner(workspace: NoteWorkspace, owner: NoteWorkspaceMember): Promise<NoteWorkspace>;
  listMembers(workspaceId: string): Promise<NoteWorkspaceMember[]>;
  addMember(member: NoteWorkspaceMember): Promise<NoteWorkspaceMember>;
  removeMember(workspaceId: string, userId: string): Promise<void>;
  remove(id: string): Promise<void>;
}

export interface NoteRepository {
  listByWorkspace(workspaceId: string): Promise<CollaborativeNote[]>;
  findById(id: string): Promise<CollaborativeNote | null>;
  create(note: CollaborativeNote): Promise<CollaborativeNote>;
  updateTitle(note: CollaborativeNote, expectedTitleUpdatedAt: string): Promise<CollaborativeNote | null>;
  remove(id: string): Promise<void>;
}

export interface NoteImageRepository {
  listByNote(noteId: string): Promise<NoteImage[]>;
  findById(id: string): Promise<NoteImage | null>;
  countByNote(noteId: string): Promise<number>;
  countByWorkspace(workspaceId: string): Promise<number>;
  create(image: NoteImage): Promise<NoteImage>;
  remove(id: string): Promise<void>;
}

export interface NoteImageStorage {
  upload(input: { name: string; mimeType: string; content: Buffer; folder: { workspaceId: string; noteId: string } }): Promise<{ id: string; name: string; mimeType: string }>;
  download(id: string): Promise<Buffer>;
  trash(id: string): Promise<void>;
  restore(id: string): Promise<void>;
}
