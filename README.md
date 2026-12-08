# TeaserKit

**The director for your coding agent's videos.** Ask Claude Code, Codex or Cursor for a launch film,
and TeaserKit makes it look directed instead of generated.

[teaserkit.com](https://teaserkit.com) · [How it compares](https://teaserkit.com/guides/launch-video-tools-for-coding-agents) · [Setup guide](https://teaserkit.com/setup) · [Product Hunt](https://www.producthunt.com/products/teaserkit)

![A coding agent directed this film: the opening of a launch film for SubNuke, made with TeaserKit](media/demo.gif)

> This repository is TeaserKit's public home page: what it does, how to install it, and examples.
> The director itself is a paid product, sold at [teaserkit.com](https://teaserkit.com).

## Free skill: launch video checklist

This repo includes a free Agent Skill anyone can use: the director's checklist TeaserKit runs on every
film. It covers the concept, one style, reading time, stillness, cuts, music, sound on motion,
loudness and on-screen claims, with ffmpeg commands that measure each one. It works with HyperFrames,
Remotion or any video your agent writes as code.

```
npx skills add Addy2055/teaserkit
```

Or copy [`skills/launch-video-checklist`](skills/launch-video-checklist/SKILL.md) into your agent's
skills folder. Then ask your agent to "use the launch video checklist" before building a film and
before its final render.

### Check any launch video in one command

The skill ships a free checker that works on any MP4, however it was made (HyperFrames, Remotion,
After Effects, a screen recorder):

```
node skills/launch-video-checklist/scripts/check-video.mjs film.mp4 --sheet
```

Real output on "Old Light", one of our own films (it fails loudness, so it gets re-mastered):

```
PASS  Length          60.0 s
PASS  Frame rate      60.00 fps
PASS  Aspect          1920x1080 (16:9)
PASS  Nothing moving  5.2% of the film (longest 1.3 s)
PASS  Hard cuts       1 (0.5 per 30 s)
PASS  Has sound       yes
FAIL  Loudness        -16.3 LUFS
      Master to about -14 LUFS integrated.
PASS  True peak       -1.3 dBFS

7/8 checks pass.
```

The targets come from measuring 74 of the most-shared AI launch films: about 30 seconds, under 10% of
the time with nothing moving, about 2 hard cuts per 30 seconds, around -14 LUFS. Needs Node 18+ and ffmpeg.

## What TeaserKit does

Coding agents can already write a video as code, but the result usually looks like every other AI
video: text slides in, the music lands on nothing, and you end up prompting for hours. TeaserKit gives
the agent a director's workflow:

- **Reads your product.** Your repo or site for the real copy, colours, fonts and logo.
- **Picks a concept.** Scores three ideas with a hook and a payoff, and builds the best one.
- **Keeps a style.** One of 11 house styles, held for the whole film.
- **Cuts to real music.** A human-made song, with scene changes on the beat and a sound on every move.
- **Checks before it ships.** Frozen frames, hard cuts, sound landing on motion, loudness, reading time,
  and any number on screen it can't trace to your product.

You get a 1920×1080, 60 fps MP4 in your project, and a 9:16 cut for Reels and TikTok if you ask for one.

## Install

```
irm https://teaserkit.com/install.ps1 | iex          # Windows (PowerShell)
curl -fsSL https://teaserkit.com/install.sh | sh     # macOS and Linux
```

The installer asks for your licence key, adds the `teaserkit` command and sets the director up in every
coding agent on the computer. It brings everything it needs, including the renderer and FFmpeg.

## Use it

In your project:

```
teaserkit init
```

Then ask your agent:

| Agent | What to type |
|---|---|
| Claude Code | `/teaserkit "a 30-second launch film for this product" repo=. project=videos/launch` |
| Codex, Cursor, Antigravity, Gemini CLI, Copilot, Windsurf, OpenCode | `Use the teaserkit skill to make a 30-second launch film for this repo in videos/launch` |

Change it in plain words afterwards ("make scene 3 punchier", "calmer music"). Swapping the song takes
seconds and needs no new render. If you'd rather not use a terminal, the local TeaserKit Studio app
does the same from a link.

## Made with TeaserKit

| | |
|---|---|
| ![SubNuke, "The Receipt": a 30-second spec launch film in the Receipt style](media/subnuke.jpg) | ![Old Light: a 60-second science explainer](media/oldlight.jpg) |
| **SubNuke, "The Receipt"**: 30 s spec launch film | **Old Light**: 60 s science explainer |
| ![The Thread: a 60-second narrated explainer in the Thread style](media/thread.jpg) | |
| **The Thread**: 60 s narrated explainer | Watch them with sound at [teaserkit.com](https://teaserkit.com/#showcase) |

## Price

A one-time purchase with lifetime updates on 3 computers, and a 7-day refund if it doesn't work for you. TeaserKit runs on the AI
plan you already pay for (Claude, ChatGPT, Cursor, Copilot and more), so there are no credits and no
per-video fees. [Current price at teaserkit.com](https://teaserkit.com/#pricing).

## Works with

**Agents:** Claude Code, Codex, Cursor, Antigravity, Gemini CLI, GitHub Copilot, Windsurf, OpenCode
**Systems:** Windows, macOS, Linux

## How it compares

Several free, open-source tools also let a coding agent make video: HyperFrames, Remotion's agent
skills, Videowright, huashu-motion and others. They teach your agent the format, and you direct.
TeaserKit adds the director. There's an honest comparison, including where TeaserKit is weaker, at
[teaserkit.com/guides/launch-video-tools-for-coding-agents](https://teaserkit.com/guides/launch-video-tools-for-coding-agents).

## Guides

Free, measured guides for anyone making launch videos, with or without TeaserKit:

- [10 product launch video examples, and what each one teaches](https://teaserkit.com/guides/launch-video-examples)
- [What makes an AI launch video go viral: 74 films measured](https://teaserkit.com/research/viral-ai-launch-videos)
- [Remotion vs HyperFrames: which one should your agent use?](https://teaserkit.com/guides/remotion-vs-hyperframes)
- [Claude for video editing: the model, the skills, the tools](https://teaserkit.com/guides/claude-video-editing)
- [Music for launch videos: pick it first, cut to it](https://teaserkit.com/guides/launch-video-music)
- [Sound design for motion graphics, measured](https://teaserkit.com/guides/sound-design-for-motion-graphics)
- [The Product Hunt launch video: what to make, how to add it](https://teaserkit.com/guides/product-hunt-launch-video)
- [The best product launch video makers, compared](https://teaserkit.com/guides/launch-video-makers)

## Built on

[HyperFrames](https://github.com/heygen-com/hyperframes) (Apache 2.0), HeyGen's open-source framework
that renders HTML to video.

## Not to be confused with

Other open-source projects on GitHub are also named teaserkit. This one is the paid director at
[teaserkit.com](https://teaserkit.com).

## Help

Questions or problems: reply to your receipt email, or see [teaserkit.com/contact](https://teaserkit.com/contact).
