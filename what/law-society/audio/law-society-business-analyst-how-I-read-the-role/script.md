# Law Society BA role: narration scripts

This folder documents and stores the exact narration audio used by the Law Society of Scotland BA explainer pages.

The page plays the matching MP3 from `beats/` or `qa/` when Voice is on. If a clip is missing or cannot play, it falls back to browser speech synthesis.

## Contents

- `law-society-story-narrations.md` — 15 story narrations, one section per beat.
- `law-society-qa-narrations.md` — 14 prepared Q&A answers.
- `script.csv` — the same 29 narrations with proposed audio filenames and character counts.
- `script.md` — a combined, readable script for review or TTS import.

## Naming

Use lowercase, hyphenated names with no spaces:

- **beats/** are `NN-slug`, where `NN` is the beat number and `slug` matches the rail label. For example, `beats/05-alb.mp3`.
- **qa/** use a short question id. The current page uses `role`, `why`, `act`, `dates`, `first`, `alb`, `complaints`, `abs`, `reqs`, `deliver`, `oversight`, `ask`, `src`, and `who`.

The filenames are listed in `script.csv`. The page tries `.mp3` first, then `.wav`, under those names.

## Script format

Each exported section contains one complete sentence per paragraph. The CSV joins those paragraphs with spaces so each row is the exact text Beards speaks for that narration.

When a narration changes, update the HTML or its saved dashboard edit, re-export both Markdown files, and regenerate `script.csv` and `script.md`.

## Story narrations

### 01 · The role

Hi, I’m Beards! Leandro asked me to walk you through how he reads this role: turning regulatory intent into working requirements.

### 02 · Why

Why does it matter? More independence, stronger protection and faster answers. Those are promises, and promises need processes.

### 03 · Big picture

Here’s the relay: intent, Act, dates, rules, process, systems, day one. Stakeholders run alongside and keep it honest.

### 04 · The Act

First, the raw material. The Act passed in May 2025, after a long road of reviews, consultations and a Bill.

### 05 · Dates

Next, the dates. It’s a staged switch-on, from March 2026 all the way to early 2030 for entity rules.

### 06 · Priorities

The Society chose ALB and complaints first, and parked ABS until 2027. Good analysts ask why.

### 07 · ALB

ALB is the big one: about 1,200 firms regulated as businesses, with rules approved by the Lord President.

### 08 · Complaints

Complaints reform: the Society can start complaints itself, close some early and look at whole firms.

### 09 · Requirements

This is the analyst’s craft: lay out the law, trace each requirement to its source and make it testable.

### 10 · ABS / LLSP

Honestly, the ad mentions ABS but the Society paused it. That’s a great question to raise.

### 11 · Deliverables

Here’s what lands on the table: specs, process maps, options papers, decision logs and traceability.

### 12 · Waves

Zoom out: waves of change overlap, and 2027 is the busy one. Balancing priorities matters.

### 13 · 1 Jul 2027

Zoom into 2027: governance in January, then objectives, reporting, a public register and new powers in July.

### 14 · The loop

My favourite part: the regulator is regulated too, by the Lord President, Parliament, Consumer Scotland and the SLCC.

### 15 · Verdict

Verdict: priorities and dates are clear. Leandro would confirm scope, systems and sign-off. Ask me anything!

## Q&A narrations

### What is the role?

A Business Analyst on the Law Society of Scotland’s Regulatory Transformation Programme: Edinburgh, hybrid, £50,000, reporting to the Head of Regulatory Transformation, matrix working with no line management.

### Why does the change matter?

The Act aims for more independent regulators, stronger public protection, clearer accountability and faster resolution when things go wrong.

### What is the Act?

The Regulation of Legal Services (Scotland) Act 2025, passed on 20 May 2025 after a 2017 review, a 2021 consultation and a Bill introduced in April 2023.

### What are the key dates?

5 Mar 2026: s89. 1 Jul 2026: s48. 1 Jan 2027: new governance. 1 Jul 2027: objectives, reporting, register and suspension powers. Entity regulation is expected in early 2030.

### What goes first?

In September 2025 the Regulatory Committee prioritised ALB entity regulation and complaints reform, and deferred LLSP work for two years.

### What is an ALB?

An Authorised Legal Business. Section 41 requires ALB rules; section 48 allows up to three years to prepare them, with Lord President approval. About 1,200 firms are affected.

### What changes for complaints?

The Society can start complaints without referral to the SLCC, dispose of cases early and act against whole firms. The SLCC gains power to set minimum standards.

### What about ABS / LLSP?

The 2010 Act allows non-solicitor ownership. The Society was authorised in 2021 but deferred the work for two years in September 2025 and plans to return in 2027.

### What do requirements look like?

Each requirement is traced to its source, such as a section of the Act. The IDs in this story are illustrative examples of the shape, not Society documents.

### What does the analyst produce?

Requirements specifications, process maps, options papers, decision logs and traceability records, plus impact assessments and readiness planning.

### Who oversees the Society?

The Lord President can review, censure or direct the regulator. Parliament, Consumer Scotland and the SLCC advisory panel can request reviews, and the SLCC sets minimum standards.

### What would you ask?

How much ABS work lands in year one, which dates apply to complaints reform, which systems are in scope, who signs off requirements and which workstream starts first.

### Where is this from?

The job advert, the Act on legislation.gov.uk with its explanatory notes, and Law Society pages and news (September and December 2026). Check them for the latest.

### Who are you?

I’m Beards, a cut-out puppet guide who blinks, lip-syncs and emotes. Today I read prepared answers on Leandro’s behalf.
