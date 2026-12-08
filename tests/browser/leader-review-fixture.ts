import type { Division, LeaderReviewSession, SafeUser } from "@/domain/models";
import type { LeaderReviewFormData, LeaderReviewResultsData } from "@/presentation/components/leader-review-workspace";

const timestamp = "2026-12-07T01:00:00.000Z";
const names = ["Andi Pratama", "Bunga Lestari", "Citra Wulandari", "Dimas Saputra"];
export const leaderDivisions: Division[] = [
  { id: "exec", name: "Executive Team", bodUserId: "bod-lead", monitorUserIds: ["bod-monitor"], status: "active", approvalRequired: true, createdAt: timestamp, updatedAt: timestamp },
  { id: "bm", name: "Branding Marketing", bodUserId: "bod-bm", status: "active", createdAt: timestamp, updatedAt: timestamp },
];
export const leaderMembers: SafeUser[] = names.map((name, index) => ({ id: `l${index}`, name, email: `l${index}@example.test`, role: "user", status: "active", divisionId: "exec", sheetName: `sheet_l${index}`, createdAt: timestamp, updatedAt: timestamp }));
export const leaderSession: LeaderReviewSession = { id: "raker", divisionId: "exec", title: "Raker Desember 2026", criteria: ["Ketepatan data", "Kejelasan penyampaian", "Pencapaian target"], participantIds: leaderMembers.map((member) => member.id), status: "open", createdBy: "admin", createdAt: timestamp, updatedAt: timestamp };
export const leaderForm: LeaderReviewFormData = {
  session: { id: leaderSession.id, title: leaderSession.title, criteria: leaderSession.criteria },
  targets: leaderMembers.slice(1).map((member, index) => index === 0 ? { id: member.id, name: member.name, review: { scores: [4, 4, 5], feedback: "Data lengkap." } } : { id: member.id, name: member.name }),
};
export const leaderResults: LeaderReviewResultsData = {
  session: leaderSession,
  participants: [
    { id: "l0", name: names[0], criteria: [4.5, 4, 3.67], average: 4.06, reviewerCount: 3, feedback: ["Angka penjualan jelas dan bersumber.", "Tambahkan rencana tindak lanjut per bulan."] },
    { id: "l1", name: names[1], criteria: [null, null, null], average: null, reviewerCount: 2, feedback: [] },
    { id: "l2", name: names[2], criteria: [5, 4.5, 4], average: 4.5, reviewerCount: 3, feedback: ["=HYPERLINK(\"https://contoh.test\"; \"klik\")", "Presentasi paling ringkas."] },
    { id: "l3", name: names[3], criteria: [null, null, null], average: null, reviewerCount: 0, feedback: [] },
  ],
  progress: leaderMembers.map((member, index) => ({ id: member.id, name: member.name, completed: [3, 2, 3, 0][index], total: 3 })),
  team: { criteria: [4.75, 4.25, 3.83], average: 4.28, leaderCount: 2 },
};

export const formerLeader: SafeUser = { id: "l9", name: "Eko Mantan", email: "l9@example.test", role: "user", status: "inactive", divisionId: "exec", sheetName: "sheet_l9", createdAt: timestamp, updatedAt: timestamp };
export const staleSession: LeaderReviewSession = { ...leaderSession, participantIds: [...leaderSession.participantIds, formerLeader.id] };

// Production-sized session: ten leaders, seven criteria, one older closed session for the picker.
const largeNames = ["Agus Santoso", "Bayu Firmansyah", "Dewi Anggraini", "Eka Prasetya", "Fajar Nugroho", "Gita Maharani", "Hendra Wijaya", "Indah Permatasari", "Joko Susilo", "Kartika Sari Dewi Ramadhani"];
const largeCriteria = ["Ketepatan data", "Analisis masalah", "Rencana tindak lanjut", "Kepemimpinan & tanggung jawab", "Penyampaian & waktu", "Tanya jawab", "Penguasaan Materi"];
export const largeMembers: SafeUser[] = largeNames.map((name, index) => ({ ...leaderMembers[0], id: `x${index}`, name, email: `x${index}@example.test`, sheetName: `sheet_x${index}` }));
export const largeSession: LeaderReviewSession = { ...leaderSession, id: "raker-large", title: "Raker Desember 2026", criteria: largeCriteria, participantIds: largeMembers.map((member) => member.id) };
export const closedSession: LeaderReviewSession = { ...leaderSession, id: "raker-juni", title: "Raker Juni 2026", status: "closed", createdAt: "2026-06-10T01:00:00.000Z" };
export const largeResults: LeaderReviewResultsData = {
  session: largeSession,
  participants: largeMembers.map((member, index) => {
    const reviewerCount = [9, 9, 8, 2, 9, 7, 0, 9, 6, 9][index];
    const criteria = largeCriteria.map((_, position) => reviewerCount < 3 ? null : Math.round((3 + ((index * 7 + position * 3) % 20) / 10) * 100) / 100);
    const scored = criteria.filter((score): score is number => score !== null);
    return { id: member.id, name: member.name, criteria, average: scored.length ? Math.round(scored.reduce((sum, score) => sum + score, 0) / scored.length * 100) / 100 : null, reviewerCount, feedback: reviewerCount < 3 ? [] : ["Data penjualan per cabang sudah lengkap.", "Rencana tindak lanjut perlu tenggat yang jelas.", "Jawaban tanya jawab langsung ke inti."].slice(0, index % 4) };
  }),
  progress: largeMembers.map((member, index) => ({ id: member.id, name: member.name, completed: [9, 9, 4, 9, 0, 9, 7, 9, 9, 9][index], total: 9 })),
  team: { criteria: [3.96, 4.25, 3.81, 3.88, 3.94, 3.85, 3.94], average: 3.95, leaderCount: 8 },
};
export const emptyResults: LeaderReviewResultsData = {
  session: leaderSession,
  participants: leaderResults.participants.map((participant) => ({ ...participant, criteria: [null, null, null], average: null, reviewerCount: 0, feedback: [] })),
  progress: leaderResults.progress.map((member) => ({ ...member, completed: 0 })),
  team: { criteria: [null, null, null], average: null, leaderCount: 0 },
};
export const largeForm: LeaderReviewFormData = { session: { id: largeSession.id, title: largeSession.title, criteria: largeSession.criteria }, targets: largeMembers.slice(1).map((member) => ({ id: member.id, name: member.name })) };
