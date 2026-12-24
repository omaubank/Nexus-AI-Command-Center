import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const scriptMatch = html.match(/<script>([\\s\\S]*?)<\\/script>/);
assert.ok(scriptMatch, 'inline application script exists');
test('application JavaScript parses', () => {
  assert.doesNotThrow(() => new vm.Script(scriptMatch[1]));
});
const requiredIds = [
  'commandDashboard','dashGoals','dashOnTrack','dashExecution','dashReviews',
  'dashAlerts','weeklyReview','weekSelect','saveWeekReview','lifeModules',
  'moduleGrid','orbitIntelligence','generateActions','refreshCoach',
  'reminderQueue','dailyPlan','missions','saveReview','exportData','importData'
];
for (const id of requiredIds) {
  test('required UI element: ' + id, () => {
    assert.match(html, new RegExp('id="' + id + '"'));
  });
}
test('30 independent daily workspaces are initialized', () => {
  assert.match(scriptMatch[1], /for\\s*\\(let d=1;d<=30;d\\+\\+\\)/);
  assert.match(scriptMatch[1], /state\\.records\\[key\\]/);
});
test('backup export and import are wired', () => {
  assert.match(scriptMatch[1], /exportData.*?onclick/);
  assert.match(scriptMatch[1], /importData.*?onchange/);
});
test('responsive layout rules exist', () => {
  assert.match(html, /@media/);
});
test('no unsupported remote AI or notification integration is implied', () => {
  assert.doesNotMatch(scriptMatch[1], /Notification\\.requestPermission/);
});
