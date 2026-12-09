---
title: Building MIDI messages
success: That is the end of the course. The bytes your functions build are exactly what goes down a MIDI cable, so you are ready to make things.
---
# Building MIDI messages

A MIDI message is just a few **bytes**. A byte is a number from 0 to 255. "Note on" is three of them:

1. the **status byte**: `0x90` means note on, and the low four bits give the channel. Channels are 1 to 16 to musicians, but 0 to 15 on the wire
2. the **note number**, 0 to 127
3. the **velocity**, 0 to 127, which is how hard the key was hit

"Note off" is the same with `0x80` as the status, and usually a velocity of 0.

## bytes and bytearray

Python's `bytes` type is an unchangeable list of byte values. `bytearray` is the changeable version. Both print in a mixture of hex and characters, and `.hex()` makes them easy to read:

```python
msg = bytes([0x90, 60, 100])
print(msg)            # b'\x90<d'
print(msg.hex(" "))   # 90 3c 64
print(list(msg))      # [144, 60, 100]
print(msg[1])         # 60
```

## Putting the channel in

The channel goes in the low four bits of the status byte. That is the `|` from the bits lesson:

```python
channel = 10                 # drums, by tradition
status = 0x90 | (channel - 1)
print(hex(status))           # 0x99
```

## Your turn

Write two functions that **return** `bytes`:

- `note_on(channel, note, velocity)`, where channel runs from 1 to 16
- `note_off(channel, note)`, with a velocity of 0

```python starter
def note_on(channel, note, velocity):
    pass

def note_off(channel, note):
    pass

print(note_on(1, 60, 100).hex(" "))
print(note_off(1, 60).hex(" "))
```

```text output
90 3c 64
80 3c 00
```

```python check
assert isinstance(note_on(1, 60, 100), bytes), "`note_on` should return `bytes`. Make them with `bytes([...])`."
assert note_on(1, 60, 100) == bytes([0x90, 60, 100]), f"`note_on(1, 60, 100)` gave {note_on(1, 60, 100).hex(' ')}."
assert note_on(10, 36, 127) == bytes([0x99, 36, 127]), f"`note_on(10, 36, 127)` gave {note_on(10, 36, 127).hex(' ')}. The channel goes in the low four bits."
assert note_on(16, 0, 1) == bytes([0x9F, 0, 1]), "Channel 16 should give a status byte of 0x9f."
assert note_off(1, 60) == bytes([0x80, 60, 0]), f"`note_off(1, 60)` gave {note_off(1, 60)!r}."
assert note_off(3, 64) == bytes([0x82, 64, 0]), "`note_off(3, 64)` should start with 0x82."
```

```hint
The status byte is `0x90 | (channel - 1)`.
```

```hint
`return bytes([0x90 | (channel - 1), note, velocity])`
```

```python solution
def note_on(channel, note, velocity):
    return bytes([0x90 | (channel - 1), note, velocity])

def note_off(channel, note):
    return bytes([0x80 | (channel - 1), note, 0])

print(note_on(1, 60, 100).hex(" "))
print(note_off(1, 60).hex(" "))
```
