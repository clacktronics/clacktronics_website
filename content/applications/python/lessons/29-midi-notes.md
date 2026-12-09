---
title: MIDI note maths
success: Every synth and sequencer on the desktop does exactly these two sums.
---
# MIDI note maths

MIDI gives every note a number from 0 to 127. Middle C is **60**, and the A above it, the 440 Hz tuning note, is **69**. Each step up is one semitone, and 12 semitones make an octave.

## Note number to frequency

Going up an octave doubles the frequency, so each semitone multiplies it by the twelfth root of 2:

```python
def frequency(note):
    return 440 * 2 ** ((note - 69) / 12)

print(frequency(69))   # 440.0
print(frequency(81))   # 880.0: an octave up
print(round(frequency(60), 2))
```

## Note number to name

The note names repeat every 12, which is a job for `%` and `//` from the maths lesson:

```python
NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
note = 64
print(NAMES[note % 12])    # E: where it is within the octave
print(note // 12 - 1)      # 4: which octave
```

In MIDI's numbering, octave numbers start at −1, so note 0 is `C-1`.

## Your turn

Write two functions that **return** their answers:

- `frequency(note)` returns the frequency in Hz. Do not round it.
- `note_name(note)` returns the name and octave together, such as `"C4"` for 60, `"A#4"` for 70 or `"C-1"` for 0.

```python starter
NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]

def frequency(note):
    pass

def note_name(note):
    pass

for n in [60, 64, 67, 69, 72]:
    print(note_name(n), round(frequency(n), 1))
```

```text output
C4 261.6
E4 329.6
G4 392.0
A4 440.0
C5 523.3
```

```python check
assert abs(frequency(69) - 440) < 1e-9, "`frequency(69)` should be exactly 440."
assert abs(frequency(57) - 220) < 1e-9, "`frequency(57)` should be 220, an octave below."
assert abs(frequency(60) - 261.6256) < 0.001, "`frequency(60)` should be about 261.63."
for n, want in [(60, "C4"), (69, "A4"), (70, "A#4"), (0, "C-1"), (127, "G9"), (59, "B3")]:
    got = note_name(n)
    assert got == want, f"`note_name({n})` gave {got!r}, but it should be {want!r}."
```

```hint
`frequency` is the one-line formula from above.
```

```hint
`note_name` puts the two parts together: `return NAMES[note % 12] + str(note // 12 - 1)`.
```

```python solution
NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]

def frequency(note):
    return 440 * 2 ** ((note - 69) / 12)

def note_name(note):
    return NAMES[note % 12] + str(note // 12 - 1)

for n in [60, 64, 67, 69, 72]:
    print(note_name(n), round(frequency(n), 1))
```
