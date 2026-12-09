---
title: Dictionaries
success: Counting with a dictionary is a classic. The same loop could count words in a book.
---
# Dictionaries

A list finds things by **position**. A **dictionary** finds things by **name**. It stores pairs of a *key* and a *value*, written with curly brackets:

```python
stock = {"resistor": 120, "LED": 45, "switch": 8}
print(stock["LED"])          # 45
stock["LED"] = 40            # change a value
stock["buzzer"] = 3          # add a new pair
print(stock)
print(len(stock))            # 4 pairs
```

Asking for a key that is not there is a `KeyError`. Check first with `in`, or use `.get()` with a default:

```python
print("motor" in stock)          # False
print(stock.get("motor", 0))     # 0 rather than an error
```

## Looping over a dictionary

```python
for name, count in stock.items():
    print(f"{name}: {count}")
```

## Counting things

A dictionary is perfect for counting: the thing is the key and its count is the value.

```python
colours = ["red", "blue", "red", "green", "red"]
counts = {}
for c in colours:
    counts[c] = counts.get(c, 0) + 1
print(counts)
```

## Your turn

Count how many times each word appears in `text`, in a dictionary called `counts`. Then print how many times `the` appears.

`text.split()` breaks the sentence into a list of words.

```python starter
text = "the cat and the hat and the bat"

```

```text output
3
```

```python check
assert 'counts' in dir() and isinstance(counts, dict), "Make a dictionary called `counts`."
assert counts == {'the': 3, 'cat': 1, 'and': 2, 'hat': 1, 'bat': 1}, f"`counts` should hold every word with its count, but it is {counts}."
assert uses('For'), "Count with a `for` loop over the words."
```

```hint
Start with `counts = {}` and loop with `for word in text.split():`.
```

```hint
Inside the loop: `counts[word] = counts.get(word, 0) + 1`. Then `print(counts["the"])`.
```

```python solution
text = "the cat and the hat and the bat"
counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1
print(counts["the"])
```
