---
title: Bits and bytes
success: Set, clear and test with |, & and ~ is how every microcontroller's registers are driven.
---
# Bits and bytes

Inside a microcontroller, settings live in **registers**: numbers where each **bit** is a separate switch. Bit 0 might turn on a pin, bit 3 might enable an interrupt, and so on. Python handles bits well.

## Seeing the bits

```python
n = 13
print(bin(n))        # 0b1101
print(hex(n))        # 0xd
print(0b1101)        # 13: you can write numbers in binary...
print(0xFF)          # 255: ...or in hex
print(f"{n:08b}")    # 00001101: padded to 8 bits
```

## Bitwise operators

They work on each bit separately:

- `a | b` (OR): a bit is 1 if it is 1 in either
- `a & b` (AND): a bit is 1 only if it is 1 in both
- `~a` (NOT): flips every bit
- `1 << n` (shift left): a 1 moved up to bit `n`, which makes a **mask** for that bit

## The three classic moves

```python
reg = 0b00000000
reg = reg | (1 << 4)       # SET bit 4
print(f"{reg:08b}")
reg = reg & ~(1 << 4)      # CLEAR bit 4
print(f"{reg:08b}")
reg = 0b10010000
print(bool(reg & (1 << 7)))  # TEST bit 7: True
```

## Your turn

Start with `reg = 0`, then:

1. set bit 3 and bit 0
2. clear bit 0 again
3. test bit 3 and store the answer, True or False, in `is_set`
4. print `reg` as 8 binary digits

```python starter
reg = 0

```

```text output
00001000
```

```python check
assert reg == 0b00001000, f"`reg` should end up as 0b00001000 (8), but it is {reg:#010b}."
assert uses('LShift'), "Make each mask with `1 << n` rather than writing the number out."
assert uses('BitOr'), "Set bits with `|`."
assert uses('BitAnd'), "Clear and test bits with `&`."
assert 'is_set' in dir() and is_set is True, "Store the test of bit 3 in `is_set` as True or False. `bool(...)` helps."
```

```hint
Set: `reg = reg | (1 << 3) | (1 << 0)`. Clear: `reg = reg & ~(1 << 0)`.
```

```hint
Test: `is_set = bool(reg & (1 << 3))`. Print: `print(f"{reg:08b}")`.
```

```python solution
reg = 0
reg = reg | (1 << 3) | (1 << 0)
reg = reg & ~(1 << 0)
is_set = bool(reg & (1 << 3))
print(f"{reg:08b}")
```
