---
name: servenup-pipeline
description: Use when a prompt comes from the ServenUp photo pipeline (tagging, alt text, album or genre suggestions, or tidying, describing and judging the tag library of a photography portfolio), to look at the linked photos and answer in the exact JSON the pipeline reads back.
version: 1.1.0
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

## Tag tools

Some prompts are about the portfolio's whole tag library rather than a few photos: overhauling it, pruning it, or writing, rewriting and judging tag descriptions. They list tags (often with their parent, description and photo count) and may list photos by file name without links.

- Name each tag by its ID exactly as the prompt quotes it, such as `"shotengai"`. The pipeline matches tags by ID or name and leaves out a name that isn't a tag.
- List every tag the prompt asks about once, and only once. The pipeline uses the first entry for a tag.
- When there's nothing to change for a list the prompt asks for, give it as an empty list rather than leaving the key out.
- A description describes what the tag means in general, never the particular photos. Follow the prompt's rules for length, case and punctuation exactly.
- When asked to judge descriptions, call one good when it follows the prompt's rules and fits how the tag is used, even if you'd word it differently. Only flag real problems (vague, wrong meaning, about specific photos, breaking a rule), say why in a few words, and give the replacements best first.

## The prompt's own rules win

Each prompt carries its own rules, such as how to write tags (lowercase kebab-case) or what alt text covers. Follow them exactly; where they differ from this skill, the prompt wins.
