/* The Python IDE's interpreter, run off the main thread.
 *
 * Pyodide lives in a dedicated worker so a runaway loop never freezes the
 * desktop: Stop terminates the worker and boots a fresh one, the way Thonny's
 * "Stop/Restart backend" does.
 *
 * This is a real file rather than a blob: URL built in the page for one reason,
 * input(). Python's input() is synchronous, and a worker has only two ways to
 * sit and wait for the main thread: Atomics.wait on a SharedArrayBuffer, which
 * needs the page to be cross-origin isolated (COOP/COEP headers the site does
 * not send, because they would break every third-party embed on the desktop),
 * or a synchronous XMLHttpRequest that a service worker holds open until the
 * answer arrives. A service worker only sees requests from clients inside its
 * scope, and a blob: worker is not reliably one in every browser, so the worker
 * sits at a URL inside content/applications/python/, where input-sw.js is
 * registered. That keeps the service worker away from every other page on the
 * site: it is scoped to this folder and answers one made-up URL.
 *
 * Messages in:   init {stdin: 'sab'|'sw'|null, sab}
 *                run {code, inputs, check, capture}   repl {code}
 * Messages out:  ready, out, err, input {id, prompt}, done {vars, check}, fatal */

const HELPERS = `
import builtins as __clack_b
import sys as __clack_sys

def __clack_input(prompt=''):
    import clack_io
    __clack_sys.stdout.flush()
    line = clack_io.read_line(str(prompt))
    if line is None:
        raise RuntimeError(
            'input() needs a browser that lets this page wait for the keyboard; '
            'this one does not, so it cannot be used here')
    return line
__clack_b.input = __clack_input

def __clack_vars():
    import json, types
    rows = []
    for k, v in list(globals().items()):
        if k.startswith('_'):
            continue
        t = 'module' if isinstance(v, types.ModuleType) else type(v).__name__
        try:
            r = repr(v)
        except Exception:
            r = '<unrepresentable>'
        if len(r) > 100:
            r = r[:97] + '...'
        rows.append([k, t, r])
    return json.dumps(rows)

def __clack_repl(code):
    import ast
    tree = ast.parse(code, mode='exec')
    if tree.body and isinstance(tree.body[-1], ast.Expr):
        last = ast.Expression(tree.body.pop().value)
        exec(compile(tree, '<shell>', 'exec'), globals())
        val = eval(compile(last, '<shell>', 'eval'), globals())
        if val is not None:
            print(repr(val))
    else:
        exec(compile(tree, '<shell>', 'exec'), globals())

# A lesson's check runs after the learner's program, in a copy of its
# globals, so it can look at their variables and call their functions
# without the names it brings (uses, OUTPUT, ...) appearing in the
# Variables pane afterwards. An AssertionError's message is the feedback.
def __clack_check(source, output, check):
    import ast
    tree = ast.parse(source)
    nodes = list(ast.walk(tree))
    def uses(*kinds):
        return any(type(n).__name__ in kinds for n in nodes)
    def calls(name):
        for n in nodes:
            if isinstance(n, ast.Call):
                f = n.func
                if isinstance(f, ast.Name) and f.id == name:
                    return True
                if isinstance(f, ast.Attribute) and f.attr == name:
                    return True
        return False
    def defines(name):
        return any(isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))
                   and n.name == name for n in nodes)
    def how_many(kind):
        return sum(type(n).__name__ == kind for n in nodes)
    # Run the whole program again, from fresh, answering its input() calls
    # with these values, and return what it printed (answers echoed the way
    # the shell shows them). A program that asks for more answers than it
    # was given stops with EOFError rather than waiting for ever.
    def run_with(*answers):
        import io, contextlib, builtins
        feed = [str(a) for a in answers]
        def fake_input(prompt=''):
            if not feed:
                raise EOFError('the check ran out of answers to type')
            value = feed.pop(0)
            print(str(prompt) + value)
            return value
        buf = io.StringIO()
        real_input = builtins.input
        builtins.input = fake_input
        try:
            with contextlib.redirect_stdout(buf):
                exec(compile(source, '<check>', 'exec'), {'__name__': '__main__'})
        finally:
            builtins.input = real_input
        return buf.getvalue()
    # Call one of the learner's functions and return what it printed.
    def capture(fn, *args, **kwargs):
        import io, contextlib
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            fn(*args, **kwargs)
        return buf.getvalue()
    def last_line(text):
        lines = [l for l in text.splitlines() if l.strip()]
        return lines[-1].strip() if lines else ''
    # The learner's names win over the helpers': a program with its own
    # capture or uses must still be checked against its own variable.
    ns = dict(uses=uses, calls=calls, defines=defines, how_many=how_many,
              run_with=run_with, capture=capture, last_line=last_line)
    ns.update(globals())
    ns.update(SOURCE=source, OUTPUT=output, LINES=output.splitlines())
    try:
        exec(compile(check, '<check>', 'exec'), ns)
    except AssertionError as e:
        return str(e) or 'Not quite yet.'
    except Exception as e:
        return f'Your program does not do what the task asks yet ({type(e).__name__}: {e}).'
    return ''

# Everything above survives a Run; anything a program defines does not. The
# set is taken after the last helper is defined, itself included, or the
# first reset would delete the reset function and every later Run would fail.
def __clack_reset():
    for k in list(globals().keys()):
        if k not in __clack_base:
            del globals()[k]
__clack_base = set(globals().keys()) | {'__clack_base'}
`;

const pyodideURL = new URL('../../../vendor/pyodide/pyodide.mjs', import.meta.url).href;
const indexURL = new URL('../../../vendor/pyodide/', import.meta.url).href;
const stdinURL = new URL('__clack_stdin__', import.meta.url).href;

let py = null;
let stdinMode = null;
let sab = null;
let inputQueue = [];
let capture = null;
let inputSeq = 0;

const decoder = new TextDecoder();
const post = message => postMessage(message);

/* stdout arrives as raw bytes rather than whole lines, so a prompt printed
 * with end='' or a progress bar drawn a character at a time shows up as it is
 * written instead of waiting for a newline that may never come. */
function writer(type) {
  const stream = new TextDecoder();
  return {
    write(bytes) {
      const text = stream.decode(bytes, { stream: true });
      if (text) {
        if (type === 'out' && capture !== null) capture += text;
        post({ type, text });
      }
      return bytes.length;
    },
    isatty: false
  };
}

/* One line of keyboard input, by whichever route this browser allows. A
 * lesson's check supplies its own lines first, echoed as if typed, so a
 * program that asks questions can be marked without anyone answering them. */
function readLine(prompt) {
  if (inputQueue.length) {
    const line = inputQueue.shift();
    post({ type: 'out', text: prompt + line + '\n', echo: true });
    if (capture !== null) capture += prompt + line + '\n';
    return line;
  }
  if (!stdinMode) return null;
  const id = `${Date.now().toString(36)}-${++inputSeq}`;
  post({ type: 'input', id, prompt });
  let line;
  if (stdinMode === 'sab') line = waitShared();
  else line = waitServiceWorker(id);
  if (capture !== null) capture += prompt + line + '\n';
  return line;
}

/* Layout of the shared buffer: Int32 [0] is a flag the page sets to 1 once it
 * has written an answer, [1] the answer's length in bytes, and the bytes
 * themselves follow from offset 8. */
function waitShared() {
  const flag = new Int32Array(sab, 0, 2);
  Atomics.wait(flag, 0, 0);
  const length = flag[1];
  const bytes = new Uint8Array(sab, 8, length).slice();
  Atomics.store(flag, 0, 0);
  return decoder.decode(bytes);
}

/* The service worker answers 204 after a while with nothing to say, so that no
 * browser gives up on a request a slow typist has kept open; the loop simply
 * asks again. */
function waitServiceWorker(id) {
  for (;;) {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', `${stdinURL}?id=${encodeURIComponent(id)}`, false);
    xhr.send();
    if (xhr.status === 200) return xhr.responseText;
    if (xhr.status !== 204) throw new Error('input() lost touch with the page');
  }
}

/* Is the service worker really answering this worker's requests? Registration
 * succeeding is not enough: a browser may decline to route a worker's fetches
 * through it, and a request that misses it lands on the web server, whose 404
 * page is no answer to a question. */
function probeServiceWorker() {
  try {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', `${stdinURL}?probe=1`, false);
    xhr.send();
    return xhr.status === 200 && xhr.responseText === 'clack-stdin';
  } catch {
    return false;
  }
}

async function boot(options) {
  if (options.stdin === 'sab' && options.sab) {
    stdinMode = 'sab';
    sab = options.sab;
  } else if (options.stdin === 'sw' && probeServiceWorker()) {
    stdinMode = 'sw';
  }
  const { loadPyodide } = await import(pyodideURL);
  py = await loadPyodide({ indexURL });
  py.setStdout(writer('out'));
  py.setStderr(writer('err'));
  py.registerJsModule('clack_io', { read_line: prompt => readLine(prompt) ?? undefined });
  py.runPython(HELPERS);
  post({
    type: 'ready',
    version: py.runPython('__clack_sys.version.split()[0]'),
    pyodide: py.version,
    input: stdinMode
  });
}

/* Through the helpers' own alias for sys: an `import sys` run here would land
 * in the program's globals and show up in the Variables pane. */
function flush() {
  try { py.runPython('__clack_sys.stdout.flush(); __clack_sys.stderr.flush()'); } catch {}
}

/* A traceback from runPython carries Pyodide's own frames above the learner's
 * code. Everything before the first line about <exec> is the interpreter's
 * plumbing and only gets in the way of reading the error. */
function tidyTraceback(text) {
  const lines = String(text).split('\n');
  const first = lines.findIndex(l => /File "<exec>"/.test(l));
  if (first <= 0) return text;
  return ['Traceback (most recent call last):', ...lines.slice(first)].join('\n');
}

self.onmessage = async event => {
  const m = event.data;
  if (m.type === 'init') {
    boot(m).catch(error => post({ type: 'fatal', text: String(error) }));
    return;
  }
  let check = null;
  try {
    if (m.type === 'run') {
      py.runPython('__clack_reset()');
      inputQueue = Array.isArray(m.inputs) ? [...m.inputs] : [];
      capture = m.capture ? '' : null;
      let failed = '';
      try {
        await py.runPythonAsync(m.code);
      } catch (error) {
        flush();
        const text = tidyTraceback(error.message || error);
        post({ type: 'err', text });
        failed = text.trim().split('\n').pop();
      }
      flush();
      if (m.check) {
        check = { output: capture || '', error: failed, message: '' };
        if (!failed && m.check.code) {
          check.message = py.globals.get('__clack_check')(m.code, capture || '', m.check.code);
        }
      }
    } else if (m.type === 'repl') {
      inputQueue = [];
      capture = null;
      py.globals.get('__clack_repl')(m.code);
      flush();
    }
  } catch (error) {
    flush();
    const text = tidyTraceback(error.message || error);
    post({ type: 'err', text });
    if (m.type === 'run' && m.check) check = { output: capture || '', error: text.trim().split('\n').pop(), message: '' };
  }
  capture = null;
  inputQueue = [];
  post({ type: 'done', vars: py.runPython('__clack_vars()'), check });
};
