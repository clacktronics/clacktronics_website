---
title: Decisions inside decisions
success: Empty strings, zero and empty lists all count as False, and that comes in handy surprisingly often.
---
# Decisions inside decisions

An `if` block can hold any code, including another `if`. Each level is indented four more spaces:

```python
door_open = True
alarm_set = True
if door_open:
    if alarm_set:
        print("Intruder alert!")
    else:
        print("Someone left the door open.")
else:
    print("All secure.")
```

Often you can flatten nested `if`s with `and`, which is easier to read. Use whichever says what you mean most clearly.

## Truthiness

Python lets you put any value after `if`, not just True or False. Empty and zero things count as False: `0`, `0.0`, `""` (empty text), and empty lists. Everything else counts as True.

```python
name = ""
if name:
    print(f"Hello, {name}")
else:
    print("You didn't give a name")
```

That is the neat way to ask "did they actually type anything?".

## Your turn

Ask `Password? `, then:

- if nothing was typed, print `You didn't type anything.`
- if it was exactly `clack`, print `Welcome in.`
- otherwise print `Wrong password.`

```python starter
password = input("Password? ")

```

```text input
clack
```

```text output
Password? clack
Welcome in.
```

```python check
assert uses('If'), "Use `if` to decide."
for answer, want in [('clack', 'Welcome in.'), ('', "You didn't type anything."), ('Clack', 'Wrong password.'), ('hello', 'Wrong password.')]:
    got = last_line(run_with(answer))
    shown = answer or '(nothing)'
    assert got == want, f"Typing `{shown}` printed `{got}` but should print `{want}`."
```

```hint
`if not password:` is True when the answer is empty.
```

```hint
Check for the empty answer first, then `elif password == "clack":`, then `else:`.
```

```python solution
password = input("Password? ")
if not password:
    print("You didn't type anything.")
elif password == "clack":
    print("Welcome in.")
else:
    print("Wrong password.")
```
