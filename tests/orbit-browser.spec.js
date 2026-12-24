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
  page.on('dialog', async dialog => { expect(dialog.message()).toContain('Backup restored successfully'); await dialog.accept(); });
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


test('ORBIT AI V2 daily workspace, reviews, scorecard, themes and all six modules', async ({ page }) => {
  await page.goto('http://127.0.0.1:4173', { waitUntil: 'domcontentloaded' });

  // Daily mission lifecycle: add, complete, record action and evidence.
  await page.locator('#newmission').fill('Browser QA custom mission');
  await page.locator('#addform button[type="submit"], #addform button').click();
  const mission = page.locator('#missions .mission').filter({ hasText: 'Browser QA custom mission' });
  await expect(mission).toBeVisible();
  await mission.locator('input[type="checkbox"]').check();
  await mission.locator('button').first().click();
  await expect(page.locator('#missionEditor')).toBeVisible();
  await page.locator('#editorAction').fill('Test the daily workflow');
  await page.locator('#editorResult').fill('Mission verified in Chromium');
  await page.locator('#saveMissionRecord').click();
  await expect(page.locator('#missionEditor')).toBeHidden();
  await expect.poll(async () => page.evaluate(() => {
    const s=JSON.parse(localStorage.getItem('nexus-life-command-center-v1'));
    return s.records['1'].tasks.find(t=>t.text==='Browser QA custom mission')?.evidence;
  })).toBe('Mission verified in Chromium');

  // Explicit daily review and scorecard persistence.
  await page.locator('#reviewText').fill('Daily review completed during automated QA.');
  await page.locator('#reviewRating').selectOption({ label: /4/ }).catch(async () => page.locator('#reviewRating').selectOption('4'));
  await page.locator('#saveReview').click();
  await expect(page.locator('#reviewStatus')).toContainText('REVIEW SAVED');
  await page.locator('#priority').fill('Finish the product QA');
  await page.locator('#win').fill('All core screens verified');
  await page.locator('#save').click();
  await expect.poll(async () => page.evaluate(() => {
    const s=JSON.parse(localStorage.getItem('nexus-life-command-center-v1'));
    return [s.priority,s.win,s.records['1'].review];
  })).toEqual(['Finish the product QA','All core screens verified','Daily review completed during automated QA.']);

  // Weekly review workflow.
  await page.locator('#weekSelect').selectOption('2');
  await page.locator('#weekWins').fill('Completed weekly QA');
  await page.locator('#weekBlockers').fill('No blockers');
  await page.locator('#weekCorrection').fill('Continue regression testing');
  await page.locator('#saveWeekReview').click();
  await expect(page.locator('#weekStatus')).toContainText('WEEK 2 REVIEW SAVED');
  await expect.poll(async () => page.evaluate(() => JSON.parse(localStorage.getItem('nexus-life-command-center-v1')).weeklyReviews['2'].wins)).toBe('Completed weekly QA');

  // Every life module accepts and persists its own goal.
  for (const id of ['body','mind','career','finance','relationships','discipline']) {
    const card=page.locator('#module-'+id);
    await expect(card).toBeVisible();
    await card.locator('[data-field="goal"]').fill('QA goal '+id);
    await card.locator('[data-field="action"]').fill('QA next action '+id);
    await card.locator('[data-save-module]').click();
    await expect.poll(async () => page.evaluate((key) => JSON.parse(localStorage.getItem('nexus-life-command-center-v1')).modules[key].goal, id)).toBe('QA goal '+id);
  }

  // Theme controls and audit history.
  await page.getByRole('button', { name: 'Emerald theme' }).click();
  await expect(page.locator('body')).toHaveAttribute('data-theme','emerald');
  await expect(page.locator('#auditLog')).toContainText('WEEKLY REVIEW');
  await expect(page.locator('#auditLog')).toContainText('DAY REVIEW');
  await expect(page.locator('#auditLog')).toContainText('ACTION & EVIDENCE');
  await expect(page.locator('#auditLog')).toContainText('TASK ADDED');
  await page.getByRole('button', { name: 'Aurora theme' }).click();
});
