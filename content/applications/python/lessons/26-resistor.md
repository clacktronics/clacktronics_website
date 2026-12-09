---
title: Project: resistor colour codes
success: That is the same sum the Resistor app on this desktop does. Try extending yours to read four-band and five-band resistors.
---
# Project: resistor colour codes

Resistors are marked with coloured bands rather than printed numbers. On a common four-band resistor:

- the **first two bands** are digits
- the **third band** is the multiplier: how many zeros to add
- the fourth band is the tolerance, which you can ignore here

Each colour stands for a number:

```text
black 0   brown 1   red 2      orange 3   yellow 4
green 5   blue 6    violet 7   grey 8     white 9
```

So yellow, violet, red is `4`, `7`, and two zeros: 4700 Ω, which is 4.7 kΩ.

## A list as a lookup

When the numbers run 0, 1, 2 and so on, the **position in a list** *is* the number. `.index()` finds it:

```python
COLOURS = ["black", "brown", "red", "orange", "yellow",
           "green", "blue", "violet", "grey", "white"]
print(COLOURS.index("violet"))   # 7
```

Writing a variable name in capitals is the usual way to say "this never changes".

## Your turn

Write `resistance(band1, band2, band3)`, which takes three colour names and **returns** the resistance in ohms as a whole number.

- `resistance("yellow", "violet", "red")` gives `4700`
- `resistance("brown", "black", "brown")` gives `100`
- `resistance("red", "red", "black")` gives `22`

For a stretch, write `describe(ohms)`, which turns `4700` into `4.7 kΩ` and `1000000` into `1 MΩ`. It is not checked, so print it if you like, but take that line out again before you press Check.

```python starter
COLOURS = ["black", "brown", "red", "orange", "yellow",
           "green", "blue", "violet", "grey", "white"]

def resistance(band1, band2, band3):
    pass   # your code here

print(resistance("yellow", "violet", "red"))
```

```text output
4700
```

```python check
assert defines('resistance'), "Keep the function called `resistance`."
for bands, want in [(("yellow", "violet", "red"), 4700), (("brown", "black", "brown"), 100), (("red", "red", "black"), 22), (("brown", "black", "green"), 1000000), (("white", "white", "white"), 99000000000)]:
    got = resistance(*bands)
    assert got == want, f"`resistance{bands}` gave {got!r}, but it should be {want}."
```

```hint
`COLOURS.index(band1)` is the first digit. The two digits together are `first * 10 + second`.
```

```hint
The multiplier band says how many zeros: multiply by `10 ** COLOURS.index(band3)`.
```

```python solution
COLOURS = ["black", "brown", "red", "orange", "yellow",
           "green", "blue", "violet", "grey", "white"]

def resistance(band1, band2, band3):
    digits = COLOURS.index(band1) * 10 + COLOURS.index(band2)
    return digits * 10 ** COLOURS.index(band3)

def describe(ohms):
    for limit, unit in [(1_000_000, "MΩ"), (1_000, "kΩ")]:
        if ohms >= limit:
            return f"{ohms / limit:g} {unit}"
    return f"{ohms} Ω"

print(resistance("yellow", "violet", "red"))
```
