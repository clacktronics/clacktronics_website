---
title: True or False
success: Every decision a program makes comes down to a True or a False like that one.
---
# True or False

Programs make decisions by asking questions whose answer is `True` or `False`. These are **booleans**, the `bool` type. You make them with **comparisons**:

```python
print(5 > 3)      # True
print(5 < 3)      # False
print(5 == 5)     # True: two equals signs ask "are these the same?"
print(5 != 5)     # False: "are these different?"
print(4 >= 4)     # True: greater than or equal
print("a" == "A") # False: capitals count
```

Keep `=` and `==` apart. One `=` puts a value in a variable, and two `==` ask whether two things are equal.

## Combining questions

- `and` is True only if both sides are True
- `or` is True if either side is True
- `not` flips True and False

```python
battery = 3.7
charging = False
print(battery > 3.3 and not charging)   # True
print(battery < 3.0 or charging)        # False
```

A boolean can be stored in a variable like anything else. Look for it in the Variables pane.

## Your turn

It is a nice day if it is **warmer than 18 degrees** and **not raining**. Using `temperature` and `raining`, make a variable `nice_day` that is `True` or `False`, then print it.

Change the numbers at the top and run it again to see the answer change.

```python starter
temperature = 23
raining = False

```

```text output
True
```

```python check
assert 'nice_day' in dir(), "Make a variable called `nice_day`."
assert isinstance(nice_day, bool), "`nice_day` should be True or False, made from a comparison."
assert uses('Compare'), "Compare the temperature with 18 using `>`."
assert uses('BoolOp'), "Combine the two questions with `and`."
# Try the learner's program in other weather, if the first two lines are as given.
if 'temperature = 23' in SOURCE and 'raining = False' in SOURCE:
    for t, r, want in [(12, False, False), (25, True, False), (19, False, True), (18, False, False)]:
        other = {}
        capture(exec, SOURCE.replace('temperature = 23', f'temperature = {t}').replace('raining = False', f'raining = {r}'), other)
        assert other.get('nice_day') == want, f"With temperature {t} and raining {r}, `nice_day` should be {want}."
```

```hint
`temperature > 18` is one question. `not raining` is the other.
```

```hint
`nice_day = temperature > 18 and not raining`
```

```python solution
temperature = 23
raining = False
nice_day = temperature > 18 and not raining
print(nice_day)
```
