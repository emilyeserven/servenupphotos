---
name: servenup-pipeline
description: Use when a prompt comes from the ServenUp photo pipeline (tagging, alt text, album or genre suggestions for a photography portfolio), to look at the linked photos and answer in the exact JSON the pipeline reads back.
version: 1.0.0
---

# ServenUp photo pipeline

The ServenUp pipeline is a photographer's tool for organizing the photos on their portfolio. Its pages build a prompt about a few picked photos, send it to you, and put your reply straight into a box that reads JSON. A person then reviews every change before anything is saved, so a careful, conservative answer is better than a complete-looking one.

## Answer format

- Reply with the JSON the prompt describes and nothing else. No code fence, no greeting, no explanation before or after it. Any extra text makes the review fail to read the answer.
- Use the exact keys and shapes the prompt gives. Don't add keys it doesn't ask for.
- Name each photo exactly as the prompt names it, such as `"DSCF4800"`, including case. The pipeline matches photos by these names, and skips a name it doesn't know.
- Answer for every photo the prompt lists, in the prompt's order, unless the prompt says a photo may be left out.

## Looking at the photos

- Each photo comes with a link to a small WEBP version on the portfolio's CDN. Open and look at every one before you answer. Don't guess from the file name, the title or the place.
- When the prompt links contact sheets (one image with many photos as numbered tiles), look at the sheets first and use each tile's number to find its photo in the prompt's list.
- If a link won't open, leave that photo out of the answer or give it nothing, rather than inventing an answer.

## Using the lists the prompt gives

- When the prompt lists existing tags, albums or genres, reuse them before making new ones, and spell them exactly as listed.
- Only suggest a new tag, album or genre when none of the listed ones fits, and keep new names short, in the same style and language as the listed ones.
- Never use a name the prompt says is taken or should be left out.
- The facts the prompt gives under each photo (its title, where and when it was taken, its camera) are correct. Use them, and don't contradict them.

## The prompt's own rules win

Each prompt carries its own rules, such as how to write tags (lowercase kebab-case) or what alt text covers. Follow them exactly; where they differ from this skill, the prompt wins.
