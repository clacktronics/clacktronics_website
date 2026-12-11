#!/usr/bin/env python3
"""Build Clackword's weekly puzzles from the clue pool.

Clackword (content/applications/crossword.html) shows one 12x12 crossword a
week, and every week's grid is laid out here, ahead of time, rather than in the
browser. That keeps the page small and dumb, means a puzzle never changes under
someone halfway through it, and lets a person read the whole run in one file.

The clue pool is content/applications/crossword/clues.json, written by hand:
one entry per answer, with a topic and one or more clues. An answer may have
spaces in it ("OP AMP"); the grid holds only the letters and the app shows the
word lengths, (2,3), as a crossword does. When an answer has several clues they
are used in turn, so a word that comes round again reads differently.

Each puzzle draws its words from the ones used least, and least recently,
interleaving the topics so no week is all Python. Nothing used in the last
COOLDOWN weeks can appear. Thirty or so layouts are tried for each week and
the one with the most words and crossings kept; every word crosses at least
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
from collections import Counter, defaultdict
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
CANDIDATES = 200      # how far down the least-used list each week looks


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


def build_week(pool, usage, last_used, week, rng):
    """Choose and lay out one week's puzzle."""
    by_topic = defaultdict(list)
    for entry in pool:
        a = entry['answer']
        if week - last_used.get(a, -999) <= COOLDOWN:
            continue
        by_topic[entry['topic']].append(a)
    mean = sum(usage[e['answer']] for e in pool) / len(pool)
    best = None
    # A week that comes up short keeps trying, up to five times as long,
    # rather than settle for a thin grid.
    for attempt in range(ATTEMPTS * 5):
        if attempt >= ATTEMPTS and len(best[1].words) >= MIN_WORDS:
            break
        # least used first, oldest first, with a little noise so attempts differ
        queues = {t: sorted(words, key=lambda a: (usage[a], last_used.get(a, -999), rng.random()))
                  for t, words in by_topic.items()}
        topics = list(queues)
        rng.shuffle(topics)
        order = []
        while len(order) < CANDIDATES and any(queues.values()):
            for t in topics:
                if queues[t]:
                    order.append(queues[t].pop(0))
        grid, crossings = lay_out(order, rng)
        topics_used = len({topic_of[w[0]] for w in grid.words})
        # Short words fit anywhere, so left to itself the search would lean on
        # the same few; charging for each use above the average keeps the
        # whole pool turning over.
        overuse = sum(max(0, usage[w[0]] - mean) for w in grid.words)
        score = len(grid.words) * 20 + crossings * 4 + topics_used * 6 - overuse * 4
        # a full grid beats a thin one however well the thin one scores
        key = (len(grid.words) >= MIN_WORDS, score)
        if best is None or key > best[0]:
            best = (key, grid)
    grid = best[1]
    if len(grid.words) < MIN_WORDS:
        sys.exit(f'week {week + 1}: only {len(grid.words)} words fitted; the pool needs more answers')
    return grid.words


def main():
    pool = json.loads(CLUES.read_text(encoding='utf-8'))
    global topic_of
    topic_of = {e['answer']: e['topic'] for e in pool}
    clue_count = {e['answer']: len(e['clues']) for e in pool}
    seen = set()
    for e in pool:
        key = letters(e['answer'])
        if not 3 <= len(key) <= SIZE or not re.fullmatch('[A-Z ]+', e['answer']) or key in seen:
            sys.exit(f'bad or repeated answer in clues.json: {e["answer"]!r}')
        seen.add(key)

    keep = []
    if '--all' not in sys.argv and OUTPUT.exists():
        today = dt.date.today()
        old = json.loads(OUTPUT.read_text(encoding='utf-8'))
        for puzzle in old.get('puzzles', []):
            if dt.date.fromisoformat(puzzle['date']) > today:
                break
            if not all(w[0] in topic_of for w in puzzle['words']):
                break
            keep.append(puzzle)

    usage, last_used, clue_turn = Counter(), {}, Counter()
    for i, puzzle in enumerate(keep):
        for answer, *_ in puzzle['words']:
            usage[answer] += 1
            last_used[answer] = i
            clue_turn[answer] += 1

    puzzles = list(keep)
    for week in range(len(keep), WEEKS):
        rng = random.Random(f'clackword-{week}')
        words = build_week(pool, usage, last_used, week, rng)
        entry = []
        for answer, r, c, d in sorted(words, key=lambda w: (w[1], w[2], w[3])):
            entry.append([answer, r, c, d, clue_turn[answer] % clue_count[answer]])
            usage[answer] += 1
            last_used[answer] = week
            clue_turn[answer] += 1
        date = START + dt.timedelta(weeks=week)
        puzzles.append({'number': week + 1, 'date': date.isoformat(), 'words': entry})

    lines = ',\n'.join('    ' + json.dumps(p, ensure_ascii=False, separators=(',', ':')) for p in puzzles)
    OUTPUT.write_text(
        '{\n  "size": %d,\n  "start": "%s",\n  "puzzles": [\n%s\n  ]\n}\n' % (SIZE, START.isoformat(), lines),
        encoding='utf-8')
    counts = [len(p['words']) for p in puzzles]
    print(f'{len(puzzles)} puzzles ({len(keep)} kept), {min(counts)}-{max(counts)} words each, '
          f'{sum(counts) / len(counts):.1f} on average; '
          f'{len(usage)} of {len(pool)} answers used, each {min(usage.values())}-{max(usage.values())} times')


if __name__ == '__main__':
    main()
