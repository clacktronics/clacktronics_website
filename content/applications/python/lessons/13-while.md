---
title: while loops
success: Use while when you cannot know in advance how many times round you will need.
---
# while loops

A `for` loop runs a set number of times. A `while` loop keeps going **as long as** its condition is True, checking it again before each go round:

```python
charge = 20
while charge < 100:
    print(f"Charging... {charge}%")
    charge += 20
print("Full!")
```

Something inside the loop has to change, so that the condition eventually becomes False. Here it is `charge += 20`.

## Waiting for the right answer

`while` is ideal when you do not know how many tries it will take:

```python
answer = ""
while answer != "yes":
    answer = input("Are we there yet? ")
print("Finally!")
```

Try it, and type a few things before you type `yes`.

## Your turn

Keep asking `Password? ` until `clack` is typed, and count how many attempts it took. Then print:

```text
Welcome in! Attempts: 3
```

That example is for someone who got it on their third go. The check types `hello`, `Clack` and then `clack`.

```python starter
attempts = 0

```

```text input
hello
Clack
clack
```

```text output
Password? hello
Password? Clack
Password? clack
Welcome in! Attempts: 3
```

```python check
assert uses('While'), "Use a `while` loop to keep asking."
got = last_line(run_with('clack'))
assert got == 'Welcome in! Attempts: 1', f"Getting it right first time printed `{got}`. It should be `Welcome in! Attempts: 1`."
got = last_line(run_with('a', 'b', 'c', 'd', 'clack'))
assert got == 'Welcome in! Attempts: 5', f"Five attempts printed `{got}`."
```

```hint
Start with `password = ""` so the loop runs at least once: `while password != "clack":`.
```

```hint
Inside the loop, ask with `input` and add one to `attempts`. Print after the loop, without indenting.
```

```python solution
attempts = 0
password = ""
while password != "clack":
    password = input("Password? ")
    attempts += 1
print(f"Welcome in! Attempts: {attempts}")
```
