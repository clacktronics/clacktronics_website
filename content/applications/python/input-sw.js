/* Keyboard input for the Python IDE's input().
 *
 * The interpreter runs in a worker and Python's input() has to block until
 * someone types an answer. Without cross-origin isolation a worker cannot
 * sleep on shared memory, but it can make a synchronous request, and this
 * service worker holds that request open until the page posts the line typed
 * into the shell. See content/applications/python/worker.js for the other half.
 *
 * It is registered with a scope of this folder only, which contains no pages,
 * so it controls nothing but the interpreter worker. It answers one URL that
 * does not exist on the server and passes every other request straight
 * through, so a stale copy of it can never serve the site an old file. */

const PATH = '/__clack_stdin__';

/* Answers waiting for their request, and requests waiting for their answer.
 * Either can arrive first: the page posts as soon as Enter is pressed, while
 * the worker's request may be between two of its 20-second polls. */
const answers = new Map();
const waiting = new Map();

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

const reply = (body, status = 200) => new Response(status === 204 ? null : body, {
  status,
  headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (!url.pathname.endsWith(PATH)) return;
  if (url.searchParams.has('probe')) {
    event.respondWith(reply('clack-stdin'));
    return;
  }
  const id = url.searchParams.get('id') || '';
  if (answers.has(id)) {
    const text = answers.get(id);
    answers.delete(id);
    event.respondWith(reply(text));
    return;
  }
  event.respondWith(new Promise(resolve => {
    const timer = setTimeout(() => {
      waiting.delete(id);
      resolve(reply('', 204));
    }, 20000);
    waiting.set(id, text => {
      clearTimeout(timer);
      waiting.delete(id);
      resolve(reply(text));
    });
  }));
});

self.addEventListener('message', event => {
  const { type, id, text } = event.data || {};
  if (type !== 'clack-stdin' || typeof id !== 'string') return;
  const line = String(text ?? '');
  const pending = waiting.get(id);
  if (pending) pending(line);
  else answers.set(id, line);
});
