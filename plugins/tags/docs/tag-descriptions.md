# Tag descriptions

**Tag descriptions** writes descriptions for the tags that have none (an empty or missing `description`), with one LLM prompt for a batch of them. The batch is the first tags without a description by ID; **Tags per batch** sets its size (25 at first, 1 to 50), **Skip these N** moves on to the next ones without saving, and **Start over** brings the skipped ones back. Everything it reads is already in the app: the tags from `GET /api/organize`, and the photos from the [combined data store](../../../docs/combined-data-store.md), with the changes waiting for Commit.

**Copy the description prompt** (`utils/tag-description-prompt.ts`) lists each tag by its ID with what's known of it: its parent tag and the tags under it, how many photos have it, the three countries they're most often from, and the six tags most often beside it, so the LLM can tell which meaning a word has. It asks for one short lowercase phrase per tag, saying which culture a cultural term comes from, and shows up to 8 tags that have descriptions as examples of the style. The answer is JSON:

```json
{
  "descriptions": [
    {
      "tag": "shotengai",
      "description": "a Japanese shopping street, often under a covered arcade"
    }
  ]
}
```

Paste the answer and **Review the descriptions**. It's read in the page, from the first `{` to the last `}`, so a code block or words around it are fine. Each name is matched to a tag by its ID or name (ignoring case, or by the ID made from it), the first description of a tag wins, and names that aren't tags are listed and left out. A tag outside the batch can be described too. Each description can be edited or unticked; one for a tag that already has a description starts unticked, showing the one it has. **Save N descriptions** (`PUT /api/organize/tags/descriptions`, `{ "descriptions": { "<tag ID>": "<text>" } }`) rewrites only each tag file's `description`, trimmed, as [changes waiting for Commit](../../../docs/pending-changes.md); nothing is saved when an ID isn't a tag, a tag file can't be read, or a description is empty or over 1000 characters. Once saved, the tags are read again, so the batch moves on to the next tags without one.

## Rewrite and Judge

**Describe new**, **Rewrite** and **Judge** above the batch (`DescriptionMode.tsx`) pick what the page does. Describe new is the flow above. Rewrite and Judge take their batch from the tags that _have_ a description instead (`describedTags`), by ID, with the same batch size and skip buttons, and the prompt shows each tag's description now ("Now described as …"). Each mode keeps its own skips; switching modes starts over.

- **Rewrite** copies the description prompt asking for a new description to replace each one, keeping what's right in it. The answer has the same JSON, and in the review every new description starts ticked, so saving overwrites the old ones (each row still shows "Has … already").
- **Judge** copies the judging prompt (`utils/tag-description-judge.ts`), which gives the same rules for a good description and asks, for each tag, whether its description is good, and for one that isn't, why and 1 to 3 new descriptions, best first:

```json
{
  "judgments": [
    { "tag": "hanok", "good": true },
    {
      "tag": "shotengai",
      "good": false,
      "reason": "too vague",
      "suggestions": ["a Japanese shopping street, often under a covered arcade"]
    }
  ]
}
```

The review lists the tags judged good, which are left as they are, then each one that isn't with why, its first suggestion in the box and ticked, and the other suggestions as buttons that put one in the box. A judged tag without suggestions starts unticked with an empty box, to write one by hand. The first judgment of a tag wins, and names that aren't tags are listed and left out.

Both save through the same `PUT /api/organize/tags/descriptions`. Since the saved tags still have descriptions, a saved Rewrite or Judge batch counts as done, and the next batch moves on to the following tags; **Start over** brings them back.

With the [Hermes](../../hermes/docs/README.md) plugin on, **Send to Hermes** sits above the answer box in every mode and sends the prompt the copy button would copy, in a "Tag descriptions" session.

> **Frontend analogy:** the same paste-back flow as Bulk tagging, but the "dry run" is a pure function in the page instead of a backend call, since every tag is already in the query cache. Only the save goes to the backend.
