# Graph Report - action-plan-management  (2026-12-07)

## Corpus Check
- 179 files · ~307,146 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .log 1, .ico 1)

## Summary
- 1289 nodes · 3747 edges · 69 communities (63 shown, 6 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 168 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a8a6e3b1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- .ensureSchema
- notes.ts
- googleDriveClient
- connected-dashboard-workspace.tsx
- next
- leader-review-workspace.tsx
- @playwright/test
- connected-monitoring-workspace.tsx
- connected-user-management-workspace.tsx
- PageHeading
- dashboard.ts
- AppError
- apiError
- icons.tsx
- feedback.tsx
- collaborative-note-editor.tsx
- Design System: Action Plan Management System
- container.ts
- dependencies
- schemas.ts
- compilerOptions
- connected-weekly-plan-workspace.tsx
- Users
- System Architecture — Action Plan Management System
- notes-websocket-bridge.test.ts
- leader-review-api.test.ts
- devDependencies
- actor.ts
- 2026-11-18T09-30-31Z__ponents-connected-dashboard-workspace-tsx-88280951.md
- currentActor
- Product Requirements Document — Action Plan Management System
- scripts
- AGENTS.md
- Product
- replace
- PROJECT_BRIEF.md
- Setup Action Plan Management
- connected-action-plan-workspace.tsx
- main.tsx
- models.ts
- Tech Stack — Action Plan Management System
- Glossary
- WeeklyPlan
- next-auth.d.ts
- Penerapan multi-divisi
- migrate-action-plan-records.mjs
- finish-review.md
- Monitoring anggota
- server.mjs
- Multi-division gap closure — 18 November 2026
- Dashboard Tim
- fixture.ts
- package.json
- multi-division-brief.md
- divisions/verification.md
- postcss.config.mjs
- vitest
- { GET, POST }
- repositories.ts
- leader-review-sheets.test.ts
- SafeUser
- (dashboard)/layout.tsx
- GoogleSheetsUserRepository
- ports.ts
- monitoring-fixture.ts
- division-sheets.test.ts
- Division extension documentation check
- lucide-react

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

## Communities (69 total, 6 thin omitted)

### Community 0 - ".ensureSchema"
Cohesion: 0.16
Nodes (10): dashboardPlanFrom(), ensureHeaders(), GoogleSheetsActionPlanRepository, GoogleSheetsStatusRepository, GoogleSheetsWeeklyPlanRepository, migrateLegacyPlanRecords(), planFrom(), rangeSheetName() (+2 more)

### Community 1 - "notes.ts"
Cohesion: 0.07
Nodes (44): requireActiveActor(), assertCanAccessNote(), createNote(), createNoteWorkspace(), deleteNote(), deleteNoteImage(), deleteNoteWorkspace(), inviteNoteWorkspaceMember() (+36 more)

### Community 2 - "googleDriveClient"
Cohesion: 0.11
Nodes (14): ref_node_stream, AttachmentStorage, NoteImageStorage, ActionPlanAttachment, driveQueryValue(), GoogleDriveAttachmentStorage, safeFileName(), safeFolderName() (+6 more)

### Community 3 - "connected-dashboard-workspace.tsx"
Cohesion: 0.17
Nodes (19): ConnectedDashboardWorkspace(), applyPeriod(), refresh(), selectPeriod(), DailyTrend(), DashboardData, dashboardRecordId(), DateField() (+11 more)

### Community 4 - "next"
Cohesion: 0.12
Nodes (20): nextConfig, next, acceptedTypes, POST(), GET(), POST(), GET(), POST() (+12 more)

### Community 5 - "leader-review-workspace.tsx"
Cohesion: 0.05
Nodes (54): LeaderReviewsPage(), byName(), createLeaderReviewSession(), findSession(), latestReviews(), leaderReviewForm(), LeaderReviewInput, leaderReviewResults() (+46 more)

### Community 6 - "@playwright/test"
Cohesion: 0.25
Nodes (4): port, @playwright/test, divisionFixture, divisionUsers

### Community 7 - "connected-monitoring-workspace.tsx"
Cohesion: 0.10
Nodes (24): ApprovalStatusBadge(), approvalStatusLabel(), colors, labels, ApprovalStatus(), ConnectedMonitoringWorkspace(), choosePeriod(), clearFilters() (+16 more)

### Community 8 - "connected-user-management-workspace.tsx"
Cohesion: 0.17
Nodes (13): ConnectedUserManagementWorkspace(), DeleteUserDialog(), divisionManagementHref(), roleLabel(), StatusEditor(), StatusForm(), StatusInput, UserField() (+5 more)

### Community 9 - "PageHeading"
Cohesion: 0.14
Nodes (26): react, ActionPlanWorkspace(), Field(), PlanForm(), statusOptions, ConnectedDivisionWorkspace(), save(), toggleApproval() (+18 more)

### Community 10 - "dashboard.ts"
Cohesion: 0.17
Nodes (24): ActionPlansPage(), DashboardPage(), HistoryPage(), MonitoringPage(), WeeklyPlansPage(), assertCanReadMember(), isWorkOwner(), requireMonitorActor() (+16 more)

### Community 11 - "AppError"
Cohesion: 0.25
Nodes (17): bcryptjs, requireUserWorkspace(), AppError, StatusRepository, ActionPlanScope, addOwnActionPlanAttachments(), createOwnWeeklyPlan(), createStatus() (+9 more)

### Community 12 - "apiError"
Cohesion: 0.13
Nodes (24): ref_node_events, GET(), GET(), runtime, DELETE(), GET(), POST(), Context (+16 more)

### Community 13 - "icons.tsx"
Cohesion: 0.19
Nodes (20): next-auth, LoginPage(), AppShell(), baseNavigation, BrandLogo(), ArrowRight(), Calendar(), Chart() (+12 more)

### Community 14 - "feedback.tsx"
Cohesion: 0.14
Nodes (14): NotesPage(), CollaborativeNoteEditor(), Actor, ConnectedNotesWorkspace(), Member, Note, NotesRequestError, request() (+6 more)

### Community 15 - "collaborative-note-editor.tsx"
Cohesion: 0.14
Nodes (19): ref_tiptap_core, Actor, Collaborator, colors, endpoint(), fetchSession(), imageTypes, initials() (+11 more)

### Community 16 - "Design System: Action Plan Management System"
Cohesion: 0.09
Nodes (22): Buttons, Cards / Containers, Colors, Components, Design System: Action Plan Management System, Dialogs, Do:, Do's and Don'ts (+14 more)

### Community 17 - "container.ts"
Cohesion: 0.21
Nodes (16): DELETE(), GET(), acceptedTypes, hasImageSignature(), POST(), Context, PATCH(), Context (+8 more)

### Community 18 - "dependencies"
Cohesion: 0.11
Nodes (19): dependencies, bcryptjs, googleapis, @hocuspocus/extension-database, @hocuspocus/provider, @hocuspocus/server, lucide-react, next (+11 more)

### Community 19 - "schemas.ts"
Cohesion: 0.11
Nodes (19): GET(), AppErrorCode, actionPlanInputSchema, approvalDecisionSchema, deleteUserInputSchema, divisionInputSchema, leaderReviewSessionFields, noteRenameInputSchema (+11 more)

### Community 20 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 21 - "connected-weekly-plan-workspace.tsx"
Cohesion: 0.15
Nodes (13): Evidence checked, DivisionForm(), ConnectedWeeklyPlanWorkspace(), currentWeek(), displayDate(), Field(), mondayThisWeek(), WeeklyPlanEditForm() (+5 more)

### Community 22 - "Users"
Cohesion: 0.15
Nodes (17): 10. Konsekuensi Google Sheets sebagai database, 11. Divisi dan kompatibilitas akun lama, 12. Sheet `Action Plan Approvals`, 13. PostgreSQL Catatan Kolaboratif, 14. Sheet Penilaian Leader, 1. Model penyimpanan, 2. Sheet `Users`, 3. Sheet `Settings` (+9 more)

### Community 23 - "System Architecture — Action Plan Management System"
Cohesion: 0.13
Nodes (15): 1. Ringkasan, 3. Aturan dependensi, 4. Alur utama, 5. Security boundary, 6. Penanganan kegagalan, 7. Deployment, 8. Batasan dan evolusi, 9. Checklist operasional (+7 more)

### Community 24 - "notes-websocket-bridge.test.ts"
Cohesion: 0.20
Nodes (8): @hocuspocus/provider, @hocuspocus/server, ref_node_http, ws, yjs, request(), providers, providers

### Community 25 - "leader-review-api.test.ts"
Cohesion: 0.16
Nodes (14): POST(), GET(), POST(), PATCH(), leaderReviewInputSchema, leaderReviewSessionInputSchema, leaderReviewSessionUpdateSchema, validatedInput() (+6 more)

### Community 26 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint, eslint-config-next, @playwright/test, tailwindcss, @tailwindcss/postcss, @types/node, @types/pg (+6 more)

### Community 27 - "actor.ts"
Cohesion: 0.18
Nodes (11): GET(), auth, handlers, signIn, signOut, divisions, users, admin (+3 more)

### Community 28 - "2026-11-18T09-30-31Z__ponents-connected-dashboard-workspace-tsx-88280951.md"
Cohesion: 0.15
Nodes (12): Hal yang sudah bekerja, Isu prioritas, Kesehatan desain, Observasi kecil, P0 — Skeleton Dashboard menyerupai aplikasi yang rusak, P1 — Antrean intervensi harus berada di atas laporan deskriptif, P1 — Scope divisi di Monitoring berulang dan membebani scan, P2 — Aksi baris Monitoring perlu lebih jelas (+4 more)

### Community 29 - "currentActor"
Cohesion: 0.10
Nodes (33): POST(), DELETE(), GET(), DELETE(), PATCH(), PATCH(), PATCH(), GET() (+25 more)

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
Cohesion: 0.23
Nodes (13): required(), sheetsClient(), spreadsheetId(), append(), appendMany(), assertApprovalHeaders(), clearReadCache(), GoogleSheetsActionPlanApprovalRepository (+5 more)

### Community 35 - "PROJECT_BRIEF.md"
Cohesion: 0.15
Nodes (11): Alur dan aturan yang sudah diverifikasi pada implementasi, Arsitektur dan teknologi, Batas pemahaman dan risiko utama, Brief Proyek Action Plan Management, Kebutuhan operasional, Penyimpanan dan integrasi menurut dokumentasi, Tujuan dan pengguna, Action Plan Management (+3 more)

### Community 36 - "Setup Action Plan Management"
Cohesion: 0.20
Nodes (10): 1. Google Sheets dan Admin awal, 2. Google Drive untuk lampiran, 3. Menjalankan lokal, 4. Deployment VPS, 5. Pemulihan gangguan umum, 6. Penerapan multi-divisi, Backup dan pemulihan Notes, Mengaktifkan Catatan Kolaboratif (+2 more)

### Community 37 - "connected-action-plan-workspace.tsx"
Cohesion: 0.18
Nodes (12): acceptedAttachmentTypes, ConnectedActionPlanWorkspace(), approvalControl(), submitApproval(), displayDate(), Draft, Field(), getWeekBounds() (+4 more)

### Community 38 - "main.tsx"
Cohesion: 0.14
Nodes (20): DashboardLoading(), LeaderReviewResultsData, closedSession, emptyResults, formerLeader, largeCriteria, largeMembers, largeNames (+12 more)

### Community 39 - "models.ts"
Cohesion: 0.12
Nodes (28): resolveActor(), accessWrite, activeAdmin(), deleteManagedUser(), DivisionInput, ManagedUserInput, saveDivision(), saveManagedUser() (+20 more)

### Community 40 - "Tech Stack — Action Plan Management System"
Cohesion: 0.14
Nodes (14): 1. Prinsip pemilihan, 2. Stack yang digunakan, 3. Keputusan implementasi utama, 4. Environment variables, 5. Struktur kode yang disarankan, 6. Standar clean code, 7. Quality gate minimal, Antarmuka (+6 more)

### Community 41 - "Glossary"
Cohesion: 0.20
Nodes (9): Approval Action Plan, BOD Approver, BOD Monitor, Bukti hasil, Glossary, Lead BOD, Perlu revisi, Peserta presentasi (+1 more)

### Community 42 - "WeeklyPlan"
Cohesion: 0.19
Nodes (8): 2. Clean Architecture, Application, Domain, Infrastructure, Presentation, WeeklyPlanRepository, UserRole, WeeklyPlan

### Community 43 - "next-auth.d.ts"
Cohesion: 0.33
Nodes (5): JWT, next-auth, next-auth/jwt, Session, User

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

### Community 51 - "fixture.ts"
Cohesion: 0.29
Nodes (6): dashboardFixture, names, plans, tasks, users, weeklyPlans

### Community 52 - "package.json"
Cohesion: 0.08
Nodes (22): eslintConfig, name, private, version, eslint, eslint-config-next, ref_node_url, react-dom (+14 more)

### Community 56 - "vitest"
Cohesion: 0.21
Nodes (9): ref_node_fs, ref_node_path, vitest, src_app_globals, metadata, RootLayout(), viewport, FeedbackProvider() (+1 more)

### Community 59 - "repositories.ts"
Cohesion: 0.08
Nodes (26): APPROVAL_DIVISION_HEADERS, APPROVAL_HEADERS, batchReadCache, CachedBatchRead, CachedRead, DIVISION_HEADERS, isScore(), isText() (+18 more)

### Community 60 - "leader-review-sheets.test.ts"
Cohesion: 0.16
Nodes (12): createLazySheetIfMissing(), ensureLazySheet(), GoogleSheetsLeaderReviewRepository, GoogleSheetsLeaderReviewSessionRepository, lazyRange(), readLazySheet(), sessionValues(), google (+4 more)

### Community 61 - "SafeUser"
Cohesion: 0.29
Nodes (7): calendarDates(), DashboardPlan, DashboardSummary, summarizeDashboard(), UserSummary, SafeUser, users

### Community 62 - "(dashboard)/layout.tsx"
Cohesion: 0.31
Nodes (7): DashboardError(), DashboardLayout(), errorStatus(), publicError(), DataUnavailable(), DataUnavailableProps, hasLeaderReviewAccess()

### Community 63 - "GoogleSheetsUserRepository"
Cohesion: 0.25
Nodes (5): deleteRow(), ensureUserDivisionHeader(), GoogleSheetsUserRepository, userFrom(), userRows()

### Community 64 - "ports.ts"
Cohesion: 0.15
Nodes (16): requireApprovalBod(), approvalState, approvalWrite, decideApproval(), latestForPlan(), listMemberApprovalStates(), serializeApprovalWrite(), submitForApproval() (+8 more)

### Community 65 - "monitoring-fixture.ts"
Cohesion: 0.60
Nodes (3): bimaPlans, monitoringPlans, monitoringUsers

### Community 66 - "division-sheets.test.ts"
Cohesion: 0.33
Nodes (5): approval, division, google, legacyHeaders, legacyUser

### Community 67 - "Division extension documentation check"
Cohesion: 0.40
Nodes (4): Division extension documentation check, Existing drift left unchanged, Five-line system summary, Verification boundary

## Knowledge Gaps
- **363 isolated node(s):** `eslintConfig`, `nextConfig`, `name`, `version`, `private` (+358 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 456 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Users()` connect `Users` to `AGENTS.md`, `PROJECT_BRIEF.md`, `Setup Action Plan Management`, `Tech Stack — Action Plan Management System`, `icons.tsx`, `System Architecture — Action Plan Management System`, `Product Requirements Document — Action Plan Management System`?**
  _High betweenness centrality (0.100) - this node is a cross-community bridge._
- **Why does `next` connect `next` to `connected-dashboard-workspace.tsx`, `connected-monitoring-workspace.tsx`, `PageHeading`, `dashboard.ts`, `apiError`, `icons.tsx`, `server.mjs`, `container.ts`, `schemas.ts`, `package.json`, `connected-weekly-plan-workspace.tsx`, `vitest`, `leader-review-api.test.ts`, `actor.ts`, `currentActor`, `(dashboard)/layout.tsx`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Why does `AppError` connect `AppError` to `ports.ts`, `notes.ts`, `replace`, `next`, `leader-review-workspace.tsx`, `models.ts`, `actor.ts`, `dashboard.ts`, `migrate-action-plan-records.mjs`, `container.ts`, `schemas.ts`, `leader-review-api.test.ts`, `repositories.ts`, `leader-review-sheets.test.ts`, `currentActor`, `(dashboard)/layout.tsx`, `GoogleSheetsUserRepository`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `currentActor()` (e.g. with `Isolasi divisi` and `Otorisasi multi-divisi`) actually correct?**
  _`currentActor()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `eslintConfig`, `nextConfig`, `name` to the rest of the system?**
  _363 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `notes.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06597819850831899 - nodes in this community are weakly interconnected._
- **Should `googleDriveClient` be split into smaller, more focused modules?**
  _Cohesion score 0.10756302521008404 - nodes in this community are weakly interconnected._