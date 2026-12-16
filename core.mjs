export function simulate({ text, breaks = 'newline', limit = 16, uppercase = false, flush = false, steps } = {}) {
  if (typeof text !== 'string' || text.length > 4000) throw new RangeError('Use at most 4,000 UTF-16 code units of text.');
  if (!['newline', 'space', 'both', 'none'].includes(breaks)) throw new TypeError('Choose a supported break rule.');
  if (!Number.isInteger(limit) || limit < 1 || limit > 256) throw new RangeError('Buffer limit must be an integer from 1 to 256.');
  if (typeof uppercase !== 'boolean' || typeof flush !== 'boolean') throw new TypeError('Translation and flush options must be booleans.');
  const input = Array.from(text);
  const count = steps === undefined ? input.length : steps;
  if (!Number.isInteger(count) || count < 0 || count > input.length) throw new RangeError('Replay position is outside the input.');
  const messages = [], events = [];
  let pending = [], echo = '';
  for (let i = 0; i < count; i++) {
    const character = input[i];
    const translated = uppercase && /^[a-z]$/.test(character) ? character.toUpperCase() : character;
    echo += character;
    pending.push(translated);
    const isBreak = (character === '\n' && ['newline', 'both'].includes(breaks)) ||
      (character === ' ' && ['space', 'both'].includes(breaks));
    const reason = isBreak ? 'break' : pending.length === limit ? 'capacity' : null;
    if (reason) {
      messages.push({ text: pending.join(''), length: pending.length, at: i + 1, reason });
      pending = [];
    }
    events.push({ position: i + 1, character, translated, reason, pending: pending.join('') });
  }
  if (flush && count === input.length && pending.length) {
    messages.push({ text: pending.join(''), length: pending.length, at: count, reason: 'end flush' });
    pending = [];
  }
  return { echo, messages, events, pending: pending.join(''), processed: count, total: input.length,
    sentCharacters: messages.reduce((sum, message) => sum + message.length, 0), complete: count === input.length };
}
