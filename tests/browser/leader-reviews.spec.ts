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

test("a BOD Monitor sees anonymous averages, criteria detail and feedback without session controls", async ({ page }) => {
  await page.goto("/leader-reviews?actor=bod-monitor");
  await expect(page.getByRole("button", { name: "Buat sesi" })).toHaveCount(0);
  await expect(page.getByText("2 dari 4")).toBeVisible();
  const rows = page.locator("li").filter({ hasText: "penilai" });
  await expect(rows).toHaveCount(3);
  await expect(page.getByText("4,06")).toHaveCount(2);
  await expect(page.getByText("Belum dinilai")).toBeVisible();
  await expect(page.getByText("Menunggu 3 penilai (2/3)")).toBeVisible();
  await page.getByText("Bunga LestariBelum ditampilkan").click();
  await expect(page.locator("details").filter({ hasText: "Bunga Lestari" }).getByText("Masukan ditampilkan setelah minimal 3 penilai.")).toBeVisible();
  await expect(page.getByRole("row", { name: /Citra Wulandari/ })).toContainText("5,00");
  await page.getByText("Andi Pratama2 masukan").click();
  await expect(page.getByText("Tambahkan rencana tindak lanjut per bulan.")).toBeVisible();
  await page.route("**/api/leader-reviews/sessions/raker/results", (route) => route.fulfill({ status: 503, json: { error: "Google Sheets sedang mencapai batas permintaan." } }));
  await page.getByRole("button", { name: "Perbarui data" }).click();
  await expect(page.getByText("Hasil belum diperbarui")).toBeVisible();
  await page.screenshot({ path: shots("bod-desktop"), fullPage: true, animations: "disabled" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: shots("bod-mobile"), fullPage: true, animations: "disabled" });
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
