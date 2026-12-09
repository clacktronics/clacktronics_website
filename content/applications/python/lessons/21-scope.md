---
title: Where variables live
success: Passing values in and returning them out keeps each function self-contained, so it is easier to test and reuse.
---
# Where variables live

Variables made **inside** a function are **local**: they exist only while it runs, and vanish when it returns. Run this and look at the Variables pane. There is no `result` in it, only the function `double` and `answer`.

```python
def double(n):
    result = n * 2
    return result

answer = double(21)
print(answer)
```

That is a good thing. Every function can use names such as `result` or `i` without trampling on anyone else's.

## The trap

Assigning to a variable anywhere inside a function makes it local to that function, even if there is one with the same name outside. This surprises everyone:

```python
count = 0

def bump():
    count = count + 1    # UnboundLocalError!

bump()
```

Python sees `count = ...` inside `bump`, so it treats `count` as local there. Then `count + 1` reads a local that has not been given a value yet.

## The fix: pass in, return out

There is a keyword, `global`, that forces it, but programs built that way get tangled fast. Pass values **in** as parameters and hand results back **out** with `return`:

```python
count = 0

def bump(n):
    return n + 1

count = bump(count)
count = bump(count)
print(count)   # 2
```

## Your turn

The program in the editor crashes. Change `add_points` so that it takes the current total and the points, and **returns** the new total. Then change the two calls so that `total` ends up as 15. Do not use `global`.

```python starter
total = 0

def add_points(points):
    total = total + points   # this line fails!

add_points(5)
add_points(10)
print(total)
```

```text output
15
```

```python check
assert not uses('Global'), "Solve it without `global`: pass the total in and return the new one."
assert defines('add_points'), "Keep the function called `add_points`."
assert total == 15, f"`total` should be 15, not {total}."
assert uses('Return'), "`add_points` should `return` the new total."
```

```hint
Give the function two parameters: `def add_points(total, points):` and `return total + points`.
```

```hint
Store what comes back: `total = add_points(total, 5)`.
```

```python solution
total = 0

def add_points(total, points):
    return total + points

total = add_points(total, 5)
total = add_points(total, 10)
print(total)
```
