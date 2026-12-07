import { expect, test } from "@playwright/test";

const shots = (name: string) => `.impeccable/review/leader-reviews/${name}.png`;

test("a member scores every criterion for the next unreviewed colleague using the keyboard", async ({ page }) => {
  await page.goto("/leader-reviews?actor=user");
  await expect(page.getByRole("link", { name: "Penilaian Leader" })).toBeVisible();
  await expect(page.getByText("1 dari 3")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Citra Wulandari" })).toBeVisible();

  await page.getByRole("button", { name: "Simpan penilaian" }).click();
  await expect(page.getByRole("alert")).toContainText("Ketepatan data, Kejelasan penyampaian, Pencapaian target");

  await page.getByRole("radio", { name: "Ketepatan data: 5" }).focus();
  await page.keyboard.press("Space");
  await page.getByRole("group", { name: "Kejelasan penyampaian" }).getByText("3", { exact: true }).click();
  await page.getByRole("group", { name: "Pencapaian target" }).getByText("4", { exact: true }).click();
  await expect(page.getByRole("radio", { name: "Ketepatan data: 5" })).toBeChecked();
  await page.getByLabel(/Masukan/).fill("Perjelas sumber data penjualan.");
  await page.route("**/api/leader-reviews/sessions/raker/reviews", async (route) => {
    expect(route.request().postDataJSON()).toEqual({ revieweeId: "l2", scores: [5, 3, 4], feedback: "Perjelas sumber data penjualan." });
    await route.fulfill({ status: 201, json: { revieweeId: "l2", scores: [5, 3, 4], feedback: "Perjelas sumber data penjualan." } });
  });
  await page.getByRole("button", { name: "Simpan penilaian" }).click();
  await expect(page.getByText("Penilaian tersimpan")).toBeVisible();
  await expect(page.getByText("2 dari 3")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Dimas Saputra" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Citra Wulandari\s*Sudah dinilai/ })).toBeVisible();

  await page.getByRole("button", { name: /Bunga Lestari/ }).click();
  await expect(page.getByRole("radio", { name: "Pencapaian target: 5" })).toBeChecked();
  await expect(page.getByRole("button", { name: "Perbarui penilaian" })).toBeVisible();
  await page.screenshot({ path: shots("member-desktop"), fullPage: true, animations: "disabled" });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("radio", { name: "Manajemen waktu: 1" })).toHaveCount(0);
  await page.screenshot({ path: shots("member-mobile"), fullPage: true, animations: "disabled" });
});

test("a BOD Monitor reads one results table, opens a leader's detail and sees progress without session controls", async ({ page }) => {
  await page.goto("/leader-reviews?actor=bod-monitor");
  await expect(page.getByRole("button", { name: "Buat sesi" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Tutup sesi" })).toHaveCount(0);
  await expect(page.getByTestId("leader-stat-finished")).toHaveText("2 dari 4 anggota");
  await expect(page.getByTestId("leader-stat-shown")).toHaveText("2 dari 4 leader");
  const table = page.getByRole("table");
  await expect(table.getByRole("row", { name: /Andi Pratama/ })).toContainText("4,06");
  await expect(table.getByRole("row", { name: /Citra Wulandari/ })).toContainText("5,00");
  await expect(table.getByRole("row", { name: /Bunga Lestari/ })).toContainText("Menunggu 3 penilai (2/3)");
  await expect(table.getByRole("row", { name: /Dimas Saputra/ })).toContainText("Belum dinilai");

  await page.getByRole("button", { name: "Nilai tertinggi" }).click();
  await expect(table.locator("tbody tr").first()).toContainText("Citra Wulandari");
  await expect(table.locator("tbody tr").last()).toContainText("Dimas Saputra");

  await table.getByRole("row", { name: /Andi Pratama/ }).click();
  const detail = page.getByRole("dialog", { name: "Andi Pratama" });
  await expect(detail).toContainText("Tambahkan rencana tindak lanjut per bulan.");
  await expect(detail).toContainText("Pencapaian target");
  await page.screenshot({ path: shots("bod-detail-desktop"), fullPage: true, animations: "disabled" });
  await page.keyboard.press("Escape");
  await expect(detail).toHaveCount(0);
  await table.getByRole("button", { name: "Bunga Lestari" }).click();
  await expect(page.getByRole("dialog", { name: "Bunga Lestari" })).toContainText("Nilai dan masukan tampil setelah minimal 3 penilai");
  await page.getByRole("button", { name: "Tutup rincian" }).click();

  await page.getByRole("tab", { name: /Progres pengisian/ }).click();
  await expect(page.getByRole("tab", { name: /Progres pengisian/ })).toContainText("2 belum selesai");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("tabpanel")).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  const progress = page.getByRole("tabpanel").getByRole("listitem");
  await expect(progress.first()).toContainText("Dimas Saputra");
  await expect(progress.first()).toContainText("0 dari 3 sudah dinilai");
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("tab", { name: "Hasil" })).toBeFocused();
  await expect(page.getByRole("table")).toBeVisible();

  await page.route("**/api/leader-reviews/sessions/raker/results", (route) => route.fulfill({ status: 503, json: { error: "Google Sheets sedang mencapai batas permintaan." } }));
  await page.getByRole("button", { name: "Perbarui data" }).click();
  await expect(page.getByText("Hasil belum diperbarui")).toBeVisible();
  await page.screenshot({ path: shots("bod-desktop"), fullPage: true, animations: "disabled" });
});

test("ten leaders with seven criteria fit one table on desktop and cards with a bottom panel on mobile", async ({ page }) => {
  await page.goto("/leader-reviews?actor=bod-monitor&state=large");
  const table = page.getByRole("table");
  await expect(table.getByRole("columnheader")).toHaveCount(11);
  await expect(table.locator("tbody tr")).toHaveCount(10);
  await expect(page.getByRole("combobox", { name: "Pilih sesi penilaian" }).locator("option")).toHaveText(["Raker Desember 2026 · Dibuka", "Raker Juni 2026 · Ditutup"]);
  await expect(table.getByRole("button", { name: "Kartika Sari Dewi Ramadhani" })).toHaveAttribute("title", "Kartika Sari Dewi Ramadhani");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: shots("large-desktop"), fullPage: true, animations: "disabled" });
  await page.setViewportSize({ width: 1280, height: 800 });
  await table.getByRole("button", { name: "Agus Santoso" }).click();
  await table.getByRole("row", { name: /Joko Susilo/ }).click();
  await expect(page.getByRole("dialog", { name: "Joko Susilo" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(table.getByRole("button", { name: "Joko Susilo" })).toBeFocused();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("table")).toBeHidden();
  const cards = page.getByRole("list", { name: "Hasil per leader" }).getByRole("button");
  await expect(cards).toHaveCount(10);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: shots("large-mobile"), fullPage: true, animations: "disabled" });
  await cards.filter({ hasText: "Dewi Anggraini" }).click();
  const detail = page.getByRole("dialog", { name: "Dewi Anggraini" });
  await expect(detail).toContainText("Penguasaan Materi");
  await expect(page.getByRole("button", { name: "Tutup rincian" })).toBeFocused();
  await page.screenshot({ path: shots("large-mobile-detail"), animations: "disabled" });
  await page.keyboard.press("Escape");
  await expect(detail).toHaveCount(0);
  await expect(cards.filter({ hasText: "Dewi Anggraini" })).toBeFocused();
});

test("a session without reviews explains when results appear and keeps progress available", async ({ page }) => {
  await page.goto("/leader-reviews?actor=bod-monitor&state=no-reviews");
  await expect(page.getByText("Belum ada penilaian masuk.")).toBeVisible();
  await expect(page.getByRole("table")).toHaveCount(0);
  await page.getByRole("tab", { name: /Progres pengisian/ }).click();
  await expect(page.getByRole("tab", { name: /Progres pengisian/ })).toContainText("4 belum selesai");
  await expect(page.getByRole("tabpanel").getByRole("listitem")).toHaveCount(4);
});

test("SuperAdmin opens a session for Executive Team with default criteria and can close it", async ({ page }) => {
  await page.goto("/leader-reviews?state=empty");
  await expect(page.getByText("Belum ada sesi penilaian.")).toBeVisible();
  await page.getByRole("button", { name: "Buat sesi" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("combobox", { name: "Divisi" })).toHaveValue("exec");
  await expect(dialog.getByText("4 dari 4 anggota dipilih")).toBeVisible();
  await expect(dialog.getByRole("textbox", { name: /Kriteria penilaian/ })).toHaveValue("Ketepatan data\nAnalisis masalah\nRencana tindak lanjut\nKepemimpinan & tanggung jawab\nPenyampaian & waktu\nTanya jawab");
  await dialog.getByRole("textbox", { name: "Nama sesi" }).fill("Raker Desember 2026");
  await dialog.getByRole("checkbox", { name: "Dimas Saputra" }).uncheck();
  await page.screenshot({ path: shots("admin-create-desktop"), fullPage: true, animations: "disabled" });
  let payload: unknown;
  await page.route("**/api/leader-reviews/sessions", async (route) => { payload = route.request().postDataJSON(); await route.fulfill({ status: 400, json: { error: "Divisi ini masih memiliki sesi penilaian yang dibuka." } }); });
  await dialog.getByRole("button", { name: "Buka sesi" }).click();
  await expect(dialog.getByRole("alert")).toContainText("masih memiliki sesi");
  expect(payload).toEqual({ divisionId: "exec", title: "Raker Desember 2026", criteria: ["Ketepatan data", "Analisis masalah", "Rencana tindak lanjut", "Kepemimpinan & tanggung jawab", "Penyampaian & waktu", "Tanya jawab"], participantIds: ["l0", "l1", "l2"] });

  await page.goto("/leader-reviews");
  await page.getByRole("button", { name: "Tutup sesi" }).click();
  await expect(page.getByRole("alertdialog")).toContainText("tidak dapat lagi mengisi");
  await page.route("**/api/leader-reviews/sessions/raker", async (route) => {
    expect(route.request().method()).toBe("PATCH");
    expect(route.request().postDataJSON()).toMatchObject({ status: "closed" });
    await route.fulfill({ status: 409, json: { error: "Sesi sedang diperbarui." } });
  });
  await page.getByRole("alertdialog").getByRole("button", { name: "Tutup sesi" }).click();
  await expect(page.getByText("Status sesi belum diubah")).toBeVisible();
  await page.screenshot({ path: shots("admin-desktop"), fullPage: true, animations: "disabled" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: shots("admin-mobile"), fullPage: true, animations: "disabled" });
});

test("SuperAdmin can remove a participant who left and sees locked criteria once reviews exist", async ({ page }) => {
  await page.goto("/leader-reviews?state=stale");
  await page.getByRole("button", { name: "Kelola Raker Desember 2026" }).click();
  const dialog = page.getByRole("dialog");
  const criteria = dialog.getByRole("textbox", { name: /Kriteria penilaian/ });
  await expect(criteria).toHaveAttribute("readonly", "");
  await expect(dialog.getByText("Terkunci karena penilaian sudah masuk")).toBeVisible();
  const former = dialog.getByRole("checkbox", { name: /Eko Mantan/ });
  await expect(former).toBeChecked();
  await expect(dialog.getByText("nonaktif atau pindah divisi")).toBeVisible();
  await former.uncheck();
  await page.route("**/api/leader-reviews/sessions/raker", async (route) => {
    expect(route.request().postDataJSON()).toMatchObject({ participantIds: ["l0", "l1", "l2", "l3"], status: "open" });
    await route.fulfill({ status: 409, json: { error: "Simulasi: tidak disimpan." } });
  });
  await dialog.getByRole("button", { name: "Simpan sesi" }).click();
  await expect(dialog.getByRole("alert")).toContainText("Simulasi");
  await page.screenshot({ path: shots("admin-stale-desktop"), fullPage: true, animations: "disabled" });
});

test("SuperAdmin tells sessions apart by division in the session picker", async ({ page }) => {
  await page.goto("/leader-reviews?state=large");
  await expect(page.getByRole("combobox", { name: "Pilih sesi penilaian" }).locator("option")).toHaveText(["Raker Desember 2026 · Executive Team · Dibuka", "Raker Juni 2026 · Executive Team · Ditutup"]);
  await expect(page.getByRole("button", { name: "Kelola Raker Desember 2026" })).toBeVisible();
});
