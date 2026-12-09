---
title: When things go wrong
success: Your program no longer falls over when someone types the wrong thing. That is the difference between a script and a tool.
---
# When things go wrong

Some errors are not bugs in your program. They happen because the world is messy: someone types `ten` where you asked for a number, or a file is not there. `try` and `except` let you catch them and carry on:

```python
text = "ten"
try:
    n = int(text)
    print("Got", n)
except ValueError:
    print(f"'{text}' is not a whole number")
print("Still running!")
```

Python tries the `try` block. If one of its lines raises the named error, it jumps to the `except` block instead of stopping the program.

## Name the error you expect

The last line of a traceback tells you the error's name, such as `ValueError`, `ZeroDivisionError` or `KeyError`. Catch just that one. A bare `except:` with no name also hides your real bugs, which makes them much harder to find.

```python
def safe_divide(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return None

print(safe_divide(10, 2))
print(safe_divide(10, 0))
```

## Asking until it is right

`try` inside a `while True` loop, with a `break` once it works, is the standard way to keep asking until the answer is usable.

## Your turn

Keep asking `Number? ` until a whole number is typed. Then print `Double that is 24` (for 12), using whatever number was typed.

The check types `ten`, then nothing, then `12`.

```python starter
# Keep asking until int() works

```

```text input
ten

12
```

```text output
Number? ten
Number? 
Number? 12
Double that is 24
```

```python check
assert uses('Try'), "Catch the error with `try` and `except`."
assert 'ValueError' in SOURCE, "Name the error you are catching: `except ValueError:`."
got = last_line(run_with('5'))
assert got == 'Double that is 10', f"Typing 5 straight away printed `{got}`."
got = last_line(run_with('x', 'y', '-3'))
assert got == 'Double that is -6', f"Typing x, y, then -3 printed `{got}`."
```

```hint
The shape is `while True:`, then inside it `try:`, then `n = int(input("Number? "))` and `break`.
```

```hint
`except ValueError:` lines up with `try:`. Inside it, just `pass` or print a message, and the loop asks again. Print the double after the loop.
```

```python solution
while True:
    try:
        n = int(input("Number? "))
        break
    except ValueError:
        pass
print(f"Double that is {n * 2}")
```
