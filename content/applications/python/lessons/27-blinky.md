---
title: Project: blink an LED
success: Swap the print for a pin and this is real microcontroller code. MicroPython runs almost exactly this on a Raspberry Pi Pico.
---
# Project: blink an LED

"Blink" is the hello world of electronics: an LED turning on and off. There is no LED here, so the shell will have to stand in for one. The program has the same shape as real microcontroller code, though.

`time.sleep(seconds)` pauses the program. `import time` brings in Python's time functions first:

```python
import time

for i in range(3):
    print("● on")
    time.sleep(0.3)
    print("○ off")
    time.sleep(0.3)
```

## Patterns as data

Rather than hard-coding the timing, describe a pattern as a string of `1`s and `0`s and let a function play it. Morse code, status codes and the "SOS" on a dying gadget all work this way.

## On real hardware

In MicroPython on a board such as the Raspberry Pi Pico, the only change is talking to a pin instead of printing:

```text
from machine import Pin
led = Pin(25, Pin.OUT)
led.value(1)   # on
led.value(0)   # off
```

## Your turn

Write `show(pattern)`, which goes through the pattern one character at a time:

- for `1`, print `● on`
- for `0`, print `○ off`
- after each one, sleep for `0.1` seconds

Then play the pattern `"1100101"`.

```python starter
import time

def show(pattern):
    pass   # your code here

show("1100101")
```

```text output
● on
● on
○ off
○ off
● on
○ off
● on
```

```python check
assert defines('show'), "Keep the function called `show`."
assert calls('sleep'), "Pause between steps with `time.sleep(0.1)`."
assert uses('For'), "Go through the pattern with a `for` loop."
got = capture(show, "01")
assert got == "○ off\n● on\n", f"`show(\"01\")` printed {got!r}."
```

```hint
A `for` loop over a string gives you one character at a time: `for bit in pattern:`.
```

```hint
Inside: `if bit == "1": print("● on")`, `else: print("○ off")`, then `time.sleep(0.1)`.
```

```python solution
import time

def show(pattern):
    for bit in pattern:
        if bit == "1":
            print("● on")
        else:
            print("○ off")
        time.sleep(0.1)

show("1100101")
```
