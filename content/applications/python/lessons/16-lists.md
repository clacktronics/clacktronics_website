---
title: Lists
success: Lists and for loops go together, and you will hardly ever see one without the other.
---
# Lists

A **list** holds several values in order, in one variable. Write it with square brackets and commas:

```python
parts = ["resistor", "capacitor", "LED"]
print(parts)
print(len(parts))    # 3
print(parts[0])      # resistor: counting from 0, like strings
print(parts[-1])     # LED
```

## Changing a list

Unlike strings, lists can be changed after they are made:

```python
parts = ["resistor", "capacitor", "LED"]
parts.append("transistor")   # add to the end
parts[1] = "diode"           # replace one
parts.remove("LED")          # take one out
print(parts)
```

## Looping over a list

A `for` loop can go straight through a list. There is no need for `range` or index numbers:

```python
for part in ["resistor", "capacitor", "LED"]:
    print("We need a", part)
```

## Your turn

Starting from the list in the editor:

1. add `"transistor"` to the end with `append`
2. print every part on its own line with `- ` in front, using a loop
3. print `4 parts`, using `len` to get the number

```python starter
parts = ["resistor", "capacitor", "LED"]

```

```text output
- resistor
- capacitor
- LED
- transistor
4 parts
```

```python check
assert parts == ["resistor", "capacitor", "LED", "transistor"], f"`parts` should end up as the three parts plus \"transistor\", but it is {parts}."
assert calls('append'), "Add the transistor with `parts.append(...)`."
assert uses('For'), "Print the parts with a `for` loop."
assert calls('len'), "Use `len(parts)` for the count."
```

```hint
`parts.append("transistor")`, then `for part in parts:` and `print("- " + part)`.
```

```hint
The last line could be `print(f"{len(parts)} parts")`.
```

```python solution
parts = ["resistor", "capacitor", "LED"]
parts.append("transistor")
for part in parts:
    print("- " + part)
print(f"{len(parts)} parts")
```
