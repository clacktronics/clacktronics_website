---
title: Project: a text adventure
success: The game is driven by the data, so new rooms never needed new code. Keep going! Add items, a locked door, or a goal.
---
# Project: a text adventure

Time to put it together. The program in the editor is a tiny text adventure. Run it and type `north`, `south` and `quit` to play.

Read it through before changing anything. It uses nearly everything so far:

- a **dictionary of dictionaries** describes the rooms. Each room has a description and its exits, and each exit leads to another room by name
- a `while True` loop that `break`s on `quit`
- `input()` for commands, with `if`, `elif` and `else` to decide what to do
- `in` to check that an exit exists before using it

The clever part is that **the map is just data**. To add a room you do not write any new code: you add an entry to `rooms`, and connect it with an exit.

## Your turn

Add a third room called `lab`, with a description that mentions the lab, and connect it up:

- going `east` from the `hall` leads to the `lab`
- going `west` from the `lab` leads back to the `hall`

Play it to try your new room. When you check, the game is played for you: `north`, `east`, `west`, `quit`.

```python starter
rooms = {
    "workshop": {
        "description": "You are in the workshop. It smells of solder.",
        "exits": {"north": "hall"},
    },
    "hall": {
        "description": "A long hall. A sign says LAB with an arrow.",
        "exits": {"south": "workshop"},
    },
}

here = "workshop"
while True:
    print()
    print(rooms[here]["description"])
    print("Exits:", ", ".join(rooms[here]["exits"]))
    command = input("> ").strip().lower()
    if command == "quit":
        print("Bye!")
        break
    elif command in rooms[here]["exits"]:
        here = rooms[here]["exits"][command]
    else:
        print("You can't go that way.")
```

```text input
north
east
west
quit
```

```python check
assert 'lab' in rooms, "Add a room called `lab` to the `rooms` dictionary."
assert 'description' in rooms['lab'] and 'exits' in rooms['lab'], "Give the lab a `description` and some `exits`, like the other rooms."
assert rooms['hall']['exits'].get('east') == 'lab', "In the hall, add the exit `\"east\": \"lab\"`."
assert rooms['lab']['exits'].get('west') == 'hall', "In the lab, add the exit `\"west\": \"hall\"`."
assert 'lab' in rooms['lab']['description'].lower(), "Mention the lab in its description, so players know where they are."
out = run_with('north', 'east', 'quit')
assert rooms['lab']['description'] in out, "Going north then east should reach the lab."
```

```hint
Copy the whole `"hall": {...},` entry and paste it below as a starting point for `"lab"`.
```

```hint
The hall's exits become `{"south": "workshop", "east": "lab"}`.
```

```python solution
rooms = {
    "workshop": {
        "description": "You are in the workshop. It smells of solder.",
        "exits": {"north": "hall"},
    },
    "hall": {
        "description": "A long hall. A sign says LAB with an arrow.",
        "exits": {"south": "workshop", "east": "lab"},
    },
    "lab": {
        "description": "The lab. An oscilloscope hums quietly on the bench.",
        "exits": {"west": "hall"},
    },
}

here = "workshop"
while True:
    print()
    print(rooms[here]["description"])
    print("Exits:", ", ".join(rooms[here]["exits"]))
    command = input("> ").strip().lower()
    if command == "quit":
        print("Bye!")
        break
    elif command in rooms[here]["exits"]:
        here = rooms[here]["exits"][command]
    else:
        print("You can't go that way.")
```
