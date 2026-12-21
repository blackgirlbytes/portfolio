# Technical article narration

The local Codex automation checks for a new ElevenLabs billing period on the 22nd of each month. It needs this Mac, the portfolio checkout, a signed-in ElevenLabs plugin in Codex, Node, ffmpeg and ffprobe. It never publishes. Review the recordings before committing.

## Free preview

Run `npm run build` and then `node scripts/narrate-batch.mjs` to list unrecorded technical articles in publication order. The last column is approximate text length, not a credit quote. The source of eligibility is the built technical archive. Essays share the writing directory but are outside the queue.

Run `node scripts/narration.mjs SLUG` to review extracted text. This is a listening edition. It reads article prose, headings and lists, skips fenced code and embedded media, and spells out common initialisms. For the latency article, a special reading covers the diagram, code and selected answers. Check unusual technical terms and visually dependent passages by ear.

## Generation and recovery

Only the explicit `node scripts/narrate-batch.mjs --generate --monthly` step can spend credits in the scheduled workflow. It checks the previous reset timestamp against the live account, reserves each quote before requesting speech, and leaves a 250-credit margin. It uses the lower of the current plan limit and 131,000 credits, including other account usage. Avoid simultaneous generation elsewhere because provider usage can lag.

The local ignored `.narration/` directory contains the budget ledger, job receipts and audio segments. Keep it private and retain it between runs. A missing ledger blocks monthly generation. If interrupted, verify no other batch is running and reconcile pending receipts in ElevenLabs. Never blindly retry an uncertain charge. The manual recovery command `node scripts/narrate-batch.mjs --generate` allows same-period work under the budget cap. It resumes known jobs and skips completed files.

Run `npm run build` again after generation. The export adds a player only where a local narration.mp3 exists. No ElevenLabs credentials or requests are needed for playback. Check the static output and run `node --test tests/*.test.cjs` before publishing.
