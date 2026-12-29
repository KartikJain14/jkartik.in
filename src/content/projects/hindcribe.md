---
title: "hindcribe"
description: "Hindi speech to text, and Hindi to English, with nothing leaving the computer. Built for a government grievances hackathon."
tag: "ML"
cover: "/art/hindcribe.png"
stack: ["Python", "Flask", "Vosk", "Argos Translate", "FFmpeg"]
role: "Solo"
year: 2024
status: "Hackathon build"
source: "https://github.com/KartikJain14/hindcribe"
order: 20
---

A citizen records a complaint in Hindi. The office that has to act on it needs text, often in English. The quickest route is a cloud speech API, and that means handing a stranger's grievance, in their own voice, to another company.

I built hindcribe for **DARPG 2024**, the government's public-grievances hackathon, to do the whole job on one machine. Upload a recording and you get a Hindi transcript and an English translation. It needs no internet connection and no API key.

## Three tools in a row

FFmpeg converts whatever was uploaded into the audio format the recognizer expects. Vosk turns the speech into Hindi text. Argos Translate, bundled with the project so it works offline, turns that into English. A small Flask app puts a page in front of them.

Each step has its own tests. When the output is nonsense, the first question is whether the machine misheard or mistranslated, and testing the steps separately answers it.

## What going offline costs

Small offline models make more mistakes than large hosted ones, and an error in the transcript carries through to the translation. I'd treat the output as a first draft for a person to correct, which is why you get the Hindi as well as the English.
