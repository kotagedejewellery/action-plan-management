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
    { id: "l2", name: names[2], criteria: [5, 4.5, 4], average: 4.5, reviewerCount: 3, feedback: ["Presentasi paling ringkas."] },
    { id: "l3", name: names[3], criteria: [null, null, null], average: null, reviewerCount: 0, feedback: [] },
  ],
  progress: leaderMembers.map((member, index) => ({ id: member.id, name: member.name, completed: [3, 2, 3, 0][index], total: 3 })),
};

export const formerLeader: SafeUser = { id: "l9", name: "Eko Mantan", email: "l9@example.test", role: "user", status: "inactive", divisionId: "exec", sheetName: "sheet_l9", createdAt: timestamp, updatedAt: timestamp };
export const staleSession: LeaderReviewSession = { ...leaderSession, participantIds: [...leaderSession.participantIds, formerLeader.id] };
