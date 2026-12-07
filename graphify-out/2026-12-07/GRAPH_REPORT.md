# Graph Report - action-plan-management  (2026-12-07)

## Corpus Check
- 179 files · ~306,761 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .log 1, .ico 1)

## Summary
- 1288 nodes · 3746 edges · 67 communities (62 shown, 5 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 168 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a8a6e3b1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- .ensureSchema
- postgres.ts
- googleDriveClient
- connected-dashboard-workspace.tsx
- currentActor
- ports.ts
- fixture.ts
- connected-monitoring-workspace.tsx
- connected-user-management-workspace.tsx
- workspace-ui.tsx
- division-api.test.ts
- use-cases.ts
- next
- icons.tsx
- DialogFrame
- collaborative-note-editor.tsx
- Design System: Action Plan Management System
- AppError
- dependencies
- users/[userId]/route.ts
- compilerOptions
- connected-weekly-plan-workspace.tsx
- Users
- System Architecture — Action Plan Management System
- notes-websocket-bridge.test.ts
- container.ts
- devDependencies
- leader-review-workspace.tsx
- 2026-11-18T09-30-31Z__ponents-connected-dashboard-workspace-tsx-88280951.md
- requireAdmin
- Product Requirements Document — Action Plan Management System
- scripts
- AGENTS.md
- Product
- replace
- PROJECT_BRIEF.md
- Setup Action Plan Management
- connected-action-plan-workspace.tsx
- main.tsx
- divisions.ts
- Tech Stack — Action Plan Management System
- Glossary
- schemas.ts
- next-auth.d.ts
- Penerapan multi-divisi
- migrate-action-plan-records.mjs
- finish-review.md
- Monitoring anggota
- server.mjs
- Multi-division gap closure — 18 November 2026
- Dashboard Tim
- notes.test.ts
- package.json
- multi-division-brief.md
- divisions/verification.md
- postcss.config.mjs
- vitest
- { GET, POST }
- repositories.ts
- leader-review-sheets.test.ts
- models.ts
- (dashboard)/layout.tsx
- division-sheets.test.ts
- approvals.ts
- GoogleSheetsActionPlanRepository
- feedback.tsx

## God Nodes (most connected - your core abstractions)
1. `currentActor()` - 109 edges
2. `AppError` - 95 edges
3. `apiError()` - 79 edges
4. `next` - 54 edges
5. `requireAdmin()` - 33 edges
6. `vitest` - 27 edges
7. `users` - 27 edges
8. `useFeedback()` - 27 edges
9. `PageHeading()` - 27 edges
10. `requireUserWorkspace()` - 25 edges

## Surprising Connections (you probably didn't know these)
- `13. PostgreSQL Catatan Kolaboratif` --references--> `owner()`  [INFERRED]
  docs/DATABASE_DESIGN.md → src/application/notes.ts
- `Catatan Kolaboratif` --references--> `owner()`  [INFERRED]
  docs/SYSTEM_ARCHITECTURE.md → src/application/notes.ts
- `Perlindungan data dan penyimpanan` --references--> `Users()`  [INFERRED]
  AGENTS.md → src/presentation/components/icons.tsx
- `6. Halaman dan navigasi` --references--> `Users()`  [INFERRED]
  docs/PRD.md → src/presentation/components/icons.tsx
- `Kebutuhan operasional` --references--> `Users()`  [INFERRED]
  docs/PROJECT_BRIEF.md → src/presentation/components/icons.tsx

## Import Cycles
- None detected.

## Communities (67 total, 5 thin omitted)

### Community 0 - ".ensureSchema"
Cohesion: 0.23
Nodes (6): deleteRow(), GoogleSheetsStatusRepository, GoogleSheetsWeeklyPlanRepository, rows(), weeklyPlanFrom(), weeklyRange()

### Community 1 - "postgres.ts"
Cohesion: 0.14
Nodes (14): CollaborativeNote, NoteImage, databaseUrl(), iso(), loadNoteDocument(), memberFrom(), noteFrom(), noteImageFrom() (+6 more)

### Community 2 - "googleDriveClient"
Cohesion: 0.11
Nodes (14): ref_node_stream, AttachmentStorage, NoteImageStorage, ActionPlanAttachment, driveQueryValue(), GoogleDriveAttachmentStorage, safeFileName(), safeFolderName() (+6 more)

### Community 3 - "connected-dashboard-workspace.tsx"
Cohesion: 0.17
Nodes (19): ConnectedDashboardWorkspace(), applyPeriod(), refresh(), selectPeriod(), DailyTrend(), DashboardData, dashboardRecordId(), DateField() (+11 more)

### Community 4 - "currentActor"
Cohesion: 0.11
Nodes (29): DELETE(), GET(), acceptedTypes, POST(), GET(), POST(), GET(), GET() (+21 more)

### Community 5 - "ports.ts"
Cohesion: 0.12
Nodes (28): byName(), createLeaderReviewSession(), findSession(), latestReviews(), leaderReviewForm(), LeaderReviewInput, leaderReviewResults(), LeaderReviewSessionInput (+20 more)

### Community 6 - "fixture.ts"
Cohesion: 0.15
Nodes (10): port, @playwright/test, divisionFixture, divisionUsers, dashboardFixture, names, plans, tasks (+2 more)

### Community 7 - "connected-monitoring-workspace.tsx"
Cohesion: 0.10
Nodes (24): approvalState, ApprovalStatusBadge(), approvalStatusLabel(), colors, labels, approvalControl(), submitApproval(), ApprovalStatus() (+16 more)

### Community 8 - "connected-user-management-workspace.tsx"
Cohesion: 0.13
Nodes (19): ActionPlanWorkspace(), ConnectedDivisionWorkspace(), save(), toggleApproval(), ConnectedUserManagementWorkspace(), DeleteUserDialog(), divisionManagementHref(), roleLabel() (+11 more)

### Community 9 - "workspace-ui.tsx"
Cohesion: 0.16
Nodes (15): react, Field(), PlanForm(), statusOptions, ExternalLink(), AttachmentImage(), displayTimestamp(), MonitoringDetailPanel() (+7 more)

### Community 10 - "division-api.test.ts"
Cohesion: 0.12
Nodes (23): POST(), DELETE(), PATCH(), PATCH(), GET(), DashboardPage(), AppErrorCode, actionPlans (+15 more)

### Community 11 - "use-cases.ts"
Cohesion: 0.09
Nodes (34): 2. Clean Architecture, Application, Domain, Presentation, bcryptjs, ActionPlansPage(), HistoryPage(), MonitoringPage() (+26 more)

### Community 12 - "next"
Cohesion: 0.11
Nodes (33): nextConfig, next, ref_node_events, GET(), runtime, DELETE(), GET(), acceptedTypes (+25 more)

### Community 13 - "icons.tsx"
Cohesion: 0.20
Nodes (19): LoginPage(), AppShell(), baseNavigation, BrandLogo(), ArrowRight(), Calendar(), Chart(), CheckMark() (+11 more)

### Community 14 - "DialogFrame"
Cohesion: 0.10
Nodes (24): Division extension documentation check, Evidence checked, Existing drift left unchanged, Five-line system summary, Verification boundary, NotesPage(), CollaborativeNoteEditor(), DivisionForm() (+16 more)

### Community 15 - "collaborative-note-editor.tsx"
Cohesion: 0.11
Nodes (23): ref_tiptap_core, @tiptap/extension-collaboration, @tiptap/extension-collaboration-caret, @tiptap/react, @tiptap/starter-kit, Actor, Collaborator, colors (+15 more)

### Community 16 - "Design System: Action Plan Management System"
Cohesion: 0.09
Nodes (22): Buttons, Cards / Containers, Colors, Components, Design System: Action Plan Management System, Dialogs, Do:, Do's and Don'ts (+14 more)

### Community 17 - "AppError"
Cohesion: 0.13
Nodes (30): assertCanReadMember(), isWorkOwner(), requireActiveActor(), requireApprovalBod(), requireMonitorActor(), resolveActor(), visibleMembers(), AppError (+22 more)

### Community 18 - "dependencies"
Cohesion: 0.11
Nodes (19): dependencies, bcryptjs, googleapis, @hocuspocus/extension-database, @hocuspocus/provider, @hocuspocus/server, lucide-react, next (+11 more)

### Community 19 - "users/[userId]/route.ts"
Cohesion: 0.18
Nodes (14): GET(), DELETE(), PATCH(), deleteUserInputSchema, userInputSchema, closeNoteCollaborationConnectionsForUser(), noteCollaborationConfigured(), noteCollaborationEnabled() (+6 more)

### Community 20 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 21 - "connected-weekly-plan-workspace.tsx"
Cohesion: 0.18
Nodes (11): bangkokDate(), ConnectedWeeklyPlanWorkspace(), currentWeek(), displayDate(), Field(), mondayThisWeek(), WeeklyPlanEditForm(), WeeklyPlanForm() (+3 more)

### Community 22 - "Users"
Cohesion: 0.15
Nodes (17): 10. Konsekuensi Google Sheets sebagai database, 11. Divisi dan kompatibilitas akun lama, 12. Sheet `Action Plan Approvals`, 13. PostgreSQL Catatan Kolaboratif, 14. Sheet Penilaian Leader, 1. Model penyimpanan, 2. Sheet `Users`, 3. Sheet `Settings` (+9 more)

### Community 23 - "System Architecture — Action Plan Management System"
Cohesion: 0.13
Nodes (15): 1. Ringkasan, 3. Aturan dependensi, 4. Alur utama, 5. Security boundary, 6. Penanganan kegagalan, 7. Deployment, 8. Batasan dan evolusi, 9. Checklist operasional (+7 more)

### Community 24 - "notes-websocket-bridge.test.ts"
Cohesion: 0.20
Nodes (8): @hocuspocus/provider, @hocuspocus/server, ref_node_http, ws, yjs, request(), providers, providers

### Community 25 - "container.ts"
Cohesion: 0.16
Nodes (17): POST(), GET(), POST(), PATCH(), leaderReviewSessionInputSchema, validatedInput(), auth, handlers (+9 more)

### Community 26 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint, eslint-config-next, @playwright/test, tailwindcss, @tailwindcss/postcss, @types/node, @types/pg (+6 more)

### Community 27 - "leader-review-workspace.tsx"
Cohesion: 0.09
Nodes (25): LeaderReviewsPage(), DEFAULT_LEADER_REVIEW_CRITERIA, formatScore(), LeaderResultDetail(), LeaderReviewAdminWorkspace(), save(), toggle(), LeaderReviewEmpty() (+17 more)

### Community 28 - "2026-11-18T09-30-31Z__ponents-connected-dashboard-workspace-tsx-88280951.md"
Cohesion: 0.15
Nodes (12): Hal yang sudah bekerja, Isu prioritas, Kesehatan desain, Observasi kecil, P0 — Skeleton Dashboard menyerupai aplikasi yang rusak, P1 — Antrean intervensi harus berada di atas laporan deskriptif, P1 — Scope divisi di Monitoring berulang dan membebani scan, P2 — Aksi baris Monitoring perlu lebih jelas (+4 more)

### Community 29 - "requireAdmin"
Cohesion: 0.18
Nodes (15): PATCH(), GET(), GET(), GET(), POST(), responseError(), DivisionsPage(), UsersPage() (+7 more)

### Community 30 - "Product Requirements Document — Action Plan Management System"
Cohesion: 0.17
Nodes (11): 11. Perluasan role multi-divisi ? disetujui 18 November 2026, 1. Ringkasan produk, 2. Tujuan, 3. Peran dan hak akses, 4. Kebutuhan fungsional, 5. Data Action Plan, 6. Halaman dan navigasi, 7. Kebutuhan nonfungsional (+3 more)

### Community 31 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, bootstrap:admin, build, check:action-plans, check:notes, dev, lint, migrate:action-plans (+4 more)

### Community 32 - "AGENTS.md"
Cohesion: 0.17
Nodes (11): Aturan Docker, Batas perubahan, Klarifikasi dan konteks proyek, Perbaikan bug, Perlindungan data dan penyimpanan, Prinsip akhir, Skill dan alat tambahan, This is NOT the Next.js you know (+3 more)

### Community 33 - "Product"
Cohesion: 0.18
Nodes (10): Capabilities and Constraints, Evidence on Hand, Operating Context, Platform, Positioning, Product, Product Principles, Product Purpose (+2 more)

### Community 34 - "replace"
Cohesion: 0.26
Nodes (11): required(), sheetsClient(), spreadsheetId(), append(), appendMany(), assertApprovalHeaders(), clearReadCache(), GoogleSheetsActionPlanApprovalRepository (+3 more)

### Community 35 - "PROJECT_BRIEF.md"
Cohesion: 0.15
Nodes (11): Alur dan aturan yang sudah diverifikasi pada implementasi, Arsitektur dan teknologi, Batas pemahaman dan risiko utama, Brief Proyek Action Plan Management, Kebutuhan operasional, Penyimpanan dan integrasi menurut dokumentasi, Tujuan dan pengguna, Action Plan Management (+3 more)

### Community 36 - "Setup Action Plan Management"
Cohesion: 0.20
Nodes (10): 1. Google Sheets dan Admin awal, 2. Google Drive untuk lampiran, 3. Menjalankan lokal, 4. Deployment VPS, 5. Pemulihan gangguan umum, 6. Penerapan multi-divisi, Backup dan pemulihan Notes, Mengaktifkan Catatan Kolaboratif (+2 more)

### Community 37 - "connected-action-plan-workspace.tsx"
Cohesion: 0.20
Nodes (10): acceptedAttachmentTypes, ConnectedActionPlanWorkspace(), displayDate(), Draft, Field(), getWeekBounds(), PlanForm(), View (+2 more)

### Community 38 - "main.tsx"
Cohesion: 0.13
Nodes (20): DashboardLoading(), DivisionFilter(), closedSession, emptyResults, formerLeader, largeCriteria, largeMembers, largeNames (+12 more)

### Community 39 - "divisions.ts"
Cohesion: 0.13
Nodes (23): accessWrite, activeAdmin(), deleteManagedUser(), DivisionInput, ManagedUserInput, saveDivision(), saveManagedUser(), serializeAccessWrite() (+15 more)

### Community 40 - "Tech Stack — Action Plan Management System"
Cohesion: 0.14
Nodes (14): 1. Prinsip pemilihan, 2. Stack yang digunakan, 3. Keputusan implementasi utama, 4. Environment variables, 5. Struktur kode yang disarankan, 6. Standar clean code, 7. Quality gate minimal, Antarmuka (+6 more)

### Community 41 - "Glossary"
Cohesion: 0.20
Nodes (9): Approval Action Plan, BOD Approver, BOD Monitor, Bukti hasil, Glossary, Lead BOD, Perlu revisi, Peserta presentasi (+1 more)

### Community 42 - "schemas.ts"
Cohesion: 0.14
Nodes (14): Context, GET(), POST(), PATCH(), actionPlanInputSchema, approvalDecisionSchema, dashboardPeriodInputSchema, leaderReviewInputSchema (+6 more)

### Community 43 - "next-auth.d.ts"
Cohesion: 0.29
Nodes (6): next-auth, JWT, next-auth, next-auth/jwt, Session, User

### Community 44 - "Penerapan multi-divisi"
Cohesion: 0.33
Nodes (5): Batas operasi dan pemulihan, Pemeriksaan sebelum layanan dibuka, Penerapan multi-divisi, Penyiapan melalui aplikasi, Persiapan dan tinjauan

### Community 45 - "migrate-action-plan-records.mjs"
Cohesion: 0.11
Nodes (16): googleapis, ref_next_env, ref_node_crypto, sheets, spreadsheetId, timestamp, apply, headers (+8 more)

### Community 46 - "finish-review.md"
Cohesion: 0.33
Nodes (5): ceiling, fidelity, keep, material_fixes, persistence

### Community 47 - "Monitoring anggota"
Cohesion: 0.40
Nodes (4): Direction contract, Monitoring anggota, Shipped surface rules, Verification evidence

### Community 48 - "server.mjs"
Cohesion: 0.15
Nodes (11): @hocuspocus/extension-database, pg, client, client, app, collaboration, collaborationRuntime(), handle (+3 more)

### Community 49 - "Multi-division gap closure — 18 November 2026"
Cohesion: 0.50
Nodes (3): Limits, Multi-division gap closure — 18 November 2026, Validation

### Community 50 - "Dashboard Tim"
Cohesion: 0.50
Nodes (3): Dashboard Tim, Direction contract, Shipped outcome and proof

### Community 51 - "notes.test.ts"
Cohesion: 0.14
Nodes (10): createNoteWorkspace(), deleteNoteImage(), listVisibleNoteWorkspaces(), uploadNoteImage(), NoteImageRepository, NoteWorkspaceRepository, NoteWorkspace, NoteWorkspaceMember (+2 more)

### Community 52 - "package.json"
Cohesion: 0.09
Nodes (19): eslintConfig, name, private, version, eslint, eslint-config-next, lucide-react, ref_node_url (+11 more)

### Community 56 - "vitest"
Cohesion: 0.25
Nodes (6): ref_node_fs, ref_node_path, vitest, metadata, viewport, appDirectory

### Community 59 - "repositories.ts"
Cohesion: 0.08
Nodes (32): APPROVAL_DIVISION_HEADERS, APPROVAL_HEADERS, batchReadCache, CachedBatchRead, CachedRead, createLazySheetIfMissing(), DIVISION_HEADERS, ensureLazySheet() (+24 more)

### Community 60 - "leader-review-sheets.test.ts"
Cohesion: 0.29
Nodes (5): google, reviewHeaders, session, sessionHeaders, sessionRow

### Community 61 - "models.ts"
Cohesion: 0.14
Nodes (14): calendarDates(), DashboardPlan, DashboardSummary, summarizeDashboard(), UserSummary, AccountStatus, LEADER_REVIEW_MAX_SCORE, LEADER_REVIEW_MIN_REVIEWERS (+6 more)

### Community 62 - "(dashboard)/layout.tsx"
Cohesion: 0.27
Nodes (7): DashboardError(), DashboardLayout(), errorStatus(), publicError(), DataUnavailable(), DataUnavailableProps, hasLeaderReviewAccess()

### Community 63 - "division-sheets.test.ts"
Cohesion: 0.15
Nodes (10): Infrastructure, ensureUserDivisionHeader(), GoogleSheetsUserRepository, userFrom(), userRows(), approval, division, google (+2 more)

### Community 64 - "approvals.ts"
Cohesion: 0.22
Nodes (12): approvalWrite, decideApproval(), latestForPlan(), listMemberApprovalStates(), serializeApprovalWrite(), submitForApproval(), ActionPlanApprovalRepository, ActionPlanApproval (+4 more)

### Community 65 - "GoogleSheetsActionPlanRepository"
Cohesion: 0.19
Nodes (8): dashboardPlanFrom(), ensureHeaders(), GoogleSheetsActionPlanRepository, migrateLegacyPlanRecords(), planFrom(), rangeSheetName(), readManyValues(), value()

### Community 66 - "feedback.tsx"
Cohesion: 0.24
Nodes (8): src_app_globals, RootLayout(), Feedback, FeedbackContext, FeedbackContextValue, FeedbackProvider(), FeedbackType, styles

## Knowledge Gaps
- **363 isolated node(s):** `eslintConfig`, `nextConfig`, `name`, `version`, `private` (+358 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 455 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Users()` connect `Users` to `AGENTS.md`, `PROJECT_BRIEF.md`, `Setup Action Plan Management`, `Tech Stack — Action Plan Management System`, `icons.tsx`, `System Architecture — Action Plan Management System`, `Product Requirements Document — Action Plan Management System`?**
  _High betweenness centrality (0.105) - this node is a cross-community bridge._
- **Why does `next` connect `next` to `feedback.tsx`, `connected-dashboard-workspace.tsx`, `currentActor`, `workspace-ui.tsx`, `division-api.test.ts`, `schemas.ts`, `use-cases.ts`, `icons.tsx`, `server.mjs`, `users/[userId]/route.ts`, `package.json`, `models.ts`, `connected-weekly-plan-workspace.tsx`, `container.ts`, `requireAdmin`, `(dashboard)/layout.tsx`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Why does `AppError` connect `AppError` to `approvals.ts`, `postgres.ts`, `replace`, `currentActor`, `ports.ts`, `divisions.ts`, `division-api.test.ts`, `use-cases.ts`, `next`, `schemas.ts`, `migrate-action-plan-records.mjs`, `users/[userId]/route.ts`, `notes.test.ts`, `container.ts`, `repositories.ts`, `requireAdmin`, `(dashboard)/layout.tsx`, `division-sheets.test.ts`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `currentActor()` (e.g. with `Isolasi divisi` and `Otorisasi multi-divisi`) actually correct?**
  _`currentActor()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `eslintConfig`, `nextConfig`, `name` to the rest of the system?**
  _363 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `postgres.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13725490196078433 - nodes in this community are weakly interconnected._
- **Should `googleDriveClient` be split into smaller, more focused modules?**
  _Cohesion score 0.10756302521008404 - nodes in this community are weakly interconnected._