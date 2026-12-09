---
title: Loops inside loops
success: A loop inside a loop gives you rows and columns, which covers grids, tables, images and LED matrices.
---
# Loops inside loops

Put one loop inside another and the inner loop runs all the way through for **every** go of the outer one:

```python
for row in range(3):
    for col in range(4):
        print(f"({row},{col})", end=" ")
    print()   # finish the line
```

## end=

`print` normally finishes with a new line. `end=""` (or `end=" "`) stops it doing that, so the next `print` carries on along the same line. An empty `print()` then moves down to the next line.

## Lining things up

In an f-string, `{value:4}` pads the value out to 4 characters wide, so columns of numbers line up:

```python
for n in [1, 22, 333]:
    print(f"[{n:4}]")
```

## Your turn

Print a 5 × 5 times table. Each number is padded to 4 characters wide, and there is one row per line:

```text
   1   2   3   4   5
   2   4   6   8  10
   3   6   9  12  15
   4   8  12  16  20
   5  10  15  20  25
```

Use one loop for the rows and another inside it for the columns.

```python starter
# A 5 x 5 times table

```

```text output
   1   2   3   4   5
   2   4   6   8  10
   3   6   9  12  15
   4   8  12  16  20
   5  10  15  20  25
```

```python check
assert how_many('For') >= 2, "Use one `for` loop inside another."
```

```hint
Both loops go over `range(1, 6)`. Each entry is `row * col`.
```

```hint
Inside: `print(f"{row * col:4}", end="")`. After the inner loop, still inside the outer one: `print()`.
```

```python solution
for row in range(1, 6):
    for col in range(1, 6):
        print(f"{row * col:4}", end="")
    print()
```
