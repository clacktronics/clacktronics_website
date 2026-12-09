---
title: Types
success: Converting between types is something you will do in nearly every program that reads input.
---
# Types

Every value in Python has a **type**, which decides what you can do with it. The Variables pane shows it in the Type column. The four you will meet most:

- `int`: whole numbers such as `42` or `-7`
- `float`: numbers with a decimal point such as `3.3` or `0.5`
- `str`: text (a "string" of characters) in quotes, such as `"hello"`
- `bool`: `True` or `False`

`type()` tells you what something is:

```python
print(type(42))
print(type(3.3))
print(type("42"))
print(type(True))
```

## Why it matters

`"42"` in quotes is text, not a number. Adding text joins it; it does not do sums.

```python
print("4" + "2")   # 42: two bits of text stuck together
print(4 + 2)       # 6
```

## Converting

`int()`, `float()` and `str()` turn a value into that type, if they can:

```python
text = "42"
number = int(text)
print(number + 1)          # 43
print(float("2.5") * 2)    # 5.0
print("Total: " + str(7))  # numbers have to become text before joining
```

## Your turn

The program starts with `count_text`, which holds the *text* `"42"`.

- Make a variable `count` holding it converted to a whole number.
- Make `double` holding `count` times 2.
- Print `double`.

```python starter
count_text = "42"

```

```text output
84
```

```python check
assert 'count' in dir(), "Make a variable called `count`."
assert type(count) is int, f"`count` is a {type(count).__name__}, but it should be an int. Use `int(...)`."
assert 'double' in dir() and double == 84, "`double` should be `count * 2`, which is 84."
assert calls('int'), "Use `int()` to convert the text."
```

```hint
`int(count_text)` turns the text `"42"` into the number `42`.
```

```hint
If you see `42424242424242...` printed, you doubled the text rather than the number.
```

```python solution
count_text = "42"
count = int(count_text)
double = count * 2
print(double)
```
