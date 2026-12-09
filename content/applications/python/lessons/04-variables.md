---
title: Variables
success: Look in the Variables pane. All three of your variables are there with their values.
---
# Variables

Typing the same number again and again gets old quickly. A **variable** is a name you give to a value so you can use it later. Think of it as a labelled box.

```python
voltage = 5
resistance = 220
current = voltage / resistance
print(current)
```

Run that and look at the **Variables** pane on the right. Every name the program made is listed, with its type and value. It is the quickest way to see what your program actually did.

## Assigning is not "equals"

The `=` sign means "put the value on the right into the box on the left". It is not a question. So this is fine, and very common:

```python
count = 1
count = count + 1   # take count, add one, store it back in count
print(count)        # 2
```

## Good names

- Names can use letters, digits and `_`, but cannot start with a digit.
- Capitals matter: `Total` and `total` are different boxes.
- Choose names that say what is inside: `led_count` beats `x`.

## Your turn

Make three variables:

- `width` holding `12`
- `height` holding `5`
- `area`, worked out from `width` and `height`

Then print `area`.

```python starter
# width, height and area, then print the area

```

```text output
60
```

```python check
assert 'width' in dir() and width == 12, "Make a variable called `width` that holds 12."
assert 'height' in dir() and height == 5, "Make a variable called `height` that holds 5."
assert 'area' in dir(), "Make a variable called `area`."
assert area == 60, "`area` should be `width * height`."
assert '60' not in SOURCE, "Work the area out from `width` and `height` rather than typing 60."
```

```hint
Assignment looks like `width = 12`. One variable per line is easiest to read.
```

```hint
`area = width * height` uses the values already in the two boxes.
```

```python solution
width = 12
height = 5
area = width * height
print(area)
```
