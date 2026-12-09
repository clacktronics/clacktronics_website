---
title: Counting with for
success: Eleven lines from a three-line program. That is the point of a loop.
---
# Counting with for

A **loop** runs the same lines again and again. A `for` loop runs its block once for each value in a sequence, and puts the current value in a variable for you:

```python
for i in range(5):
    print("Blink", i)
```

`range(5)` counts `0, 1, 2, 3, 4`. That is five numbers starting from zero, and it stops *before* 5.

## Start, stop and step

`range` can take up to three numbers: where to start, where to stop (not included), and how big each step is.

```python
for n in range(1, 6):        # 1 2 3 4 5
    print(n)
for n in range(0, 20, 5):    # 0 5 10 15
    print(n)
for n in range(3, 0, -1):    # 3 2 1: a negative step counts down
    print(n)
```

After the loop has finished, look in the Variables pane. The loop variable is still there, holding the last value it had.

## Your turn

Print a countdown from **10 down to 1**, one number per line, then `Lift off!`.

Use a loop. Eleven `print` lines would work, but would miss the point.

```python starter
# Countdown from 10 to 1, then Lift off!

```

```text output
10
9
8
7
6
5
4
3
2
1
Lift off!
```

```python check
assert uses('For'), "Use a `for` loop to count down."
assert how_many('Call') <= 4, "Let the loop do the printing, rather than writing a print for every number."
```

```hint
Counting down needs a negative step: `range(10, 0, -1)`.
```

```hint
`Lift off!` comes after the loop, so it is not indented.
```

```python solution
for n in range(10, 0, -1):
    print(n)
print("Lift off!")
```
