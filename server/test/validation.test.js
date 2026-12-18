import test from 'node:test';
import assert from 'node:assert/strict';
import { validateApplication, validateFilters, validateId } from '../src/utils/validation.js';

const valid = { company: 'Acme Labs', role: 'Developer Intern' };
const fails = (fn, key) => assert.throws(fn, error => error.status === 400 && (!key || Boolean(error.details?.[key])));

test('minimal valid input is trimmed and default values are populated', () => {
  assert.deepEqual(validateApplication({ company: ' Acme Labs ', role: 'Developer Intern' }), {
    ...valid, location: '', status: 'Saved', priority: 'Medium', deadline: '', appliedOn: '', applicationUrl: '', notes: '',
  });
});
test('required company and role cannot be blank', () => fails(() => validateApplication({ company: ' ', role: '' }), 'company'));
test('non-string field is rejected', () => fails(() => validateApplication({ ...valid, notes: 42 }), 'notes'));
test('invalid status is rejected', () => fails(() => validateApplication({ ...valid, status: 'Finished' }), 'status'));
test('invalid priority is rejected', () => fails(() => validateApplication({ ...valid, priority: 'Critical' }), 'priority'));
test('impossible calendar date is rejected', () => fails(() => validateApplication({ ...valid, deadline: '2025-02-30' }), 'deadline'));
test('valid leap date and HTTPS URL accepted', () => {
  const value = validateApplication({ ...valid, deadline: '2028-02-29', applicationUrl: 'https://example.com/jobs/1' });
  assert.equal(value.deadline, '2028-02-29');
  assert.equal(value.applicationUrl, 'https://example.com/jobs/1');
});
test('non-http URL is rejected', () => fails(() => validateApplication({ ...valid, applicationUrl: 'javascript:alert(1)' }), 'applicationUrl'));
test('notes cannot exceed 1500 characters', () => fails(() => validateApplication({ ...valid, notes: 'x'.repeat(1501) }), 'notes'));
test('unknown fields are rejected, including Mongo operator objects', () => fails(() => validateApplication({ ...valid, $set: { company: 'bad' } }), '$set'));
test('unknown prototype field is rejected', () => fails(() => validateApplication(JSON.parse('{"company":"A","role":"B","__proto__":"x"}')), '__proto__'));
test('PATCH validates only supplied fields and does not overwrite other fields', () => {
  assert.deepEqual(validateApplication({ status: 'Interview' }, { partial: true }), { status: 'Interview' });
});
test('empty PATCH and array body are rejected', () => {
  fails(() => validateApplication({}, { partial: true }));
  fails(() => validateApplication([]));
});
test('IDs must be 24 hexadecimal characters', () => {
  assert.equal(validateId('0123456789abcdef01234567'), '0123456789abcdef01234567');
  fails(() => validateId('invalid'));
});
test('filter values are validated and trimmed', () => {
  assert.deepEqual(validateFilters({ q: ' Acme ', status: 'Applied' }), { q: 'Acme', status: 'Applied' });
  fails(() => validateFilters({ status: 'invalid' }));
  fails(() => validateFilters({ q: ['one', 'two'] }));
});
