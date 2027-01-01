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
  [20, 46, "Mobile", "React Native", "Expo"],
  [500, 46, "Server", "Node.js", "NestJS", "Convex"],
  [20, 78, "Web", "React", "Next.js", "Tailwind CSS", "Material UI"],
  [500, 78, "Language", "TypeScript", "JavaScript"],
  [20, 110, "Tools", "Claude Code plugins", "Turborepo", "GitHub Actions"],
];
const PROJECTS = {
  "groot-kit": ["Groot Kit", "A design system, a UI kit and a guide", "for building Claude Code plugins", "TypeScript"],
  "career-portal": ["Career Portal", "An app to browse career pages of", "companies, on iOS, Android and web", "React Native, Expo"],
  "Notion-Clone": ["Notion Clone", "A note taking app with an editor,", "pages inside pages and file upload", "Next.js, Convex"],
  "weekday-assignment": ["Job Search", "Job cards with filters, loaded as", "you scroll down the page", "Next.js, Material UI"],
};

const ABOUT = [
  "I build mobile and web apps, mostly with React Native, Next.js",
  "and TypeScript. I also like to make tools for other developers.",
];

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
// The rules of the kit: orange is only for the bot, one thing is bold, three sizes of text, flat and square, and whole pixels.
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
// Where a bot lives: a band with a floor, as in the strip of the kit. The bots stand on the floor.
const room = (c, x, y, wide, tall, ...those) => {
  const floor = y + tall - 16;
  return box(x, y, wide, tall, c.band) + box(x, floor, wide, 16, c.line) + box(x, y, 1, tall, c.line) + those.map(([body, at, scale]) => standing(body, x + at, floor + 4 - 40 * scale, scale)).join("");
};
// A box as the kit has it: a thin edge, a bar with its name, and a thicker foot. The room below it is a part of the picture, so
// that the page has the same space between all boxes and nothing outside of them.
const GAP = 10;
const sheet = (c, wide, tall, title, body, { page = wide, x = 0 } = {}) => `<svg xmlns="http://www.w3.org/2000/svg" width="${page}" height="${tall + GAP}" viewBox="0 0 ${page} ${tall + GAP}" font-family="${FONT}">
<g transform="translate(${x} 0)">${box(0.5, 0.5, wide - 1, tall - 1, c.back, `stroke="${c.line}"`)}
${title ? `${box(1, 1, wide - 2, 28, c.band)}${box(1, 29, wide - 2, 1, c.line)}${title}` : ""}
${body}
${box(0, tall - 3, wide, 3, c.line)}</g></svg>\n`;
const named = (c, said) => text(16, 19.5, said, 12, c.mute);

const pictures = {
  hero: (c) => sheet(c, 840, 172, named(c, "Hello"), [
    text(24, 72, "Ved Prakash", 28, c.strong, 'font-weight="600"'),
    text(24, 98, "Senior Software Engineer, Web & Mobile", 14, c.text),
    ...ABOUT.map((line, n) => text(24, 126 + n * 18, line, 12, c.mute)),
    room(c, 600, 30, 239, 139, [c.bots.hero, 72, 1.5]),
  ].join("\n")),
  stack: (c) => sheet(c, 840, 152, named(c, "Stack"), STACK.map(([left, top, name, ...those]) => {
    let x = left + 76;
    return text(left, top + 15.5, name, 12, c.mute) + those.map((one) => {
      const wide = Math.round(wideOf(one, 12) + 18);
      const drawn = box(x, top, wide, 23, c.band) + text(x + 9, top + 15.5, one, 12, c.strong);
      x += wide + 7;
      return drawn;
    }).join("");
  }).join("")),
  activity: (c) => {
    const LEVELS = { NONE: 0, FIRST_QUARTILE: 0.35, SECOND_QUARTILE: 0.55, THIRD_QUARTILE: 0.8, FOURTH_QUARTILE: 1 };
    const [left, top, step] = [20, 118, 15.15];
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
        return box(...at, c.band) + (LEVELS[day.contributionLevel] ? box(...at, c.go, `opacity="${LEVELS[day.contributionLevel]}"`) : "");
      }).join("");
    }).join("");
    const length = Math.round(calendar.weeks.length * step - 3);
    let x = left;
    const facts = [[calendar.totalContributions, "contributions in a year"], [repos.length, "public projects"], ...languages.slice(0, 2).map(([name, share]) => [`${Math.max(1, Math.round(share))}%`, name])].map(([number, said]) => {
      const drawn = text(x, 56, number, 14, c.strong) + text(x + wideOf(String(number), 14) + 7, 56, said, 12, c.text);
      x += wideOf(String(number), 14) + 7 + wideOf(said, 12) + 30;
      return drawn;
    }).join("");
    // What the shades mean, in words.
    const shades = text(672, 56, "fewer", 12, c.mute) + [0, 0.35, 0.55, 0.8, 1].map((level, n) => box(716 + n * 14, 47, 12, 9, c.band) + (level ? box(716 + n * 14, 47, 12, 9, c.go, `opacity="${level}"`) : "")).join("") + text(791, 56, "more", 12, c.mute);
    return sheet(c, 840, 236, named(c, "Activity"), [
      facts,
      shades,
      marks,
      box(left, top - 5, length, 1, c.line),
      // The bot walks along the year and back.
      `<g class="year">${standing(c.bots.walk, left, top - 5 - 40 * 0.75, 0.75)}</g>`,
      moves(`.year{animation:year 60s linear infinite alternate}@keyframes year{0%,4%{transform:translateX(0)}96%,100%{transform:translateX(${Math.round(length - 64 * 0.75)}px)}}`),
    ].join("\n"));
  },
  // Two cards fill the width of the page.
  ...Object.fromEntries(Object.entries(PROJECTS).map(([key, [name, first, second, made]], n) => [`project-${key}`, (c) =>
    sheet(c, 415, 126, text(16, 20, name, 14, c.strong), [
      text(16, 54, first, 12, c.text),
      text(16, 72, second, 12, c.text),
      text(16, 104, made, 12, c.mute),
      room(c, 304, 30, 110, 93, [c.bots[key], 31, 0.75]),
    ].join("\n"), { page: 420, x: (n % 2) * 5 })])),
};

mkdirSync(ASSETS, { recursive: true });
for (const [name, draw] of Object.entries(pictures)) for (const theme of ["dark", "light"]) writeFileSync(new URL(`${name}-${theme}.svg`, ASSETS), draw(ART[theme]));
console.log(`${Object.keys(pictures).length * 2} pictures; ${calendar.totalContributions} contributions, ${repos.length} projects`, languages);
