# REALITY BREACH
## Portfolio Experience Design Document (Master Spec v1.0)

> **Project Goal**
>
> Do NOT build a portfolio.
>
> Build an experience that people record, share, and say:
>
> **"How the hell did you build that?"**
>
> The portfolio is secondary.
> Curiosity is the product.

---

# Core Philosophy

This website should never feel like a website.

It should feel like something inside the browser slowly becomes self-aware.

The visitor should constantly ask:

- "Was that intentional?"
- "Did I just imagine that?"
- "Why is the website reacting to me?"
- "Is this scripted?"

The experience should create **uncertainty**, not fear.

Never imitate malware.

Never trick users into believing their computer is actually compromised.

Everything must feel playful, cinematic, and intentional.

---

# Core Story

The website is not loading.

It is waking up.

The visitor accidentally arrived during that awakening.

The website gradually becomes aware of the visitor before finally introducing itself.

The portfolio is simply what exists after reality stabilizes.

---

# Emotional Timeline

## Phase 1

Normal

↓

## Phase 2

Confusion

↓

## Phase 3

Curiosity

↓

## Phase 4

Interaction

↓

## Phase 5

Escalation

↓

## Phase 6

Silence

↓

## Phase 7

Reveal

---

# Design Principles

## DO

Create curiosity.

Reward exploration.

Keep interactions subtle.

Use silence.

Create anticipation.

Animate with purpose.

Every effect must tell part of the story.

---

## DON'T

Don't use:

- Matrix effects
- Hacker aesthetics
- Green terminals
- Glassmorphism
- Floating blobs
- Particle backgrounds
- Typing animations
- Random glitches
- RGB gamer themes
- Fake malware
- Fake browser downloads
- Fake password prompts
- Loud jumpscares

This is NOT a hacker website.

It is a reality distortion experience.

---

# Visual Style

Minimal.

Mostly monochrome.

White.

Black.

Very soft gray.

One accent color only.

The cleaner the interface...

…the more believable the breaches become.

---

# Animation Philosophy

Animations should almost never scream for attention.

Instead they should make visitors question themselves.

Example:

Instead of shaking the screen...

Move it 2 pixels.

Instead of flashing...

Delay a button by 150ms.

Instead of glitching...

Let text quietly rewrite itself.

Subtle > Loud.

---

# USER EXPERIENCE FLOW

---

# PHASE 1

## Arrival

Visitor enters

```
anas.dev
```

Everything feels completely normal.

Minimal loading screen.

Simple spinner.

Nothing suspicious.

Duration:

0.5–1.5 seconds.

---

Then...

The spinner freezes.

---

# PHASE 2

## First Breach

Loading percentage begins moving backwards.

Example:

```
34%

31%

28%

22%

14%

??

...
```

The visitor immediately realizes

"This isn't a bug."

---

Browser tab title changes.

Example sequence:

```
Loading...

Loading...

...

Who are you?

...

Continue.
```

---

Favicon transitions.

Normal logo

↓

Warning icon

↓

Eye icon

↓

Personal logo

Small detail.

Huge impact.

---

# PHASE 3

## Reality Drift

Tiny impossible moments.

Examples:

### Cursor

Cursor moves a few pixels.

Only once.

Enough to create doubt.

---

### Scroll

User scrolls.

Page follows.

Then slightly corrects itself.

Almost like the website resisted.

---

### Button

Continue button slides away.

Only once.

Second attempt succeeds.

---

### Headings

Text quietly changes.

Example:

```
Software Engineer

↓

Builder

↓

Creator

↓

No...

↓

Problem Solver
```

---

### Layout Drift

Entire interface shifts

1–2 pixels.

Returns.

Never explain it.

---

# PHASE 4

## Awareness

Website starts noticing the visitor.

Examples.

---

If user waits.

```
Still here?

Good.
```

---

If user moves mouse rapidly.

```
Relax.

I'm almost ready.
```

---

If user repeatedly clicks.

```
Patience.
```

---

If idle.

```
Thinking?

Me too.
```

---

Never spam.

Maximum:

One message every 15–20 seconds.

---

# PHASE 5

## Recovery

Reality slowly repairs itself.

Loading messages become

```
Restoring Interface...

Recovering Memory...

Repairing Timeline...

Synchronizing...

Reality Stable.
```

Interface gradually becomes cleaner.

Animations become calmer.

Movement disappears.

Silence.

---

# PHASE 6

## Reveal

White screen.

Pause.

Fade in.

```
Hi.

I'm Anas.

I build software people remember.
```

No flashy entrance.

Confidence comes from simplicity.

---

# PHASE 7

## Portfolio

The portfolio now begins.

Navigation should never use normal names.

Instead use

```
Recovered Files

Recovered Projects

Recovered Systems

Recovered Timeline

Recovered Experiments

Recovered Contact
```

Everything supports the story.

---

# Portfolio Sections

## Hero

Minimal.

Strong typography.

No paragraphs.

One sentence.

---

## Projects

Every project feels like recovered software.

Each project opens like restoring an archived system.

Not another card grid.

---

## About

Looks like recovered memories.

Timeline reconstructed from fragments.

Not a resume.

---

## Skills

Don't show percentages.

Don't use bars.

Instead show

Systems mastered.

Languages learned.

Problems solved.

---

# Motion Guidelines

Everything uses easing.

Nothing bounces.

Nothing spins endlessly.

Motion should feel cinematic.

Not playful.

Use pauses.

Silence creates tension.

---

# Sound Design (for Reels)

Very important.

Use:

Keyboard clicks

Low bass

Subtle glitches

Mechanical ambience

Soft static

Heartbeat-like percussion

Silence before reveal

Never use loud meme sounds.

---

# Reel Structure

0–2 sec

Normal browser

↓

2–4 sec

Reality begins breaking

↓

4–8 sec

Website notices visitor

↓

8–12 sec

Recovery begins

↓

12–15 sec

Reveal

↓

15–20 sec

One incredible interaction

↓

End

Portfolio URL

---

# Interaction Rules

Every interaction must satisfy:

1.

Unexpected

2.

Understandable

3.

Story-driven

If it exists only because it looks cool

Delete it.

---

# Technical Stack

Framework

- Next.js (App Router)

UI

- React
- Tailwind CSS

Animation

- Framer Motion

Optional

- GSAP (timeline-only)
- Lenis (smooth scrolling)

State

- Zustand

Icons

- Lucide

Fonts

- Geist
- Inter

Deployment

- Vercel

---

# Performance Goals

Lighthouse

95+

Desktop

60fps

Mobile

60fps

Animation duration

Mostly between

200–700ms

Never overanimate.

---

# Success Metrics

The website is successful if people comment:

- "How did you build this?"
- "I thought my browser broke."
- "This is the coolest portfolio I've seen."
- "I stayed way longer than I expected."

The website failed if comments are:

- "Nice GSAP."
- "Cool animations."
- "Looks like Apple."
- "Looks like every Awwwards site."

---

# Future Expansion (Version 2)

After Version 1 is complete:

Introduce Reality Portals.

Each portal leads to another universe.

Possible universes:

- Windows XP
- Blueprint
- Pixel World
- Notebook
- Laboratory
- Museum
- Game Level
- Operating System

Each world represents one project.

Do NOT build these until Reality Breach itself is exceptional.

---

# Final Design Rule

Whenever adding a feature ask:

"Does this make someone stop scrolling?"

If NO

Delete it.

Not

"Does it look impressive?"

Not

"Can I code it?"

Only

"Would someone send this to a friend?"

If the answer is yes,

build it.

If not,

remove it.

---

# Project Motto

People don't share portfolios.

People share experiences.

Build an experience worth sharing.