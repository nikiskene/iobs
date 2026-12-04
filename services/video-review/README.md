# Video review worker

This server process scans the **immutable movie and thumbnail stored in Supabase**.
It never trusts captions, transcripts or image samples supplied by the app. It
claims one queued job at a time, downloads private media, validates duration and
dimensions with ffprobe, extracts one frame per second with ffmpeg, transcribes
the actual audio, and checks transcript, speaker name, frames and thumbnail with
OpenAI moderation and a structured context/claim review.

A clean result permits the contributor to choose Publish. Flags, factual claims
and uncertainty require an administrator's review. A failed/missing provider,
malformed response or worker crash never grants approval. The database enforces
both moderation and the current speaker consent independently of the app.

Sampling can miss brief visual content. This is assisted moderation, not a
truth detector or a guarantee. A factual claim is flagged for verification;
the model is explicitly forbidden to declare it true or false without sources.
Political/religious opinion, criticism and reporting are not violations by
category. Review decisions include a policy version and movie/thumbnail hashes.

## Run on a private server

Build `Dockerfile` in this directory and supply these **server-only** environment
variables through the hosting provider's secret manager:

- `SUPABASE_URL`: the IOBS project URL.
- `SUPABASE_SERVICE_ROLE_KEY`: server credential; never put it in Swift, Vite,
  a public repository or a client request.
- `OPENAI_API_KEY`: a project API key authorized for moderation, transcription
  and the review model.
- `REVIEW_MODEL`: optional, defaults to `gpt-4.1-mini`.

The image runs as a non-root user and installs ffmpeg/ffprobe. Keep it private;
there is no public HTTP endpoint. Temporary media is deleted after each job.
For a single job, run `node worker.mjs --once`. ffmpeg and ffprobe paths may be
overridden with `FFMPEG_PATH` and `FFPROBE_PATH` for local tests.

A stopped worker leaves submissions private and queued. Hosting this worker is
separate from deploying the Supabase SQL and Edge Functions. Do not describe the
scanner as live until its process, provider credentials and an end-to-end job
have been verified.

Tests: `node tests/video-studio.mjs` verifies database consent, ownership, review,
publication, reporting and festival boundaries. `node tests/video-worker-media.mjs`
requires ffmpeg/ffprobe and checks real frame extraction from a silent fixture.
