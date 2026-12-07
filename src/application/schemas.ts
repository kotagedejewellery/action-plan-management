import { z } from "zod";
import { AppError } from "./errors";

export const dashboardPeriodInputSchema = z.object({
  from: z.string().date("Isi tanggal mulai yang valid."),
  to: z.string().date("Isi tanggal akhir yang valid."),
}).refine((period) => period.from <= period.to, {
  message: "Tanggal akhir harus sama dengan atau setelah tanggal mulai.",
  path: ["to"],
});

export const userInputSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter."),
  email: z.string().trim().email("Email tidak valid."),
  role: z.enum(["admin", "bod", "user"]),
  status: z.enum(["active", "inactive"]),
  divisionId: z.union([z.string().uuid("Divisi tidak valid."), z.literal("")]).optional(),
  password: z.union([z.string().min(8, "Password minimal 8 karakter."), z.literal("")]).optional(),
});

export const createUserInputSchema = userInputSchema.extend({ password: z.string().min(8, "Password minimal 8 karakter.") });
export const deleteUserInputSchema = z.object({ confirmationEmail: z.string().trim().email("Ketik email akun yang valid untuk mengonfirmasi.") });

export const actionPlanInputSchema = z.object({
  id: z.string().uuid().optional(),
  date: z.string().date("Tanggal tidak valid."),
  task: z.string().trim().min(1, "Action Plan wajib diisi."),
  morningStatus: z.string().trim().min(1, "Status pagi wajib dipilih."),
  afternoonStatus: z.string().trim().optional(),
  resultLink: z.union([z.string().url("Link Hasil harus berupa URL."), z.literal("")]).optional(),
  note: z.string().trim().optional(),
  weeklyPlanId: z.preprocess((value) => value === null || value === "" || value === "null" ? undefined : value, z.string().uuid().optional()),
  updatedAt: z.string().datetime().optional(),
});

export const weeklyPlanInputSchema = z.object({
  title: z.string().trim().min(1, "Judul rencana mingguan wajib diisi."),
  weekStart: z.string().date("Tanggal mulai minggu tidak valid."),
  weekdays: z.array(z.coerce.number().int().min(1).max(5)).min(1, "Pilih minimal satu hari kerja.").refine((days) => new Set(days).size === days.length, "Hari kerja tidak boleh duplikat."),
  morningStatus: z.string().trim().min(1, "Status pagi wajib dipilih."),
  note: z.string().trim().optional(),
});

export const weeklyPlanUpdateSchema = z.object({
  title: z.string().trim().min(1, "Judul rencana mingguan wajib diisi."),
  note: z.string().trim().optional(),
  updatedAt: z.string().datetime().optional(),
});

export const statusInputSchema = z.object({ label: z.string().trim().min(1, "Nama status wajib diisi.").max(50), isCompleted: z.boolean().optional().default(false) });
export const statusUpdateSchema = z.object({ isActive: z.boolean(), isCompleted: z.boolean() });

export const divisionInputSchema = z.object({
  name: z.string().trim().min(2, "Nama divisi minimal 2 karakter.").max(100),
  status: z.enum(["active", "inactive"]),
  bodUserId: z.union([z.string().min(1), z.literal("")]).optional(),
  monitorUserIds: z.array(z.string().min(1)).refine((ids) => new Set(ids).size === ids.length, "BOD Monitor tidak boleh duplikat.").optional(),
  approvalRequired: z.boolean().optional(),
  updatedAt: z.string().datetime().optional(),
});

export const approvalDecisionSchema = z.object({
  decision: z.enum(["approved", "rejected"]),
  note: z.string().trim().max(2_000, "Catatan maksimal 2.000 karakter.").optional(),
}).superRefine((input, context) => {
  if (input.decision === "rejected" && !input.note) context.addIssue({ code: "custom", path: ["note"], message: "Alasan penolakan wajib diisi." });
});

export const noteWorkspaceInputSchema = z.object({ name: z.string().trim().min(2, "Nama workspace minimal 2 karakter.").max(100) });
export const noteWorkspaceDeleteInputSchema = z.object({ confirmationName: z.string().trim().min(2, "Ketik nama workspace untuk mengonfirmasi penghapusan.").max(100) });
export const noteInviteInputSchema = z.object({ email: z.string().trim().email("Email tidak valid.") });
export const noteInputSchema = z.object({ title: z.string().trim().min(1, "Judul catatan wajib diisi.").max(200) });
export const noteRenameInputSchema = noteInputSchema.extend({ titleUpdatedAt: z.string().datetime("Versi judul catatan tidak valid.") });

const leaderReviewSessionFields = {
  title: z.string().trim().min(1, "Nama sesi wajib diisi.").max(120, "Nama sesi maksimal 120 karakter."),
  criteria: z.array(z.string().trim().min(1, "Kriteria tidak boleh kosong.").max(80, "Kriteria maksimal 80 karakter.")).min(1, "Isi minimal satu kriteria.").max(10, "Maksimal 10 kriteria."),
  participantIds: z.array(z.string().min(1)).min(2, "Pilih minimal dua peserta."),
};
export const leaderReviewSessionInputSchema = z.object({ divisionId: z.string().min(1, "Pilih divisi sesi."), ...leaderReviewSessionFields });
export const leaderReviewSessionUpdateSchema = z.object({ ...leaderReviewSessionFields, status: z.enum(["open", "closed"]) });
export const leaderReviewInputSchema = z.object({
  revieweeId: z.string().min(1, "Pilih peserta yang dinilai."),
  scores: z.array(z.number().int().min(1).max(5), { error: "Isi nilai 1–5 untuk setiap kriteria." }),
  feedback: z.string().trim().max(2_000, "Masukan maksimal 2.000 karakter.").optional(),
});

export function validatedInput<T>(schema: z.ZodType<T>, value: unknown): T {
  const parsed = schema.safeParse(value);
  if (!parsed.success) throw new AppError(parsed.error.issues[0]?.message ?? "Periksa kembali isian Anda.", "VALIDATION");
  return parsed.data;
}
