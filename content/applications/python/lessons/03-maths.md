---
title: Numbers and maths
success: Floor division and remainder come up constantly, so it is worth having them at your fingertips.
---
# Numbers and maths

Python is a very good calculator. Type sums straight into the shell at the `>>>` prompt and press Enter, or `print` them from a program.

```python
print(7 + 3)     # add
print(7 - 3)     # subtract
print(7 * 3)     # multiply
print(7 / 2)     # divide: always gives a decimal, 3.5
print(7 // 2)    # floor division: how many whole times, 3
print(7 % 2)     # remainder (modulo): what is left over, 1
print(2 ** 10)   # power: 2 to the 10th, 1024
```

## Order of operations

Python follows the same rules as maths: powers first, then `*` `/` `//` `%`, then `+` and `-`. Use brackets to make it do things in the order you want.

```python
print(2 + 3 * 4)     # 14
print((2 + 3) * 4)   # 20
```

The `//` and `%` pair answers questions like "how many full packs, and how many left over?". With 23 resistors in strips of 10, `23 // 10` is 2 full strips and `23 % 10` is 3 spare.

## Your turn

The workshop orders **7 boxes** of **24 LEDs**. Print three numbers, one per line:

1. how many LEDs there are altogether
2. how many full strips of 10 they make
3. how many LEDs are left over

Let Python do the working out, rather than typing the answers in.

```python starter
# How many LEDs altogether, how many strips of 10, how many left over?

```

```text output
168
16
8
```

```python check
assert uses('Mult'), "Work out the total with `*` rather than typing the number."
assert uses('FloorDiv'), "Use `//` to find the number of full strips."
assert uses('Mod'), "Use `%` to find how many are left over."
```

```hint
The total is `7 * 24`. You can put a whole sum inside `print(...)`.
```

```hint
Full strips is the total `// 10`. Left over is the total `% 10`. Brackets help: `print((7 * 24) // 10)`.
```

```python solution
print(7 * 24)
print((7 * 24) // 10)
print((7 * 24) % 10)
```
