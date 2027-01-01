// Draws the pictures of the profile page into ../assets, each once for a dark and once for a light GitHub.
// node scripts/draw.mjs   (it asks GitHub for the numbers through the `gh` command)
// The bots and the colours in art.json come from https://github.com/Wmg20/groot-kit
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const USER = "Wmg20";
const ASSETS = new URL("../assets/", import.meta.url);
const ART = JSON.parse(readFileSync(new URL("art.json", import.meta.url), "utf8"));

// Where each group stands, its name, and what is in it.
const STACK = [
  [20, 40, "Mobile", "React Native", "Turbo Modules", "Expo"],
  [496, 40, "Native", "Swift", "Kotlin", "Objective-C++"],
  [20, 70, "Web", "React", "Next.js", "Tailwind CSS", "Material UI"],
  [496, 70, "Language", "TypeScript", "JavaScript"],
  [20, 100, "Tools", "Firebase", "Jest", "Xcode", "Android Studio"],
  [496, 100, "State", "Redux", "Redux-Saga"],
];
// When, as what, where, and what was made there.
const WORK = [
  ["Jun 2024 - now", "UI Engineer 2", "Busy Infotech, IndiaMART Group", "Busy Mobile, a React Native app with 100K+ downloads, and a React web app"],
  ["Jan 2023 - Apr 2024", "Frontend Developer", "Capcons Inc.", "Online shop and dashboards, with React and Next.js"],
];
const PROJECTS = {
  "groot-kit": ["Groot Kit", "A design system, a UI kit and a guide", "for building Claude Code plugins", "TypeScript"],
  "career-portal": ["Career Portal", "An app to browse career pages of", "companies, on iOS, Android and web", "React Native, Expo"],
  "Notion-Clone": ["Notion Clone", "A note taking app with an editor,", "pages inside pages and file upload", "Next.js, Convex"],
  "weekday-assignment": ["Job Search", "Job cards with filters, loaded as", "you scroll down the page", "Next.js, Material UI"],
};

// Numbers
const ask = (...args) => JSON.parse(execFileSync("gh", ["api", ...args], { encoding: "utf8" }));
const { data: { user } } = ask("graphql", "-f", `query={user(login:"${USER}"){createdAt
  contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date weekday contributionCount contributionLevel}}}}
  repositories(first:100,ownerAffiliations:OWNER,privacy:PUBLIC,isFork:false){nodes{name languages(first:20){edges{size node{name}}}}}}}`);
const calendar = user.contributionsCollection.contributionCalendar;
const repos = user.repositories.nodes.filter((one) => one.name !== USER);
const sizes = {};
// Web pages and styles are mostly written by build tools, so they are not counted.
for (const { languages } of repos) for (const { size, node } of languages.edges) if (!["HTML", "CSS", "Nix"].includes(node.name)) sizes[node.name] = (sizes[node.name] ?? 0) + size;
const all = Object.values(sizes).reduce((sum, one) => sum + one, 0) || 1;
const languages = Object.entries(sizes).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([name, size]) => [name, (size / all) * 100]);

// Drawing
// Three sizes of text, flat and square, and whole pixels, as in the kit. Orange is for the bot, the prompt and what is counted.
const FONT = "'JetBrains Mono',ui-monospace,Menlo,Consolas,'DejaVu Sans Mono',monospace";
const safe = (said) => String(said).replace(/[&<>"]/g, (one) => `&#${one.charCodeAt(0)};`);
const text = (x, y, said, size, fill, more = "") => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${more}>${safe(said)}</text>`;
const box = (x, y, wide, tall, fill, more = "") => `<rect x="${x}" y="${y}" width="${wide}" height="${tall}" fill="${fill}" ${more}/>`;
const wideOf = (said, size) => said.length * size * 0.602;
const moves = (css) => `<style>@media (prefers-reduced-motion:no-preference){${css}}</style>`;
// Two bots in one picture each need their own names for their parts and moves, or the one would move as the other.
let count = 0;
const own = (body) => {
  const id = `b${++count}-`;
  const frames = [...body.matchAll(/@keyframes ([\w-]+)/g)].map(([, name]) => name);
  const renamed = body
    .replace(/class="([^"]+)"/g, (_, names) => `class="${names.split(" ").map((one) => id + one).join(" ")}"`)
    .replace(/<style>([\s\S]*?)<\/style>/g, (_, css) => `<style>${css
      .replace(/\.([a-zA-Z][\w-]*)/g, `.${id}$1`)
      .replace(/@keyframes ([\w-]+)/g, `@keyframes ${id}$1`)
      .replace(/animation(-name)?:[^;}]+/g, (said) => said.replace(/[a-zA-Z][\w-]*/g, (word) => (frames.includes(word) ? id + word : word)))}</style>`);
  return renamed;
};
const standing = (body, x, y, scale) => `<g transform="translate(${x} ${y}) scale(${scale})" shape-rendering="crispEdges">${own(body)}</g>`;
// A box with a thin edge, and a bar with its name, as a window has. The room below it is a part of the picture, so that the page has
// the same space between all boxes and nothing outside of them.
const GAP = 10;
const sheet = (c, wide, tall, title, body, { page = wide, x = 0 } = {}) => `<svg xmlns="http://www.w3.org/2000/svg" width="${page}" height="${tall + GAP}" viewBox="0 0 ${page} ${tall + GAP}" font-family="${FONT}">
<g transform="translate(${x} 0)">${box(0.5, 0.5, wide - 1, tall - 1, c.back, `stroke="${c.line}"`)}
${title ? `${box(1, 1, wide - 2, 26, c.band)}${box(1, 27, wide - 2, 1, c.line)}${text(20, 18.5, title, 12, c.mute)}${[0, 1, 2].map((n) => box(wide - 27.5 - n * 14, 10.5, 7, 7, "none", `stroke="${c.ring}"`)).join("")}` : ""}
${body}</g></svg>\n`;

const pictures = {
  hero: (c) => {
    const said = "Mobile and web apps, and tools for developers";
    const wide = wideOf(said, 12);
    return sheet(c, 840, 168, "~/ved-prakash", [
      text(20, 56, "> whoami", 12, c.accent),
      text(20, 90, "Ved Prakash", 26, c.strong, 'font-weight="600"'),
      text(20, 114, "React Native & React Developer", 14, c.text),
      // The line is typed: a cover in the colour of the sheet moves away, a letter at a time.
      text(20, 142, said, 12, c.mute),
      `<clipPath id="line"><rect x="20" y="128" width="${wide + 14}" height="22"/></clipPath><g clip-path="url(#line)"><g class="type">${box(20, 129, wide + 12, 20, c.back)}${box(21, 131, 7, 14, c.accent, 'class="blink"')}</g></g>`,
      moves(`.type{animation:type 3s steps(${said.length}) 1s both}@keyframes type{from{transform:translateX(0)}to{transform:translateX(${wide + 2}px)}}.blink{animation:blink 1.1s step-end infinite}@keyframes blink{50%{opacity:0}}`),
      `<style>.type{transform:translateX(${wide + 2}px)}</style>`,
      box(650, 144, 170, 1, c.line),
      standing(c.bots.hero, 680, 84, 1.5),
    ].join("\n"));
  },
  work: (c) => sheet(c, 840, 130, "where I have worked", WORK.map(([when, role, place, made], n) => {
    const y = 51 + n * 46;
    return text(20, y, when, 12, c.mute) + text(184, y, role, 14, c.strong) + text(184 + wideOf(role, 14) + 14, y, place, 12, c.mute) + text(184, y + 18, made, 12, c.text);
  }).join("")),
  stack: (c) => sheet(c, 840, 138, "what I work with", STACK.map(([left, top, name, ...those]) => {
    let x = left + 72;
    return text(left, top + 15.5, name, 12, c.mute) + those.map((one) => {
      const wide = Math.round(wideOf(one, 12) + 20);
      const drawn = box(x + 0.5, top + 0.5, wide, 22, c.band, `stroke="${c.line}"`) + box(x, top, 2, 23, c.orange) + text(x + 11, top + 15.5, one, 12, c.strong);
      x += wide + 8;
      return drawn;
    }).join("");
  }).join("")),
  numbers: (c) => {
    const tiles = [[calendar.totalContributions, "contributions in a year"], [repos.length, "public projects"], [user.createdAt.slice(0, 4), "on GitHub since"]];
    return sheet(c, 840, 118, "in numbers", tiles.map(([number, said], n) => text(20, 51 + n * 25, number, 14, c.orange) + text(72, 51 + n * 25, said, 12, c.text)).join("")
      + box(296, 40, 1, 66, c.line) + text(324, 51, "Languages in my public code", 12, c.mute)
      + languages.slice(0, 2).map(([name, share], n) => {
        const y = 76 + n * 25;
        return text(324, y, name, 12, c.strong) + box(416, y - 9, 344, 9, c.band) + box(416, y - 9, ((344 * share) / 100).toFixed(1), 9, c.orange) + text(820, y, `${Math.max(1, Math.round(share))}%`, 12, c.text, 'text-anchor="end"');
      }).join(""));
  },
  activity: (c) => {
    const LEVELS = { NONE: 0, FIRST_QUARTILE: 0.35, SECOND_QUARTILE: 0.55, THIRD_QUARTILE: 0.8, FOURTH_QUARTILE: 1 };
    const [left, top, step] = [20, 82, 15.15];
    let month = "";
    let free = 0;
    const marks = calendar.weeks.map(({ contributionDays: days }, week) => {
      const x = left + week * step;
      const monthOf = (date) => new Date(`${date}T00:00:00Z`).toLocaleString("en", { month: "short", timeZone: "UTC" });
      const now = monthOf(days[0].date);
      // The first month is often only a few days long: then the next one has the room.
      const next = monthOf(calendar.weeks[week + 2]?.contributionDays[0].date ?? days[0].date);
      const label = now !== month && (week > 0 || next === now) && week >= free && week < calendar.weeks.length - 1 ? ((free = week + 3), text(x, top + 7 * 12 + 15, now, 12, c.mute)) : "";
      month = now;
      return label + days.map((day) => {
        const y = top + day.weekday * 12;
        const at = [x.toFixed(1), y, 12, 9];
        return box(...at, c.band) + (LEVELS[day.contributionLevel] ? box(...at, c.orange, `opacity="${LEVELS[day.contributionLevel]}"`) : "");
      }).join("");
    }).join("");
    const length = Math.round(calendar.weeks.length * step - 3);
    // What the shades mean, in words.
    const shades = text(672, 51, "fewer", 12, c.mute) + [0, 0.35, 0.55, 0.8, 1].map((level, n) => box(716 + n * 14, 42, 12, 9, c.band) + (level ? box(716 + n * 14, 42, 12, 9, c.orange, `opacity="${level}"`) : "")).join("") + text(791, 51, "more", 12, c.mute);
    return sheet(c, 840, 196, "the last twelve months", [
      shades,
      marks,
      box(left, top - 5, length, 1, c.line),
      // The bot peeks over the line with its eyes, pops up for a look, and goes down again. What is under the line is cut off.
      `<clipPath id="over"><rect x="${left}" y="0" width="80" height="${top - 5}"/></clipPath><g clip-path="url(#over)"><g class="peek">${standing(c.bots.peek, left, top - 5 - 40 * 0.75, 0.75)}</g></g>`,
      `<style>.peek{transform:translateY(18px)}</style>`,
      moves(`.peek{animation:peek 7s ease-in-out infinite}@keyframes peek{0%,38%{transform:translateY(18px)}42%{transform:translateY(20px)}47%{transform:translateY(-3px)}50%,84%{transform:translateY(0)}90%,100%{transform:translateY(18px)}}`),
    ].join("\n"));
  },
  // Two cards fill the width of the page.
  ...Object.fromEntries(Object.entries(PROJECTS).map(([key, [name, first, second, made]], n) => [`project-${key}`, (c) =>
    sheet(c, 415, 104, "", [
      text(20, 30, name, 14, c.strong),
      text(20, 51, first, 12, c.text),
      text(20, 67, second, 12, c.text),
      box(20, 81, 7, 7, c.orange),
      text(35, 88.5, made, 12, c.mute),
      box(307, 90, 88, 1, c.line),
      standing(c.bots[key], 330, 60, 0.75),
    ].join("\n"), { page: 420, x: (n % 2) * 5 })])),
};

mkdirSync(ASSETS, { recursive: true });
for (const [name, draw] of Object.entries(pictures)) for (const theme of ["dark", "light"]) writeFileSync(new URL(`${name}-${theme}.svg`, ASSETS), draw(ART[theme]));
console.log(`${Object.keys(pictures).length * 2} pictures; ${calendar.totalContributions} contributions, ${repos.length} projects`, languages);
