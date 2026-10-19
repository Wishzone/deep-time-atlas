const test = require('node:test');
const assert = require('node:assert/strict');
const reading = require('../dist/reading-time.js');

test('automatic pacing grows with visible reading content and includes each visible section', () => {
  const shorter = { title: '生命记录', summary: '字'.repeat(100) };
  const longer = { ...shorter, detail: '字'.repeat(100), onset: '字'.repeat(100) };
  assert.ok(reading.delay(longer) > reading.delay(shorter));

  for (const field of ['title', 'summary', 'detail', 'onset']) {
    assert.ok(reading.delay({ [field]: '字'.repeat(150) }) > reading.delay({}), `${field} needs reading time`);
  }
});

test('collapsed evidence and formatting whitespace do not prolong visible-content reading time', () => {
  const event = { title: '生命', summary: '字'.repeat(120), detail: '地层记录', onset: '出现标志' };
  assert.equal(reading.delay({ ...event, evidence: '证据'.repeat(10000) }), reading.delay(event));
  const spaced = Object.fromEntries(Object.entries(event).map(([key, text]) => [key, ' \n' + text.split('').join(' \t') + '\n ']));
  assert.equal(reading.delay(spaced), reading.delay(event));
});

test('fixed 15, 30 and 60 second choices override content length', () => {
  for (const seconds of [15, 30, 60]) {
    const mode = String(seconds);
    assert.equal(reading.delay(null, mode), seconds * 1000);
    assert.equal(reading.delay({ title: '短' }, mode), seconds * 1000);
    assert.equal(reading.delay({ detail: '长'.repeat(100000) }, mode), seconds * 1000);
  }
});

test('automatic pacing remains within 20–90 seconds, rounded to readable five-second steps', () => {
  for (const event of [undefined, null, {}, { title: '短' }]) assert.equal(reading.delay(event), 20000);
  assert.equal(reading.delay({ detail: '长'.repeat(100000) }), 90000);

  let previous = 0;
  for (let characters = 0; characters <= 1000; characters += 13) {
    const delay = reading.delay({ detail: '字'.repeat(characters) });
    assert.ok(delay >= 20000 && delay <= 90000);
    assert.equal(delay % 5000, 0);
    assert.ok(delay >= previous);
    previous = delay;
  }
});

test('unknown pacing preferences safely fall back to the automatic content duration', () => {
  const event = { summary: '字'.repeat(200) };
  for (const mode of ['', 'invalid', undefined, null]) assert.equal(reading.delay(event, mode), reading.delay(event, 'auto'));
});
