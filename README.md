<p align="center">
  <img src="docs/images/bytelink.svg" width="100%" alt="ByteLink. Great idea. No team? Four smiling faces, who design, code, have the idea and fix bugs, join up with you in the middle. A demo with made-up people and events.">
</p>

<h3 align="center">Hackathons are more fun with a team. ByteLink helps students find one, and remember what they learned.</h3>

<h2 align="center"><a href="https://bytelink-mu.vercel.app">Try it now: bytelink-mu.vercel.app</a></h2>

<p align="center">Free, no account, nothing to install.</p>

<p align="center">
  <a href="#play-pick-your-team">Pick your team</a> &nbsp;·&nbsp;
  <a href="#what-you-can-do">What you can do</a> &nbsp;·&nbsp;
  <a href="#run-it">Run it</a> &nbsp;·&nbsp;
  <a href="#good-to-know">Good to know</a>
</p>

You see a poster for a hackathon. You have an idea. Then you read "teams of 2 to 4", and your friends are busy.

ByteLink puts the events, the teams looking for people, and the team's chat in one place.

**It never gives anyone a score. It shows what you've tried, not how good you are.**

![ByteLink's dashboard: upcoming events, skill tasks, and your teams](docs/images/dashboard.png)

## Play: pick your team

Your team has a designer and someone who codes. **One place is left**, and the hackathon is tomorrow. Who gets it?

<details>
<summary>🧑‍💻 <b>"I'm the best coder in college. I'll do it all myself."</b></summary>
<br>

It's 3 a.m. They've rewritten everything, and nobody else knows how it works. Then they fall asleep.

**You have an app, but no one who can explain it.**
</details>

<details>
<summary>🎤 <b>"I can't code. I can find out what people actually need."</b></summary>
<br>

They ask twelve students before lunch. Your idea was wrong. Your second idea is much better.

**You build less, and it's the right thing.** 🎉
</details>

<details>
<summary>🤖 <b>"I'll get AI to write my part. Should I tell the others?"</b></summary>
<br>

**Yes!** In ByteLink, one switch marks a message or file as "AI-assisted". Nobody gets told off. The team just knows what to double-check.
</details>

<details>
<summary>🐣 <b>"It's my first one. I've only tried a few things."</b></summary>
<br>

**So was everybody's, once.** That's why ByteLink lists what you've *tried*, and has no points or rankings to scare you away.
</details>

## What you can do

| | |
|---|---|
| 📅 **Events** | Look through hackathons and workshops, sign up, or make your own. |
| 🤝 **Teams** | Start a team, or ask to join one. |
| 💬 **Team space** | Chat, list your files, keep private reminders, and say when you used AI. |
| 🎯 **Micro-tasks** | Small things to try, like a tidy web page or a faster database search. |
| 🌱 **Skill timeline** | Everything you've tried and joined, in order. |

![A team's page, with chat, members and private reminders](docs/images/team.png)

<details>
<summary><b>See more</b></summary>
<br>

![Three sample events, with their dates, team sizes and skills](docs/images/events.png)

![The skill timeline, showing tasks tried and teams joined](docs/images/timeline.png)
</details>

## Run it

You only need the [website](https://bytelink-mu.vercel.app) to use ByteLink. To run your own copy, you need [Node.js](https://nodejs.org) 20 or newer.

**1. Download it.** On this page click the green **Code** button, then **Download ZIP**. Unzip it.

**2. Open a terminal in that folder.** On Windows, open the unzipped folder that has `README.md` in it, click the address bar, type `powershell` and press Enter.

**3. Type these lines**, one at a time:

```bash
npm ci
npm run dev
```

**4. Open http://localhost:8080** 🎉 Keep the terminal open while you use it.

**Next time**, you only need the last line.

<details>
<summary><b>🩹 Something isn't working</b></summary>
<br>

- **"npm is not recognized":** install Node.js, then open a new terminal.
- **"running scripts is disabled on this system":** type `npm.cmd` instead of `npm`.
- **You want the sample events back:** click **Start over** at the top of any page.
</details>

## Good to know

- **It's a demo.** The people, teams and events are made up, and you can't meet real students here yet.
- **Sample teams always say yes.** Ask to join one and it lets you in after two seconds. Real people would take longer.
- **No account and no password.** It asks what to call you, and that's all.
- **What you add stays in your browser.** Nobody else can see it, and clearing your browser's data removes it.
- **Files aren't uploaded.** The team space only remembers their names.
- **Some settings are previews.** Privacy, notifications and the Collaboration Mirror are marked "coming later".

<details>
<summary><b>For developers</b></summary>
<br>

React, TypeScript, Vite and Tailwind, started in [Lovable](https://lovable.dev). There's no backend: [`src/stores/mockDataStore.ts`](src/stores/mockDataStore.ts) holds the sample data and saves changes in the browser. To make it real, replace that file and [`MockAuthContext.tsx`](src/contexts/MockAuthContext.tsx).

`npm run build` makes the website. Every push to `main` updates the live site. `npm test` runs the tests, and needs Node.js 24 or newer.
</details>

<p align="center"><b>Team Morior Invictus</b></p>
