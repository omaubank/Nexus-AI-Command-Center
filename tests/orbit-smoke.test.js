import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const scriptStart = html.indexOf('<script>') + '<script>'.length;
const scriptEnd = html.indexOf('</script>', scriptStart);
assert.ok(scriptStart >= 8 && scriptEnd > scriptStart, 'inline application script exists');
const script = html.slice(scriptStart, scriptEnd);

test('application JavaScript parses', () => {
  assert.doesNotThrow(() => new vm.Script(script));
});
const requiredIds = [
  'commandDashboard','dashGoals','dashOnTrack','dashExecution','dashReviews',
  'dashAlerts','weeklyReview','weekSelect','saveWeekReview','lifeModules',
  'moduleGrid','orbitIntelligence','generateActions','refreshCoach',
  'reminderQueue','dailyPlan','missions','saveReview','exportData','importData'
];
for (const id of requiredIds) {
  test('required UI element: ' + id, () => assert.ok(html.includes('id="' + id + '"')));
}
test('30 independent daily workspaces are initialized', () => {
  assert.ok(script.includes('for(let d=1;d<=30;d++)'));
  assert.ok(script.includes('state.records[key]'));
});
test('backup export and import are wired', () => {
  assert.ok(script.includes("$('exportData').onclick"));
  assert.ok(script.includes("$('importData').onchange"));
});
test('responsive layout rules exist', () => assert.ok(html.includes('@media')));
test('no device notification integration is claimed by the current build', () => {
  assert.ok(!script.includes('Notification.requestPermission'));
});
