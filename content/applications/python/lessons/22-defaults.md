---
title: Default values
success: Small, well-named functions with sensible defaults are the start of a toolkit you can bring to every project.
---
# Default values

A parameter can have a **default**, a value it takes when the caller leaves it out. That makes simple calls simple, and the extra options are still there when you need them:

```python
def blink(times, speed="normal"):
    print(f"Blinking {times} times at {speed} speed")

blink(3)               # speed is "normal"
blink(3, "fast")
blink(times=2, speed="slow")   # naming the arguments makes calls clearer
```

Parameters with defaults must come after the ones without.

## Docstrings

A string on the first line of a function says what it does. Python keeps it, and `help()` shows it:

```python
def volts_to_mv(volts):
    """Convert volts to millivolts."""
    return volts * 1000

help(volts_to_mv)
```

## Your turn

Write two small functions. Both **return** their answers.

`greet(name, greeting="Hello")` returns, for example, `"Hello, Ada!"`. With a second argument it uses that greeting instead: `greet("Ben", "Hi")` gives `"Hi, Ben!"`.

`clamp(value, low=0, high=100)` keeps a number inside a range:

- `clamp(150)` gives `100`, because it is too high
- `clamp(-5)` gives `0`, because it is too low
- `clamp(50)` gives `50`, because it is fine as it is
- `clamp(5, 10, 20)` gives `10`, with a different range

```python starter
def greet(name, greeting="Hello"):
    pass   # replace this line

def clamp(value, low=0, high=100):
    pass   # replace this line

print(greet("Ada"))
print(clamp(150))
```

```text output
Hello, Ada!
100
```

```python check
assert greet("Ada") == "Hello, Ada!", f"`greet(\"Ada\")` gave {greet('Ada')!r}."
assert greet("Ben", "Hi") == "Hi, Ben!", f"`greet(\"Ben\", \"Hi\")` gave {greet('Ben', 'Hi')!r}."
for args, want in [((150,), 100), ((-5,), 0), ((50,), 50), ((5, 10, 20), 10), ((25, 10, 20), 20), ((15, 10, 20), 15)]:
    got = clamp(*args)
    call = 'clamp(' + ', '.join(map(str, args)) + ')'
    assert got == want, f"`{call}` gave {got!r}, but it should be {want}."
```

```hint
`greet` is one line: `return f"{greeting}, {name}!"`.
```

```hint
In `clamp`: `if value < low: return low`, then `if value > high: return high`, and otherwise `return value`.
```

```python solution
def greet(name, greeting="Hello"):
    return f"{greeting}, {name}!"

def clamp(value, low=0, high=100):
    if value < low:
        return low
    if value > high:
        return high
    return value

print(greet("Ada"))
print(clamp(150))
```
