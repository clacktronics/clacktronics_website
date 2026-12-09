---
title: Reading and writing files
success: Programs that save their results can pick up where they left off.
---
# Reading and writing files

So far everything has disappeared when a program ended. Files keep it. `open` takes a file name and a **mode**: `"w"` to write (it replaces whatever was there), `"a"` to add to the end, and `"r"` (the default) to read.

```python
with open("notes.txt", "w") as f:
    f.write("first line\n")
    f.write("second line\n")

with open("notes.txt") as f:
    print(f.read())
```

`with` closes the file for you when the block ends, even if there is an error. Always use it. `"\n"` is a new-line character, because `write` does not add one the way `print` does.

## Line by line

Looping over an open file gives you one line at a time, each with its `"\n"` still on the end. `.strip()` removes it:

```python
with open("notes.txt") as f:
    for line in f:
        print(">", line.strip())
```

## Where do the files go?

Python here runs inside your browser, so it has its own small, pretend disk. Files you write there last until Python is restarted (**Run → Stop / Restart**). To keep your *program*, use **File → Save**.

## Your turn

1. Write the three parts `resistor`, `LED` and `switch` to a file called `parts.txt`, one per line.
2. Read the file back and print each line with a number in front, as shown below. `enumerate` counts for you: `for n, line in enumerate(f, 1):`.

```python starter
parts = ["resistor", "LED", "switch"]

```

```text output
1: resistor
2: LED
3: switch
```

```python check
import os
assert os.path.exists('parts.txt'), "Write a file called `parts.txt`."
with open('parts.txt') as f:
    lines = f.read().split()
assert lines == ['resistor', 'LED', 'switch'], f"`parts.txt` should hold the three parts, one per line, but it holds {lines}."
assert uses('With'), "Open the files with `with open(...) as f:`."
```

```hint
Writing: `with open("parts.txt", "w") as f:`, then loop over `parts` and `f.write(part + "\n")`.
```

```hint
Reading: `with open("parts.txt") as f:`, then `for n, line in enumerate(f, 1):` and `print(f"{n}: {line.strip()}")`.
```

```python solution
parts = ["resistor", "LED", "switch"]
with open("parts.txt", "w") as f:
    for part in parts:
        f.write(part + "\n")

with open("parts.txt") as f:
    for n, line in enumerate(f, 1):
        print(f"{n}: {line.strip()}")
```
