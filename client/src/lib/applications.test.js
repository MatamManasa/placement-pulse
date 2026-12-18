import test from 'node:test';
import assert from 'node:assert/strict';
import { daysUntil, deadlineLabel, filterApplications, getStats, getUpcoming, initials } from './applications.js';

const rows = [
  { id: '1', company: 'Acme', role: 'Frontend Intern', location: 'Hyderabad', status: 'Interview', priority: 'High', deadline: '2028-01-02', createdAt: '2027-12-01' },
  { id: '2', company: 'Bright Tech', role: 'Backend Intern', location: 'Remote', status: 'Applied', priority: 'Medium', deadline: '2027-12-30', createdAt: '2027-12-03' },
  { id: '3', company: 'Cedar', role: 'Developer', location: 'Pune', status: 'Offer', priority: 'High', deadline: '2027-12-29', createdAt: '2027-12-02' },
  { id: '4', company: 'Delta', role: 'Data Intern', location: '', status: 'Saved', priority: 'Low', deadline: '', createdAt: '2027-12-04' },
];

test('stats reflect each stage and active count', () => {
  const stats = getStats(rows);
  assert.equal(stats.total, 4);
  assert.equal(stats.active, 2);
  assert.equal(stats.interviews, 1);
  assert.equal(stats.offers, 1);
  assert.equal(stats.statuses.Rejected, 0);
});
test('empty stats include every stage', () => assert.equal(getStats([]).total, 0));
test('search is case insensitive and includes roles and location', () => {
  assert.equal(filterApplications(rows, { q: '  REMOTE  ' })[0].id, '2');
  assert.equal(filterApplications(rows, { q: 'Frontend' })[0].id, '1');
});
test('status and priority filters combine', () => assert.deepEqual(filterApplications(rows, { status: 'Interview', priority: 'High' }).map(x => x.id), ['1']));
test('sort by newest, company and deadline leaves input unchanged', () => {
  assert.deepEqual(filterApplications(rows, { sort: 'newest' }).map(x => x.id), ['4', '2', '3', '1']);
  assert.deepEqual(filterApplications(rows, { sort: 'company' }).map(x => x.id), ['1', '2', '3', '4']);
  assert.deepEqual(filterApplications(rows, { sort: 'deadline' }).map(x => x.id), ['3', '2', '1', '4']);
  assert.equal(rows[0].id, '1');
});
test('deadline calendar calculations handle overdue and time zones', () => {
  assert.equal(daysUntil('2027-12-30', '2028-01-01'), -2);
  assert.equal(deadlineLabel('2028-01-01', '2028-01-01'), 'Today');
  assert.equal(deadlineLabel('2028-01-02', '2028-01-01'), 'Tomorrow');
  assert.equal(deadlineLabel('2027-12-30', '2028-01-01'), '2 days overdue');
});
test('upcoming panel excludes closed statuses and missing deadlines', () => {
  assert.deepEqual(getUpcoming(rows, '2028-01-01').map(x => [x.id, x.days]), [['2', -2], ['1', 1]]);
});
test('company avatar uses initial letters', () => assert.equal(initials('Bright Tech'), 'BT'));
