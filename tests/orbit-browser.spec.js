import { test, expect } from '@playwright/test';

test('ORBIT AI V2 core browser flow', async ({ page }) => {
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

  await expect(page.locator('#dashGoals')).toHaveText('1');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('#calendar button')).toHaveCount(30);
  await page.locator('#calendar button').nth(1).click();
  await expect(page.locator('#dailyPlan')).toHaveValue('Day two separate plan');
});
