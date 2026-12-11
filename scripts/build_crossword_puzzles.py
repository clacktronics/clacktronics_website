#!/usr/bin/env python3
"""Build Clackword's weekly puzzles from the clue pool.

Clackword (content/applications/crossword.html) shows one 12x12 crossword a
week, and every week's grid is laid out here, ahead of time, rather than in the
browser. That keeps the page small and dumb, means a puzzle never changes under
someone halfway through it, and lets a person read the whole run in one file.

The clue pool is content/applications/crossword/clues.json, written by hand:
one entry per answer, with a topic and one or more clues. An answer may have
spaces in it ("OP AMP"); the grid holds only the letters and the app shows the
word lengths, (2,3), as a crossword does.

No clue is ever printed twice. An answer can come round again, but only with
one of its clues that has not been used, so the pool has to hold a clue for
every word of every week: about 9,000 for the ten years, out of a pool of
some 9,300. Clue texts must be unique across the whole pool. When it runs short the
build stops and says which week it reached. New clues go on the END of an
answer's list, because a puzzle names its clue by position.

Each puzzle draws first on the answers with the most clues left, interleaving
the topics so no week is all Python. No answer used in the last COOLDOWN weeks
can appear. ATTEMPTS layouts are tried for each week, and up to five times as
many, drawn more widely, if none reaches MIN_WORDS; the one with the most words
and crossings is kept; every word crosses at least
one other, and no letters touch except where words cross.

Puzzles whose week has already started are kept as they are in the existing
file (as long as every answer is still in the pool), so editing the pool and
re-running never rewrites a puzzle somebody may have played: only the weeks
still to come are laid out again. Pass --all to rebuild every week.

The output, content/applications/crossword/puzzles.json, lists each word as
[answer, row, column, "a" or "d", clue index]. The clue text itself stays in
clues.json, so a reworded clue needs no rebuild; adding, removing or renaming
an answer does. Re-run after editing the pool:

    python3 scripts/build_crossword_puzzles.py
"""

from __future__ import annotations

import datetime as dt
import json
import random
import re
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FOLDER = ROOT / 'content' / 'applications' / 'crossword'
CLUES = FOLDER / 'clues.json'
OUTPUT = FOLDER / 'puzzles.json'

SIZE = 12
# Week one starts on a Monday; 520 weeks is ten years of puzzles.
START = dt.date(2026, 12, 7)
WEEKS = 520
COOLDOWN = 8          # weeks before an answer may come round again
MIN_WORDS = 14        # a layout with fewer is thrown away
MAX_WORDS = 22
ATTEMPTS = 60
CANDIDATES = 200      # how far down the priority list each week looks


def letters(answer: str) -> str:
    return re.sub('[^A-Z]', '', answer)


class Grid:
    """A partly filled grid that knows which direction owns each cell."""

    def __init__(self):
        self.cell = [[''] * SIZE for _ in range(SIZE)]
        self.dirs = [[''] * SIZE for _ in range(SIZE)]
        self.where = defaultdict(list)   # letter -> [(row, col)]
        self.words = []

    def filled(self, r, c):
        return 0 <= r < SIZE and 0 <= c < SIZE and self.cell[r][c] != ''

    def crossings(self, word, r, c, d):
        """Count the crossings if word fits at (r, c) going d, else -1."""
        dr, dc = (0, 1) if d == 'a' else (1, 0)
        end_r, end_c = r + dr * (len(word) - 1), c + dc * (len(word) - 1)
        if not (0 <= r and 0 <= c and end_r < SIZE and end_c < SIZE):
            return -1
        # nothing may run straight on from either end
        if self.filled(r - dr, c - dc) or self.filled(end_r + dr, end_c + dc):
            return -1
        crossed = 0
        for i, ch in enumerate(word):
            rr, cc = r + dr * i, c + dc * i
            here = self.cell[rr][cc]
            if here:
                # a shared cell must hold the same letter and belong to a word
                # running the other way, or one word would sit inside another
                if here != ch or d in self.dirs[rr][cc]:
                    return -1
                crossed += 1
            elif self.filled(rr + dc, cc + dr) or self.filled(rr - dc, cc - dr):
                # a new letter beside an old one would spell a stray word
                return -1
        return crossed if crossed < len(word) else -1

    def place(self, answer, word, r, c, d):
        dr, dc = (0, 1) if d == 'a' else (1, 0)
        for i, ch in enumerate(word):
            rr, cc = r + dr * i, c + dc * i
            if not self.cell[rr][cc]:
                self.where[ch].append((rr, cc))
            self.cell[rr][cc] = ch
            self.dirs[rr][cc] += d
        self.words.append((answer, r, c, d))

    def placements(self, word):
        """Every legal placement that crosses at least one existing letter."""
        seen = set()
        for i, ch in enumerate(word):
            for rr, cc in self.where.get(ch, ()):
                for d in 'ad':
                    if d in self.dirs[rr][cc]:
                        continue
                    r, c = (rr, cc - i) if d == 'a' else (rr - i, cc)
                    if (r, c, d) in seen:
                        continue
                    seen.add((r, c, d))
                    n = self.crossings(word, r, c, d)
                    if n > 0:
                        yield n, r, c, d


def lay_out(order, rng):
    """Greedily build one grid from answers in priority order."""
    grid = Grid()
    first = next((a for a in order if 6 <= len(letters(a)) <= 10), order[0])
    word = letters(first)
    d = rng.choice('ad')
    lead = rng.randint(3, SIZE - 4)
    offset = rng.randint(0, SIZE - len(word))
    r, c = (lead, offset) if d == 'a' else (offset, lead)
    grid.place(first, word, r, c, d)
    crossings = 0
    for _ in range(2):          # a second pass picks up words that fit later
        for answer in order:
            if len(grid.words) >= MAX_WORDS:
                break
            if any(w[0] == answer for w in grid.words):
                continue
            word = letters(answer)
            options = list(grid.placements(word))
            if not options:
                continue
            best = max(n for n, *_ in options)
            n, r, c, d = rng.choice([o for o in options if o[0] == best])
            grid.place(answer, word, r, c, d)
            crossings += n
    return grid, crossings


def build_week(pool, remaining, last_used, week, rng):
    """Choose and lay out one week's puzzle."""
    by_topic = defaultdict(list)
    for entry in pool:
        a = entry['answer']
        if not remaining[a] or week - last_used.get(a, -999) <= COOLDOWN:
            continue
        by_topic[entry['topic']].append(a)
    best = None
    # A week that comes up short keeps trying, up to five times as long,
    # rather than settle for a thin grid.
    for attempt in range(ATTEMPTS * 5):
        if attempt >= ATTEMPTS and len(best[1].words) >= MIN_WORDS:
            break
        # Answers with the most clues left go first, so the pool runs down
        # evenly and the last years are not left with only awkward long words;
        # among equals the one rested longest wins, with a little noise so
        # attempts differ.
        # Late on, when most answers are down to their last clue, that order
        # hands every attempt much the same awkward candidates; once the
        # ordinary attempts have failed, the retries draw from the whole
        # eligible pool, shuffled and three times as wide.
        retry = attempt >= ATTEMPTS
        if retry:
            queues = {t: rng.sample(words, len(words)) for t, words in by_topic.items()}
        else:
            queues = {t: sorted(words, key=lambda a: (-len(remaining[a]), last_used.get(a, -999), rng.random()))
                      for t, words in by_topic.items()}
        topics = list(queues)
        rng.shuffle(topics)
        order = []
        while len(order) < CANDIDATES * (3 if retry else 1) and any(queues.values()):
            for t in topics:
                if queues[t]:
                    order.append(queues[t].pop(0))
        grid, crossings = lay_out(order, rng)
        topics_used = len({topic_of[w[0]] for w in grid.words})
        # Spending an answer's last clues is charged for, gently, so the
        # search prefers words that still have plenty to give.
        scarcity = sum(1 / len(remaining[w[0]]) for w in grid.words)
        score = len(grid.words) * 20 + crossings * 4 + topics_used * 6 - scarcity * 6
        # a full grid beats a thin one however well the thin one scores
        key = (len(grid.words) >= MIN_WORDS, score)
        if best is None or key > best[0]:
            best = (key, grid)
    grid = best[1]
    if len(grid.words) < MIN_WORDS:
        left = sum(len(v) for v in remaining.values())
        sys.exit(f'week {week + 1}: only {len(grid.words)} words fitted, with {left} clues left unused; '
                 'the pool needs more clues')
    return grid.words


def main():
    pool = json.loads(CLUES.read_text(encoding='utf-8'))
    global topic_of
    topic_of = {e['answer']: e['topic'] for e in pool}
    clue_text = {e['answer']: e['clues'] for e in pool}
    seen, seen_clues = set(), set()
    for e in pool:
        key = letters(e['answer'])
        if not 3 <= len(key) <= SIZE or not re.fullmatch('[A-Z ]+', e['answer']) or key in seen:
            sys.exit(f'bad or repeated answer in clues.json: {e["answer"]!r}')
        seen.add(key)
        for clue in e['clues']:
            if clue.lower() in seen_clues:
                sys.exit(f'the same clue appears twice in clues.json: {clue!r}')
            seen_clues.add(clue.lower())

    keep = []
    if '--all' not in sys.argv and OUTPUT.exists():
        today = dt.date.today()
        old = json.loads(OUTPUT.read_text(encoding='utf-8'))
        for puzzle in old.get('puzzles', []):
            if dt.date.fromisoformat(puzzle['date']) > today:
                break
            if not all(w[0] in topic_of and w[4] < len(clue_text[w[0]]) for w in puzzle['words']):
                break
            keep.append(puzzle)

    # Every clue is printed once in the whole run and never again: an answer
    # can come back, but each time with a clue nobody has seen.
    remaining = {a: list(range(len(c))) for a, c in clue_text.items()}
    last_used = {}
    for i, puzzle in enumerate(keep):
        for answer, *_, clue in puzzle['words']:
            if clue in remaining[answer]:
                remaining[answer].remove(clue)
            last_used[answer] = i

    puzzles = list(keep)
    for week in range(len(keep), WEEKS):
        rng = random.Random(f'clackword-{week}')
        words = build_week(pool, remaining, last_used, week, rng)
        entry = []
        for answer, r, c, d in sorted(words, key=lambda w: (w[1], w[2], w[3])):
            entry.append([answer, r, c, d, remaining[answer].pop(0)])
            last_used[answer] = week
        date = START + dt.timedelta(weeks=week)
        puzzles.append({'number': week + 1, 'date': date.isoformat(), 'words': entry})

    used = [(w[0], w[4]) for p in puzzles for w in p['words']]
    if len(used) != len(set(used)):
        sys.exit('a clue was used twice; nothing written')

    lines = ',\n'.join('    ' + json.dumps(p, ensure_ascii=False, separators=(',', ':')) for p in puzzles)
    OUTPUT.write_text(
        '{\n  "size": %d,\n  "start": "%s",\n  "puzzles": [\n%s\n  ]\n}\n' % (SIZE, START.isoformat(), lines),
        encoding='utf-8')
    counts = [len(p['words']) for p in puzzles]
    print(f'{len(puzzles)} puzzles ({len(keep)} kept), {min(counts)}-{max(counts)} words each, '
          f'{sum(counts) / len(counts):.1f} on average; {len(used)} clues used once each, '
          f'{len(seen_clues) - len(used)} spare')


if __name__ == '__main__':
    main()
