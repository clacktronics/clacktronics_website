---
title: Finding things in lists
success: Now you know what max() does inside, you can use it with a clear conscience.
---
# Finding things in lists

Python has built-in functions for the common questions about a list of numbers:

```python
readings = [3.1, 3.4, 2.9, 3.8, 3.3]
print(max(readings))                    # 3.8
print(min(readings))                    # 2.9
print(sum(readings))                    # 16.5
print(sum(readings) / len(readings))    # the average: 3.3
print(sorted(readings))                 # a new list, smallest first
```

They are handy, but it is worth knowing how they work, because the same pattern solves questions that have no built-in, such as "which was the first reading over 3.5?".

## The "best so far" pattern

To find the highest yourself, remember the best value you have seen so far, and look at each value in turn:

```python
readings = [3.1, 3.4, 2.9, 3.8, 3.3]
lowest = readings[0]          # start with the first one
for r in readings:
    if r < lowest:
        lowest = r            # found a new lowest
print(lowest)
```

## Searching

`in` asks whether a value is anywhere in a list. `.index()` tells you where it is:

```python
print(3.8 in readings)        # True
print(readings.index(3.8))    # 3
```

## Your turn

Using the readings in the editor:

- find the highest reading **without** using `max()`, and store it in `highest`
- work out the average and store it in `average`. You may use `sum` and `len` for this one
- print both

```python starter
readings = [3.1, 3.4, 2.9, 3.8, 3.3]

```

```python check
assert 'highest' in dir() and highest == 3.8, "`highest` should be 3.8."
assert not calls('max'), "Find the highest with a loop instead of `max()`, to see how it works."
assert uses('For'), "Use a `for` loop to look at each reading."
assert 'average' in dir() and abs(average - 3.3) < 1e-9, "`average` should be the total divided by how many readings there are."
assert '3.8' in OUTPUT and '3.3' in OUTPUT, "Print `highest` and `average`."
```

```hint
Start with `highest = readings[0]`, then loop: `if r > highest: highest = r`.
```

```hint
`average = sum(readings) / len(readings)`
```

```python solution
readings = [3.1, 3.4, 2.9, 3.8, 3.3]
highest = readings[0]
for r in readings:
    if r > highest:
        highest = r
average = sum(readings) / len(readings)
print(highest)
print(average)
```
