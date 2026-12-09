---
title: Tuples and sets
success: Tuples for things that belong together, and sets for "which ones, never mind how many".
---
# Tuples and sets

Two more ways to hold several values.

## Tuples

A **tuple** is like a list in round brackets that cannot be changed once made. Use one for a small group of values that belong together, such as a point or a colour:

```python
point = (3, 4)
colour = (255, 128, 0)
print(point[0])        # 3
x, y = point           # "unpacking": one variable for each value
print(x, y)
```

Unpacking also swaps two variables without a spare: `a, b = b, a`.

## Sets

A **set** holds values with **no duplicates** and no particular order. Making a set from a list is the quickest way to remove repeats:

```python
visitors = ["ada", "ben", "ada", "cy", "ben"]
unique = set(visitors)
print(unique)          # each name once
print(len(unique))     # 3
print("cy" in unique)  # True, and very fast even with millions
```

## Your turn

1. Make `unique`, a set of the different names in `visitors`, then print how many there are.
2. Unpack `point` into `x` and `y`, then print its distance from (0, 0). That is the square root of `x² + y²`, and `** 0.5` takes a square root.

```python starter
visitors = ["ada", "ben", "ada", "cy", "ben", "dee"]
point = (3, 4)

```

```text output
4
5.0
```

```python check
assert 'unique' in dir() and isinstance(unique, set), "Make `unique` with `set(visitors)`."
assert unique == {'ada', 'ben', 'cy', 'dee'}, "`unique` should hold each name once."
assert 'x' in dir() and 'y' in dir() and (x, y) == (3, 4), "Unpack the point with `x, y = point`."
assert uses('Tuple'), "Unpack with `x, y = point`."
```

```hint
`unique = set(visitors)` and `print(len(unique))`.
```

```hint
`x, y = point`, then `print((x ** 2 + y ** 2) ** 0.5)`.
```

```python solution
visitors = ["ada", "ben", "ada", "cy", "ben", "dee"]
point = (3, 4)
unique = set(visitors)
print(len(unique))
x, y = point
print((x ** 2 + y ** 2) ** 0.5)
```
