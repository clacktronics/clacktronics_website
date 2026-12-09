---
title: Comments and errors
success: You have just debugged your first program. Reading the last line of an error first will save you hours.
---
# Comments and errors

Anything after a `#` on a line is a **comment**. Python skips it completely. Comments are notes for people, including you in a month's time.

```python
# This line is ignored by Python
print("This one runs")   # and so does this, up to the hash
```

## When it goes wrong

Everyone's programs break, all the time. When Python cannot carry on it stops and prints an **error** in red in the shell. It looks alarming, but it is trying to help. Read it from the **bottom up**:

- The last line names the kind of error and what went wrong, such as `NameError: name 'pritn' is not defined`.
- The line above that says which line of your program it happened on.

Try this broken example and read the red message:

```python
print("Line one is fine")
pritn("Line two has a typo")
print("Line three never runs")
```

Notice that line one still ran. Python works top to bottom and stops at the first problem.

The other common one is a `SyntaxError`, where Python cannot even understand the program, so nothing runs at all. A missing quote or bracket is the usual cause.

## Your turn

The program in the editor has three mistakes in it. Run it, read the error, fix that line, and run it again until it prints:

```text
Clacktronics workshop
Open on Thursdays
Bring your own soldering iron
```

```python starter
# Three bugs. Fix them one at a time.
print("Clacktronics workshop")
print("Open on Thursdays)
Print("Bring your own soldering iron")
prnt("")
```

```text output
Clacktronics workshop
Open on Thursdays
Bring your own soldering iron
```

```python check
assert calls('print'), "Keep using `print` to show the text."
```

```hint
Line 3 is missing a closing quote mark before the bracket.
```

```hint
Python cares about capitals: `Print` and `print` are different names. Only `print` exists.
```

```hint
The last line prints an empty line that should not be there, and is misspelt too. You can delete it.
```

```python solution
# Three bugs. Fix them one at a time.
print("Clacktronics workshop")
print("Open on Thursdays")
print("Bring your own soldering iron")
```
