---
title: "usb-ai"
description: "A coding assistant in one Windows file. The language model is inside the .exe, and there is no network code in it at all."
tag: "AI"
cover: "/art/usb-ai.png"
stack: ["Python", "llama.cpp", "Gemma-2", "PyInstaller"]
role: "Solo"
year: 2026
status: "Personal project"
source: "https://github.com/KartikJain14/usb-ai"
order: 19
---

Some computers aren't allowed online, and those are often the ones where you'd most like some help. usb-ai is a single file you copy onto a USB stick and run. Nothing to install, no admin rights, no download on first launch.

## 1.6 GB, one file

The model is Gemma 2 2B, quantized to about **1.6 GB** and packed into the executable with PyInstaller. That makes for a strange program. When you start it, Windows first unpacks the model into a temporary folder, which takes 5 to 15 seconds on an SSD and up to a minute from a slow stick. On a clean exit it is removed again.

Most of the work was in making that feel normal: finding the model inside the unpacked bundle, getting colours and key presses to behave in the Windows console, and stopping llama.cpp from printing its own messages across the chat.

What you get is a terminal chat with streamed answers, rendered Markdown, highlighted code, multi-line input and a few slash commands.

## Why there's no update button

An assistant for an offline machine should be easy to trust. This one contains no code that opens a connection, and you can check that in the source, which is short. It also forgets everything when you close it.

The price is that the model can't be swapped without building the file again. Reading one from beside the `.exe` would be more flexible, and it would no longer be one file.

A 2B model is also a small model. It's handy for syntax, short functions and error messages, and you should check what it tells you.
