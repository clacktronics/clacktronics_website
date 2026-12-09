---
title: Asking questions
success: Your program talks back now. Remember that input() always hands you text.
---
# Asking questions

`input()` stops the program, shows a question, and waits for an answer. Here you type the answer into the **Shell**: its prompt changes from `>>>` to `?` while it waits. Whatever is typed comes back as a string.

```python
name = input("What is your name? ")
print(f"Nice to meet you, {name}.")
```

Press **Try it**, then click in the shell, type your name and press Enter. Notice the space at the end of the question. Without it, the answer is typed right up against the question mark.

## Answers are always text

Even if someone types `7`, `input()` gives you the string `"7"`. To do maths with it, convert it as in the Types lesson:

```python
age = int(input("How old are you? "))
print(f"In dog years that is {age * 7}")
```

If someone types something that is not a number, `int()` fails with a `ValueError`. You will learn to cope with that in a later lesson.

When you press **Check**, the answers are typed in for you, so you do not have to type them every time.

## Your turn

Write a program that:

1. asks `What is your name? `
2. asks `How old are you? `
3. prints `Hello, Ada! Next year you will be 37.`, using the name and age that were typed

When checked, it will be given `Ada` and `36`.

```python starter
# Ask two questions, then answer back

```

```text input
Ada
36
```

```text output
What is your name? Ada
How old are you? 36
Hello, Ada! Next year you will be 37.
```

```python check
assert calls('input'), "Use `input()` to ask the questions."
assert calls('int'), "Turn the age into a number with `int()` before adding 1."
assert last_line(run_with('Ben', 9)) == 'Hello, Ben! Next year you will be 10.', "Try it with other answers: it should work for any name and age, not just Ada."
```

```hint
Store each answer: `name = input("What is your name? ")`.
```

```hint
`age = int(input("How old are you? "))` gets a number you can add 1 to.
```

```hint
An f-string puts it together: `print(f"Hello, {name}! Next year you will be {age + 1}.")`.
```

```python solution
name = input("What is your name? ")
age = int(input("How old are you? "))
print(f"Hello, {name}! Next year you will be {age + 1}.")
```
