---
title: break, continue and the Stop button
success: break and continue give you fine control over a loop. And now you know what Stop is for.
---
# break, continue and the Stop button

## Infinite loops

If a `while` condition never becomes False, the loop runs forever:

```python
n = 1
while n > 0:
    n += 1
```

Try it. The program never finishes, and nothing else will run. That is what **Run → Stop / Restart** is for: it throws the stuck interpreter away and starts a fresh one. Every programmer does this regularly, so it is nothing to worry about.

## break

`break` jumps straight out of the loop, whatever the condition says. `while True:` loops forever *on purpose*, with a `break` inside as the way out:

```python
while True:
    word = input("Say something (or quit): ")
    if word == "quit":
        break
    print("You said", word)
print("Bye!")
```

## continue

`continue` skips the rest of this go round and moves on to the next one:

```python
for n in range(1, 11):
    if n % 2 == 0:
        continue          # skip the even numbers
    print(n)
```

## Your turn

Loop over the numbers from 1 upwards. Use **one loop** with both a `continue` and a `break`:

- skip any number that is a multiple of 3, using `continue`
- stop completely at the first number whose square is more than 200, using `break`
- print every other number

```python starter
for n in range(1, 100):
    # your continue and break go here
    print(n)
```

```text output
1
2
4
5
7
8
10
11
13
14
```

```python check
assert uses('Continue'), "Skip the multiples of 3 with `continue`."
assert uses('Break'), "Stop the loop with `break`."
```

```hint
The square of `n` is `n * n` or `n ** 2`.
```

```hint
Put the two `if` checks before the `print`, inside the loop: `if n % 3 == 0: continue` and `if n * n > 200: break`.
```

```python solution
for n in range(1, 100):
    if n % 3 == 0:
        continue
    if n * n > 200:
        break
    print(n)
```
