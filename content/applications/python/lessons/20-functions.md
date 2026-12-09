---
title: Functions
success: You have made a tool of your own. From now on, functions are how you will organise bigger programs.
---
# Functions

You have been *using* functions all along: `print`, `len`, `input`. Now you will **make** your own. A function is a named block of code you can run whenever you like, as many times as you like.

```python
def greet():
    print("Hello from inside a function!")

greet()
greet()
```

`def` defines it, and nothing runs until you **call** it by name with brackets.

## Parameters

Values passed in go into **parameters**, which are variables that exist while the function runs:

```python
def led_current(voltage, resistance):
    print(voltage / resistance * 1000, "mA")

led_current(5, 220)
led_current(3.3, 100)
```

## return

`print` shows a value in the shell. `return` hands a value back to whoever called the function, so it can be stored or used in more sums. That is much more useful:

```python
def square(n):
    return n * n

big = square(12) + square(5)
print(big)    # 169
```

A function stops as soon as it reaches `return`. Without one, it hands back `None`.

## Your turn

Write a function `area(width, height)` that **returns** the area of a rectangle. Then print `area(3, 4)`.

The check calls your function with other numbers too.

```python starter
# def area(width, height):

```

```text output
12
```

```python check
assert defines('area'), "Define a function called `area` with `def area(width, height):`."
result = area(2, 5)
assert result is not None, "`area` printed its answer instead of returning it. Use `return`."
assert result == 10, f"`area(2, 5)` returned {result}, but it should be 10."
assert area(0, 7) == 0, "`area(0, 7)` should be 0."
assert area(1.5, 2) == 3, "`area(1.5, 2)` should be 3."
```

```hint
The body is one line, indented: `return width * height`.
```

```hint
After the function, not indented: `print(area(3, 4))`.
```

```python solution
def area(width, height):
    return width * height

print(area(3, 4))
```
