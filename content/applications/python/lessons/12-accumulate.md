---
title: Running totals
success: Starting a variable before the loop and updating it inside is one of the most useful patterns in programming.
---
# Running totals

A common job for a loop is building something up. Make a variable **before** the loop, then change it **inside** the loop:

```python
total = 0
for n in range(1, 6):
    total = total + n
    print(f"added {n}, total is now {total}")
print("Final total:", total)
```

`total = total + n` is so common it has a shortcut: `total += n`. There are `-=`, `*=` and the rest too.

## Counting

The same pattern counts things. Add 1 whenever something is true:

```python
evens = 0
for n in range(1, 11):
    if n % 2 == 0:
        evens += 1
print(evens)   # 5
```

`n % 2 == 0` uses the remainder from the maths lesson: a number divides evenly when nothing is left over.

## Your turn

Using one loop over the numbers **1 to 100**:

- add them all up in a variable called `total`
- count how many are multiples of 7 in a variable called `sevens`

Then print `total` and `sevens`.

```python starter
total = 0
sevens = 0

```

```text output
5050
14
```

```python check
assert uses('For'), "Use a `for` loop over the numbers."
assert 'total' in dir() and total == 5050, f"`total` should be 5050 (all the numbers from 1 to 100 added up), not {total}."
assert 'sevens' in dir() and sevens == 14, f"`sevens` should be 14, not {sevens}. Use `% 7 == 0`."
assert not calls('sum'), "Build the total up yourself inside the loop rather than using `sum()`. That comes later."
```

```hint
`range(1, 101)` includes 100. `range(1, 100)` stops at 99.
```

```hint
Inside the loop: `total += n`, then `if n % 7 == 0:` and `sevens += 1`.
```

```python solution
total = 0
sevens = 0
for n in range(1, 101):
    total += n
    if n % 7 == 0:
        sevens += 1
print(total)
print(sevens)
```
