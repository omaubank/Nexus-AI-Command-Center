import { test, expect } from '@playwright/test';

test('ORBIT AI V2 core browser flow, persistence and backup restore', async ({ page }) => {
  await page.goto('http://127.0.0.1:4173', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#calendar button')).toHaveCount(30);
  await expect(page.locator('#daylabel')).toContainText('DAY 1 OF 30');

  await page.locator('#dailyPlan').fill('Day one browser QA plan');
  await page.locator('#savePlan').click();
  await expect.poll(async () => page.evaluate(() => JSON.parse(localStorage.getItem('nexus-life-command-center-v1')).records['1'].plan)).toBe('Day one browser QA plan');

  await page.locator('#calendar button').nth(1).click();
  await expect(page.locator('#daylabel')).toContainText('DAY 2 OF 30');
  await page.locator('#dailyPlan').fill('Day two separate plan');
  await page.locator('#savePlan').click();

  await page.locator('#calendar button').first().click();
  await expect(page.locator('#dailyPlan')).toHaveValue('Day one browser QA plan');
  await page.locator('#calendar button').nth(1).click();
  await expect(page.locator('#dailyPlan')).toHaveValue('Day two separate plan');

  await page.locator('#module-career [data-field="goal"]').fill('Complete browser QA');
  await page.locator('#module-career [data-field="action"]').fill('Run the acceptance checklist');
  await page.locator('#module-career [data-save-module]').click();
  await expect.poll(async () => page.evaluate(() => JSON.parse(localStorage.getItem('nexus-life-command-center-v1')).modules.career.goal)).toBe('Complete browser QA');

  await page.locator('#generateActions').click();
  await expect(page.locator('#aiActionStatus')).toContainText('actions added');

  const downloadPromise = page.waitForEvent('download');
  await page.locator('#exportData').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toContain('orbit-ai-backup-');
  const backupPath = await download.path();
  expect(backupPath).toBeTruthy();

  await page.evaluate(() => localStorage.removeItem('nexus-life-command-center-v1'));
  page.on('dialog', dialog => dialog.accept());
  await page.locator('#importData').setInputFiles(backupPath);
  await expect.poll(async () => page.evaluate(() => JSON.parse(localStorage.getItem('nexus-life-command-center-v1')).records['1'].plan)).toBe('Day one browser QA plan');
  await expect(page.locator('#dashGoals')).toHaveText('1');

  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('#calendar button')).toHaveCount(30);
  await page.locator('#calendar button').nth(1).click();
  await expect(page.locator('#dailyPlan')).toHaveValue('Day two separate plan');
});

test('ORBIT AI V2 fits a narrow Android-sized viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:4173', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#calendar button')).toHaveCount(30);
  await expect(page.locator('#commandDashboard')).toBeVisible();
  await expect(page.locator('#lifeModules')).toBeVisible();
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    page: document.documentElement.scrollWidth
  }));
  expect(dimensions.page).toBeLessThanOrEqual(dimensions.viewport + 1);
  await page.locator('#calendar button').nth(14).click();
  await expect(page.locator('#daylabel')).toContainText('DAY 15 OF 30');
});


test('ORBIT AI V2 rejects malformed backups without overwriting existing data', async ({ page }) => {
  await page.goto('http://127.0.0.1:4173', { waitUntil: 'domcontentloaded' });
  await page.locator('#dailyPlan').fill('Keep this saved plan');
  await page.locator('#savePlan').click();

  page.on('dialog', async dialog => {
    expect(dialog.type()).toBe('alert');
    expect(dialog.message()).toContain('Could not import');
    await dialog.accept();
  });
  await page.locator('#importData').setInputFiles({
    name: 'broken-backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({
      app: 'Orbit AI Personal Operating System',
      version: 3,
      state: {
        records: { '1': { plan: 42, tasks: [] } },
        modules: {
          body: {}, mind: {}, career: {}, finance: {}, relationships: {}, discipline: {}
        }
      }
    }))
  });

  await expect.poll(async () => page.evaluate(() => JSON.parse(localStorage.getItem('nexus-life-command-center-v1')).records['1'].plan)).toBe('Keep this saved plan');
  await expect(page.locator('#dailyPlan')).toHaveValue('Keep this saved plan');
});
