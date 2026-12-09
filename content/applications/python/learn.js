/* Learn mode for the Python IDE: a course of short lessons shown beside the
 * editor, each ending in a small task the learner's own program is checked
 * against.
 *
 * Lessons are markdown files in python/lessons/, listed in order by
 * lessons.json, and rendered by the site's own renderer (assets/js/markdown.js)
 * so they read like every other window on the desktop. Writing a lesson needs
 * no JavaScript: a few fenced blocks with a second word on the fence carry the
 * exercise and are lifted out before the prose is rendered —
 *
 *   ```python starter    code put in the editor when the lesson opens
 *   ```python solution   a worked answer, offered after the hints run out
 *   ```python check      asserts run after the learner's program, see below
 *   ```text output       what the program should print, compared line by line
 *   ```text input        lines fed to input() during a check, one per line
 *   ```hint              one hint, shown one at a time in the order written
 *
 * Everything after a `## Your turn` heading is the task, drawn in a box of its
 * own. Every other ```python block gets a "Try it" button that loads it into
 * the editor and runs it, with the learner's own code kept to come back to.
 *
 * A check is plain Python run in a copy of the program's globals once it has
 * finished, so it can read the learner's variables and call their functions.
 * An assert's message is what the learner is told. It also gets OUTPUT (all
 * that was printed), LINES (the same, split), SOURCE, and uses('For', ...),
 * calls('print'), defines('area') and how_many('If'), which look at the program's
 * syntax tree — enough to ask for "a for loop" rather than just the answer.
 * run_with('Ada', 36) runs the whole program again with those answers typed
 * and returns what it printed, so every branch of an if can be tried;
 * capture(fn, *args) returns what one of the learner's functions prints; and
 * last_line(text) is the last line of some output that is not blank.
 *
 * Progress and each lesson's code live in localStorage, so a learner can close
 * the window and pick up where they were. The desktop also remembers which
 * lesson a window was on (ClackOSAppState) so a restored session reopens it. */
(() => {
'use strict';

const ide = window.ClackPythonIDE;
const md = window.ClackMarkdown;
if (!ide || !md) return;
const { cm } = ide;

const LESSONS = new URL('python/lessons/', location.href);
const STORE_KEY = 'clackos.python.learn';

const app = document.querySelector('.app');
const pane = document.getElementById('lesson');
const body = document.getElementById('lesson-body');
const crumb = document.getElementById('lesson-crumb');
const nextBtn = document.getElementById('lesson-next');
const continueBtn = document.getElementById('learn-continue');
const foot = document.getElementById('lesson-foot');

const backBtn = document.createElement('button');
backBtn.type = 'button';
backBtn.className = 'py-btn';
backBtn.dataset.cmd = 'learn-back';
backBtn.textContent = '↩ My code';
backBtn.title = 'Put your own code back in the editor';
backBtn.hidden = true;
foot.insertBefore(backBtn, foot.querySelector('.primary'));

const esc = md.esc;

/* ---------------- stored progress ---------------- */
function loadStore() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    return {
      current: typeof s.current === 'string' ? s.current : null,
      done: s.done && typeof s.done === 'object' ? s.done : {},
      code: s.code && typeof s.code === 'object' ? s.code : {}
    };
  } catch {
    return { current: null, done: {}, code: {} };
  }
}
const store = loadStore();
let saveTimer = 0;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch {}
  }, 250);
}

/* ---------------- the course ---------------- */
let course = null;
let order = [];          /* every lesson, flattened, in course order */
const coursePromise = fetch(new URL('lessons.json', LESSONS))
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(data => {
    course = data;
    order = [];
    for (const part of data.parts || [])
      for (const l of part.lessons || []) order.push({ ...l, part: part.title, n: order.length + 1 });
    updateMenu();
    return data;
  })
  .catch(error => {
    console.warn('Could not load the Python lessons:', error);
    return null;
  });

const lessonInfo = id => order.find(l => l.id === id) || null;

/* Lift the exercise blocks out of a lesson, leaving prose for the renderer. */
function parseLesson(text) {
  const { meta, body: raw } = md.parseFrontmatter(text);
  const lesson = { meta, starter: '', solution: '', check: '', output: null, inputs: [], hints: [] };
  const prose = raw.replace(/^```([\w-]+)(?:[ \t]+([\w-]+))?[ \t]*\r?\n([\s\S]*?)\r?\n?```[ \t]*$/gm,
    (whole, lang, role, code) => {
      if (lang === 'hint') { lesson.hints.push(code.trim()); return ''; }
      switch (role) {
        case 'starter': lesson.starter = code.replace(/\s+$/, '') + '\n'; return '';
        case 'solution': lesson.solution = code.replace(/\s+$/, '') + '\n'; return '';
        case 'check': lesson.check = code; return '';
        case 'output': lesson.output = code; return '';
        case 'input': lesson.inputs = code.replace(/\r/g, '').split('\n'); return '';
        default: return whole;
      }
    });
  const split = /^##[ \t]+Your turn[^\n]*$/im.exec(prose);
  lesson.prose = split ? prose.slice(0, split.index) : prose;
  lesson.task = split ? prose.slice(split.index + split[0].length) : '';
  return lesson;
}

const lessonCache = new Map();
function fetchLesson(id) {
  if (!lessonCache.has(id)) {
    lessonCache.set(id, fetch(new URL(`${id}.md`, LESSONS))
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.text(); })
      .then(parseLesson)
      .catch(error => { lessonCache.delete(id); throw error; }));
  }
  return lessonCache.get(id);
}

/* ---------------- state of the pane ---------------- */
let learning = false;
let lesson = null;       /* the open lesson: info from lessons.json + parsed file */
let mode = null;         /* 'task' while the editor holds the learner's code, 'example' after Try it */
let hintsShown = 0;
let scratch = null;      /* whatever was in the editor before the lessons opened */
let appState = null;

const lessonFile = () => `${lesson.id}.py`;

function setLearning(on) {
  if (on === learning) return;
  learning = on;
  if (on) {
    scratch = { code: cm.getValue(), file: ide.fileName() };
    requestRoom();
  } else {
    if (scratch) {
      cm.setValue(scratch.code);
      cm.clearHistory();
      ide.setFile(scratch.file);
    }
    scratch = null;
    lesson = null;
    mode = null;
  }
  app.classList.toggle('learning', on);
  pane.hidden = !on;
  updateMenu();
  appState?.report();
}

/* Four panes want a wider window than the bare IDE. Inside the desktop, ask
 * the window to grow — it will not grow past the desktop, and it never shrinks
 * a window someone has already made bigger. */
function requestRoom() {
  let host = null;
  try { host = window.ClackOSMountRoot?.host || window.frameElement; } catch {}
  if (!host) return;
  const width = Math.max(innerWidth, 1200);
  const height = Math.max(innerHeight, 720);
  if (width === innerWidth && height === innerHeight) return;
  host.dispatchEvent(new CustomEvent('clackos-resize', {
    bubbles: true, composed: true, detail: { width, height }
  }));
}

function updateMenu() {
  const has = !!lesson && learning;
  document.querySelectorAll('[data-needs-lesson]').forEach(b => { b.disabled = !learning || (!has && b.dataset.cmd !== 'learn-close'); });
  const label = continueBtn.querySelector('.label');
  const current = lessonInfo(store.current);
  label.textContent = current ? `Continue: ${current.n}. ${current.title}` : 'Start the first lesson';
  if (lesson) {
    const i = order.findIndex(l => l.id === lesson.id);
    foot.querySelector('[data-cmd="learn-prev"]').disabled = i <= 0;
    nextBtn.disabled = i >= order.length - 1;
    const hintBtn = foot.querySelector('[data-cmd="learn-hint"]');
    hintBtn.textContent = lesson.hints.length ? `Hint ${Math.min(hintsShown + 1, lesson.hints.length)}/${lesson.hints.length}` : 'Hint';
    hintBtn.disabled = !lesson.hints.length && !lesson.solution;
  }
  backBtn.hidden = mode !== 'example';
}

/* ---------------- the contents page ---------------- */
async function showContents() {
  setLearning(true);
  await coursePromise;
  if (mode === 'example') backToTask();
  pane.classList.add('contents');
  crumb.textContent = course?.title || 'Python lessons';
  if (!course) {
    body.innerHTML = '<div class="py-toc"><p class="intro">The lessons could not be loaded. Check the connection and try again.</p></div>';
    return;
  }
  const toc = document.createElement('div');
  toc.className = 'py-toc';
  const intro = document.createElement('div');
  intro.innerHTML = md.render(course.intro || '', {});
  intro.className = 'intro';
  toc.appendChild(intro);
  let n = 0;
  for (const part of course.parts) {
    const h = document.createElement('h2');
    h.textContent = part.title;
    toc.appendChild(h);
    const ol = document.createElement('ol');
    for (const l of part.lessons) {
      n++;
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.lesson = l.id;
      if (l.id === store.current) b.classList.add('current');
      b.innerHTML = `<span class="n">${n}</span><span class="t">${esc(l.title)}</span>`
        + (store.done[l.id] ? '<span class="tick" title="Done">✓</span>' : '');
      li.appendChild(b);
      ol.appendChild(li);
    }
    toc.appendChild(ol);
  }
  const done = order.filter(l => store.done[l.id]).length;
  const progress = document.createElement('p');
  progress.className = 'progress';
  progress.innerHTML = `<span>${done} of ${order.length} lessons done</span>`
    + (done || Object.keys(store.code).length ? '<button type="button" data-cmd="learn-forget">Start again</button>' : '');
  toc.appendChild(progress);
  body.replaceChildren(toc);
  body.scrollTo({ top: 0, behavior: 'instant' });   /* also cancels a smooth scroll still running */
  lesson = null;
  mode = null;
  updateMenu();
  appState?.report();
}

/* ---------------- one lesson ---------------- */
async function openLesson(id) {
  setLearning(true);
  await coursePromise;
  const info = lessonInfo(id) || order[0];
  if (!info) return showContents();
  let parsed;
  try {
    parsed = await fetchLesson(info.id);
  } catch (error) {
    body.innerHTML = `<div class="py-toc"><p class="intro">Lesson “${esc(info.title)}” could not be loaded (${esc(error.message)}).</p></div>`;
    return;
  }
  pane.classList.remove('contents');
  lesson = { ...info, ...parsed };
  hintsShown = 0;
  store.current = lesson.id;
  save();

  crumb.textContent = `${lesson.n}/${order.length} · ${lesson.part}`;
  const html = [];
  html.push(md.render(lesson.prose, lesson.meta));
  if (lesson.task.trim()) {
    html.push(`<section class="py-task"><div class="py-task-head">Your turn</div>${md.render(lesson.task, {})}</section>`);
  }
  html.push('<div class="py-hints" id="lesson-hints"></div><div class="py-result" id="lesson-result" aria-live="polite"></div>');
  body.innerHTML = html.join('');
  if (store.done[lesson.id]) showResult('pass', 'Done', 'You have finished this one already. Check it again, or carry on with the next lesson.');
  decorateExamples();
  body.scrollTo({ top: 0, behavior: 'instant' });   /* also cancels a smooth scroll still running */

  mode = 'task';
  cm.setValue(store.code[lesson.id] ?? lesson.starter);
  cm.clearHistory();
  ide.setFile(lessonFile());
  nextBtn.classList.toggle('ready', !!store.done[lesson.id]);
  updateMenu();
  appState?.report();
}

/* Every python example in the prose gets a Try it button. */
function decorateExamples() {
  body.querySelectorAll('pre.code[data-lang="python"]').forEach(pre => {
    if (pre.closest('.py-hint')) return;
    const code = pre.textContent;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'py-try';
    b.textContent = 'Try it';
    b.title = 'Put this example in the editor and run it — your own code is kept';
    b.addEventListener('click', () => tryExample(code));
    pre.appendChild(b);
  });
}

function tryExample(code) {
  if (ide.isBusy()) { ide.status.textContent = 'Wait for the running program to finish, or Stop it'; return; }
  mode = 'example';
  cm.setValue(code.replace(/\s+$/, '') + '\n');
  cm.clearHistory();
  ide.setFile('example.py');
  updateMenu();
  ide.run({ label: 'example.py' });
}

function backToTask() {
  if (!lesson) return;
  mode = 'task';
  cm.setValue(store.code[lesson.id] ?? lesson.starter);
  cm.clearHistory();
  ide.setFile(lessonFile());
  updateMenu();
}

cm.on('change', () => {
  if (mode !== 'task' || !lesson) return;
  store.code[lesson.id] = cm.getValue();
  save();
});

/* ---------------- hints, solution, reset ---------------- */
function showHint() {
  if (!lesson) return;
  const box = document.getElementById('lesson-hints');
  if (hintsShown < lesson.hints.length) {
    const div = document.createElement('div');
    div.className = 'py-hint';
    div.innerHTML = `<div class="py-hint-n">Hint ${hintsShown + 1}</div>${md.render(lesson.hints[hintsShown], {})}`;
    box.appendChild(div);
    hintsShown++;
    div.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  } else if (!box.querySelector('.py-hint-end')) {
    const div = document.createElement('div');
    div.className = 'py-hint py-hint-end';
    div.innerHTML = lesson.solution
      ? '<div class="py-hint-n">No more hints</div><div class="plain"><p>Still stuck? <b>Learn → Show the solution</b> puts a worked answer in the editor. Read it, run it, then try changing it.</p></div>'
      : '<div class="py-hint-n">No more hints</div>';
    box.appendChild(div);
    div.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  updateMenu();
}

function showSolution() {
  if (!lesson?.solution) { ide.status.textContent = 'This lesson has no worked solution'; return; }
  if (!confirm('Replace your code with a worked solution?\n\nYour own code for this lesson will be overwritten.')) return;
  if (mode === 'example') backToTask();
  cm.setValue(lesson.solution);
}

function resetExercise() {
  if (!lesson) return;
  if (!confirm('Start this exercise again?\n\nYour code for this lesson will be replaced by the starting code.')) return;
  delete store.code[lesson.id];
  save();
  backToTask();
  document.getElementById('lesson-result').replaceChildren();
}

function forgetProgress() {
  if (!confirm('Forget all your lesson progress and the code you wrote for each lesson?')) return;
  store.current = null;
  store.done = {};
  store.code = {};
  save();
  showContents();
}

/* ---------------- checking ---------------- */
function showResult(kind, title, html) {
  const box = document.getElementById('lesson-result');
  if (!box) return;
  box.className = `py-result ${kind}`;
  box.innerHTML = `<b>${esc(title)}</b>${html}`;
  box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

/* Feedback text may mark code with backticks, as lessons do. */
const feedback = text => esc(String(text)).replace(/`([^`]+)`/g, '<code>$1</code>');

const outputLines = text => {
  const lines = String(text).replace(/\r/g, '').split('\n').map(l => l.replace(/\s+$/, ''));
  while (lines.length && lines[lines.length - 1] === '') lines.pop();
  return lines;
};

function compareOutput(expected, got) {
  const want = outputLines(expected);
  const have = outputLines(got);
  for (let i = 0; i < Math.max(want.length, have.length); i++) {
    if (want[i] === have[i]) continue;
    const show = line => line === undefined ? '(nothing)' : esc(line) || '(a blank line)';
    let note;
    if (i >= have.length) note = `Your program stopped printing after ${have.length} line${have.length === 1 ? '' : 's'}; ${want.length} ${want.length === 1 ? 'was' : 'were'} expected.`;
    else if (i >= want.length) note = `Your program printed more lines than expected.`;
    else if (want[i].toLowerCase() === have[i].toLowerCase()) note = 'Nearly — the letters match but the capitals do not.';
    else if (want[i].replace(/\s+/g, '') === have[i].replace(/\s+/g, '')) note = 'Nearly — only the spaces are different.';
    else note = `Line ${i + 1} is not what was expected.`;
    return `<p>${note}</p><div class="py-diff"><span>expected</span><span>${show(want[i])}</span><span>yours</span><span>${show(have[i])}</span></div>`;
  }
  return '';
}

function check() {
  if (!lesson) return;
  if (mode === 'example') backToTask();
  if (ide.isBusy()) { ide.status.textContent = 'Wait for the running program to finish, or Stop it, then check'; return; }
  showResult('', 'Checking…', '');
  const started = ide.run({
    label: `${lessonFile()} (checking)`,
    inputs: lesson.inputs,
    check: { code: lesson.check || '' },
    done: result => judge(result)
  });
  if (!started) showResult('fail', 'Python is not ready yet', '<p>Give it a moment to start, then check again.</p>');
}

function judge(result) {
  if (!lesson) return;
  if (!result) { showResult('fail', 'The check did not finish', '<p>Run it again with <b>Check</b>.</p>'); return; }
  if (result.error) {
    showResult('fail', 'Your program stopped with an error',
      `<p><code>${esc(result.error)}</code></p><p>The red text in the shell says which line it happened on. Fix that and check again.</p>`);
    return;
  }
  if (lesson.output !== null) {
    const diff = compareOutput(lesson.output, result.output);
    if (diff) { showResult('fail', 'Not quite yet', diff); return; }
  }
  if (result.message) { showResult('fail', 'Not quite yet', `<p>${feedback(result.message)}</p>`); return; }
  const first = !store.done[lesson.id];
  store.done[lesson.id] = true;
  save();
  const last = order.findIndex(l => l.id === lesson.id) === order.length - 1;
  const praise = lesson.meta.success || (last ? 'That is the whole course. Well done!' : 'On to the next lesson when you are ready.');
  showResult('pass', first ? 'Correct!' : 'Still correct!', `<p>${feedback(praise)}</p>`);
  nextBtn.classList.add('ready');
  updateMenu();
}

/* ---------------- moving about ---------------- */
function step(delta) {
  if (!lesson) return;
  const i = order.findIndex(l => l.id === lesson.id) + delta;
  if (order[i]) openLesson(order[i].id);
}

async function continueCourse() {
  await coursePromise;
  if (store.current && lessonInfo(store.current)) openLesson(store.current);
  else if (order.length) openLesson(order[0].id);
  else showContents();
}

function command(cmd) {
  switch (cmd) {
    case 'learn-contents': showContents(); break;
    case 'learn-continue': continueCourse(); break;
    case 'learn-check': if (learning) check(); break;
    case 'learn-hint':
      if (lesson && !lesson.hints.length) showSolution();
      else showHint();
      break;
    case 'learn-solution': showSolution(); break;
    case 'learn-reset': resetExercise(); break;
    case 'learn-prev': step(-1); break;
    case 'learn-next': step(1); break;
    case 'learn-back': backToTask(); break;
    case 'learn-close': setLearning(false); break;
    case 'learn-forget': forgetProgress(); break;
  }
}

document.addEventListener('python-command', e => command(e.detail));
pane.addEventListener('click', e => {
  const lessonBtn = e.target.closest('[data-lesson]');
  if (lessonBtn) { openLesson(lessonBtn.dataset.lesson); return; }
  const b = e.target.closest('[data-cmd]');
  if (b && !b.disabled) command(b.dataset.cmd);
});

/* ---------------- start-up ---------------- */
appState = window.ClackOSAppState?.connect({
  save: () => (learning ? { lesson: lesson?.id || 'contents' } : { lesson: null }),
  restore: extra => {
    if (!extra?.lesson) return;
    if (extra.lesson === 'contents') showContents();
    else openLesson(extra.lesson);
  }
}) || null;

/* ?lesson=<id> opens one lesson, ?learn picks up where the learner left off. */
const params = new URLSearchParams(location.search);
if (params.get('lesson')) openLesson(params.get('lesson'));
else if (params.has('learn')) continueCourse();
updateMenu();
})();
