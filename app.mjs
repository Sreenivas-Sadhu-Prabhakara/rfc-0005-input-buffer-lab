import { simulate } from './core.mjs';
import './share.mjs';
const $ = id => document.getElementById(id);
const visible = text => JSON.stringify(text);
function render() {
  try {
    const r = simulate({ text: $('text').value, breaks: $('breaks').value, limit: $('limit').valueAsNumber,
      uppercase: $('uppercase').checked, flush: $('flush').checked, steps: $('steps').valueAsNumber });
    $('error').textContent = ''; $('output').hidden = false;
    $('position').textContent = `${r.processed} / ${r.total}`;
    $('count').textContent = r.messages.length;
    $('pending-count').textContent = Array.from(r.pending).length;
    $('status').textContent = `${r.processed} input events replayed. ${r.sentCharacters} characters sent in ${r.messages.length} messages. ${r.complete ? 'Replay complete.' : 'Replay paused; end flush has not run.'}`;
    $('echo').textContent = r.echo || '(empty)'; $('pending').textContent = r.pending || '(empty)';
    $('step').disabled = r.complete; $('rewind').disabled = r.processed === 0;
    $('messages').replaceChildren(...r.messages.map((message, index) => {
      const li = document.createElement('li'), code = document.createElement('code');
      li.textContent = `Message ${index + 1} · ${message.length} characters · ${message.reason} at step ${message.at}`;
      code.textContent = visible(message.text); li.append(code); return li;
    }));
    if (!r.messages.length) { const li = document.createElement('li'); li.textContent = 'No messages sent yet.'; $('messages').append(li); }
    $('trace').replaceChildren(...r.events.slice(0, 100).map(event => {
      const tr = document.createElement('tr');
      for (const value of [event.position, visible(event.character), visible(event.translated), event.reason || 'buffer']) {
        const td = document.createElement('td'); td.textContent = value; tr.append(td);
      }
      return tr;
    }));
  } catch (error) {
    $('error').textContent = error.message; $('output').hidden = true;
  }
}
function refreshText() {
  $('steps').max = Array.from($('text').value).length; $('steps').value = $('steps').max; render();
}
$('text').addEventListener('input', refreshText);
for (const id of ['breaks', 'limit', 'uppercase', 'flush', 'steps']) $(id).addEventListener('input', render);
$('step').addEventListener('click', () => { $('steps').value = Math.min(Number($('steps').max), $('steps').valueAsNumber + 1); render(); });
$('rewind').addEventListener('click', () => { $('steps').value = 0; render(); });
$('all').addEventListener('click', () => { $('steps').value = $('steps').max; render(); });
function example(text, breaks) {
  $('text').value = text; $('breaks').value = breaks; $('limit').value = 16;
  $('uppercase').checked = false; $('flush').checked = false; refreshText();
}
$('example').addEventListener('click', () => example('help\nstatus', 'newline'));
$('words').addEventListener('click', () => example('one two three', 'space'));
refreshText();
