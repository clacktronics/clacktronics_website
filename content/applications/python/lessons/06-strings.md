---
title: Strings
success: f-strings are the tidiest way to build text, and you will use them in every lesson from here on.
---
# Strings

Text in Python is a **string**. You can use single or double quotes, as long as they match.

```python
word = "clack"
print(word + "tronics")   # + joins strings
print(word * 3)           # * repeats them
print(len(word))          # len() counts the characters: 5
print(word.upper())       # CLACK
```

## Indexing and slicing

Each character has a position, starting from **0** rather than 1. Square brackets pick one out, and negative numbers count from the end.

```python
word = "python"
print(word[0])     # p
print(word[-1])    # n
print(word[0:3])   # pyt: from 0 up to, but not including, 3
print(word[2:])    # thon: from 2 to the end
```

## f-strings

Put an `f` before the quote and you can drop variables straight into the text inside `{ }`. Any expression works inside the braces.

```python
name = "Ada"
age = 36
print(f"{name} is {age} years old")
print(f"In ten years {name} will be {age + 10}")
```

## Your turn

The variable `name` holds `"clacktronics"`. Print four lines:

1. the name in capitals
2. how many letters it has
3. the first five letters
4. the sentence `clacktronics has 12 letters`, using an f-string so the name and number come from the variable

```python starter
name = "clacktronics"

```

```text output
CLACKTRONICS
12
clack
clacktronics has 12 letters
```

```python check
assert calls('upper'), "Use `.upper()` for the capitals."
assert calls('len'), "Use `len(name)` to count the letters."
assert uses('Slice'), "Use a slice like `name[0:5]` for the first five letters."
assert uses('JoinedStr'), "Make the last line with an f-string: `f\"...\"`."
assert '12' not in SOURCE, "Let `len()` count the letters instead of typing 12."
```

```hint
`name.upper()` gives the capitals and `len(name)` the count.
```

```hint
`name[:5]` is short for `name[0:5]`.
```

```hint
The last line could be `print(f"{name} has {len(name)} letters")`.
```

```python solution
name = "clacktronics"
print(name.upper())
print(len(name))
print(name[:5])
print(f"{name} has {len(name)} letters")
```
