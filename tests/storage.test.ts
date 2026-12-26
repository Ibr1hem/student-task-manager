import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  computeTaskStats,
  getCalendarDayDiff,
  getDefaultSampleTasks,
  getDueStatusLabel,
  getRelativeDateString,
  isTaskDueToday,
  isTaskOverdue,
  isTaskUpcomingNext7Days,
  sortTasks,
} from '../src/services/storage';

const due = (days: number, completed = false) => ({ dueDate: getRelativeDateString(days), completed });

test('counts calendar days across months and leap years', () => {
  assert.equal(getCalendarDayDiff('2026-03-01', '2026-02-28'), 1);
  assert.equal(getCalendarDayDiff('2028-03-01', '2028-02-28'), 2);
  assert.equal(getCalendarDayDiff('2026-12-31', '2027-01-01'), -1);
});

test('puts each unfinished task in the right deadline group', () => {
  assert.ok(isTaskOverdue(due(-1)));
  assert.ok(isTaskDueToday(due(0)));
  assert.ok(isTaskUpcomingNext7Days(due(1)));
  assert.ok(isTaskUpcomingNext7Days(due(7)));
  assert.ok(!isTaskUpcomingNext7Days(due(8)));
});

test('never counts a completed task as overdue', () => {
  assert.ok(!isTaskOverdue(due(-5, true)));
  assert.equal(getDueStatusLabel(getRelativeDateString(-5), true).variant, 'completed');
});

test('computes the dashboard numbers', () => {
  assert.deepEqual(computeTaskStats(getDefaultSampleTasks()), {
    total: 5,
    completed: 1,
    pending: 4,
    overdue: 1,
    dueToday: 1,
    upcomingNext7Days: 1,
  });
});

test('sorts by nearest deadline without changing the original list', () => {
  const tasks = getDefaultSampleTasks();
  const before = tasks.map((task) => task.id);
  assert.deepEqual(sortTasks(tasks).map((task) => task.id), ['demo-4', 'demo-3', 'demo-2', 'demo-1', 'demo-5']);
  assert.deepEqual(tasks.map((task) => task.id), before);
});
