import test from 'node:test';
import assert from 'node:assert/strict';
import { simulate } from '../core.mjs';
test('break sends delimiter and leaves a pending tail', () => {
  const r = simulate({ text: 'hi\nthere' });
  assert.deepEqual(r.messages, [{ text: 'hi\n', length: 3, at: 3, reason: 'break' }]);
  assert.equal(r.pending, 'there'); assert.equal(r.echo, 'hi\nthere');
});
test('ASCII translation is separate from original local echo', () => {
  const r = simulate({ text: 'azß😀', uppercase: true, flush: true });
  assert.equal(r.echo, 'azß😀'); assert.equal(r.messages[0].text, 'AZß😀'); assert.equal(r.messages[0].length, 4);
});
test('capacity, exact boundary and break priority', () => {
  assert.deepEqual(simulate({ text: 'abcd', limit: 2 }).messages.map(m => m.text), ['ab', 'cd']);
  assert.equal(simulate({ text: 'a\n', limit: 2, flush: true }).messages[0].reason, 'break');
  assert.equal(simulate({ text: 'a\n', limit: 2, flush: true }).messages.length, 1);
});
test('replay does not flush before the final character', () => {
  const r = simulate({ text: 'abc', steps: 2, flush: true });
  assert.equal(r.echo, 'ab'); assert.equal(r.pending, 'ab'); assert.equal(r.messages.length, 0);
  assert.equal(simulate({ text: 'abc', steps: 3, flush: true }).messages[0].reason, 'end flush');
});
test('empty input and zero replay never emit empty messages', () => {
  assert.equal(simulate({ text: '', flush: true }).messages.length, 0);
  assert.equal(simulate({ text: 'hi', steps: 0 }).echo, '');
});
test('delimiter-only input, repeated delimiters and alternate break rules', () => {
  assert.equal(simulate({ text: '\n\n' }).messages.length, 2);
  assert.deepEqual(simulate({ text: 'a b\nc', breaks: 'both' }).messages.map(m => m.text), ['a ', 'b\n']);
  assert.equal(simulate({ text: 'a\nb', breaks: 'space' }).messages.length, 0);
  assert.equal(simulate({ text: ' \n', breaks: 'none' }).pending, ' \n');
});
test('messages plus pending conserve the translated stream at every replay position', () => {
  for (const text of ['one two\nthree', '😀a ß\n', '', '\n\n']) for (const breaks of ['newline','space','both','none']) for (const limit of [1,2,10]) {
    for (let steps = 0; steps <= Array.from(text).length; steps++) {
      const r = simulate({ text, steps, breaks, limit, uppercase: true, flush: true });
      assert.equal(r.messages.map(m => m.text).join('') + r.pending, Array.from(text).slice(0, steps).join('').replace(/[a-z]/g, x => x.toUpperCase()));
      assert.ok(r.messages.every(m => m.length <= limit));
    }
  }
});
test('reject invalid options and excessive input', () => {
  for (const limit of [0,257,1.5,NaN,'2']) assert.throws(() => simulate({ text: 'x', limit }));
  for (const steps of [-1,2,0.5]) assert.throws(() => simulate({ text: 'x', steps }));
  assert.throws(() => simulate({ text: 'x', breaks: 'tab' }));
  assert.throws(() => simulate({ text: 'x'.repeat(4001) }));
  assert.throws(() => simulate({ text: null }));
});
