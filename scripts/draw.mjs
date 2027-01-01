// Draws the pictures of the profile page into ../assets, each once for a dark and once for a light GitHub.
// node scripts/draw.mjs   (it asks GitHub for the numbers through the `gh` command)
// The bots and the colours in art.json come from https://github.com/Wmg20/groot-kit
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const USER = "Wmg20";
const ASSETS = new URL("../assets/", import.meta.url);
const ART = JSON.parse(readFileSync(new URL("art.json", import.meta.url), "utf8"));

const STACK = [
  ["Mobile", "React Native", "Expo"],
  ["Web", "React", "Next.js", "Tailwind CSS", "Material UI"],
  ["Server", "Node.js", "NestJS", "Convex"],
  ["Language", "TypeScript", "JavaScript"],
  ["Tools", "Claude Code plugins", "Turborepo", "GitHub Actions"],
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
const FONT = "ui-monospace,SFMono-Regular,Menlo,Consolas,'DejaVu Sans Mono',monospace";
const safe = (said) => String(said).replace(/[&<>"]/g, (one) => `&#${one.charCodeAt(0)};`);
const text = (x, y, said, size, fill, more = "") => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${more}>${safe(said)}</text>`;
const box = (x, y, wide, tall, fill, more = "") => `<rect x="${x}" y="${y}" width="${wide}" height="${tall}" fill="${fill}" ${more}/>`;
const wideOf = (said, size) => said.length * size * 0.602;
const standing = (body, x, y, scale) => `<g transform="translate(${x} ${y}) scale(${scale})" shape-rendering="crispEdges">${body}</g>`;
const moves = (css) => `<style>@media (prefers-reduced-motion:no-preference){${css}}</style>`;
// A sheet with a thin edge, and a bar with a name on it, as a terminal has.
const sheet = (c, wide, tall, title, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${wide}" height="${tall}" viewBox="0 0 ${wide} ${tall}" font-family="${FONT}">
${box(0.5, 0.5, wide - 1, tall - 1, c.back, `stroke="${c.line}"`)}${title ? `${box(1, 1, wide - 2, 30, c.band)}${text(16, 21, title, 12, c.mute)}${[0, 1, 2].map((n) => box(wide - 26 - n * 15, 12.5, 7, 7, "none", `stroke="${c.ring}"`)).join("")}` : ""}
${body}</svg>\n`;

const pictures = {
  hero: (c) => {
    const said = "Mobile and web apps, and tools for developers";
    const wide = wideOf(said, 15);
    return sheet(c, 840, 230, "~/ved-prakash", [
      text(36, 78, "> whoami", 15, c.accent),
      text(36, 126, "Ved Prakash", 40, c.strong, 'font-weight="700"'),
      text(36, 158, "Senior Software Engineer, Web & Mobile", 17, c.text),
      // The line is typed: a cover in the colour of the sheet moves away, a letter at a time.
      text(36, 196, said, 15, c.mute),
      `<clipPath id="line"><rect x="36" y="176" width="${wide + 16}" height="32"/></clipPath><g clip-path="url(#line)"><g class="type">${box(36, 180, wide + 14, 24, c.back)}${box(37, 183, 9, 17, c.accent, 'class="blink"')}</g></g>`,
      moves(`.type{animation:type 3s steps(${said.length}) 1s both}@keyframes type{from{transform:translateX(0)}to{transform:translateX(${wide + 2}px)}}.blink{animation:blink 1.1s step-end infinite}@keyframes blink{50%{opacity:0}}`),
      `<style>.type{transform:translateX(${wide + 2}px)}</style>`,
      box(590, 196, 214, 2, c.line),
      standing(c.bots.hero, 634, 96, 2.5),
    ].join("\n"));
  },
  stack: (c) => sheet(c, 840, 242, "what I work with", STACK.map(([name, ...those], row) => {
    const y = 48 + row * 37;
    let x = 130;
    return text(24, y + 18, name, 13, c.mute) + those.map((one) => {
      const wide = Math.round(wideOf(one, 13) + 24);
      const drawn = box(x + 0.5, y + 0.5, wide, 27, c.band, `stroke="${c.line}"`) + box(x, y, 3, 28, c.orange) + text(x + 14, y + 18.5, one, 13, c.strong);
      x += wide + 10;
      return drawn;
    }).join("");
  }).join("") + standing(c.bots.stack, 716, 178, 1.2)),
  activity: (c) => {
    const LEVELS = { NONE: 0, FIRST_QUARTILE: 0.35, SECOND_QUARTILE: 0.55, THIRD_QUARTILE: 0.8, FOURTH_QUARTILE: 1 };
    const [left, top, step] = [48, 128, 14.2];
    let month = "";
    let free = 0;
    const marks = calendar.weeks.map(({ contributionDays: days }, week) => {
      const x = left + week * step;
      const now = new Date(`${days[0].date}T00:00:00Z`).toLocaleString("en", { month: "short", timeZone: "UTC" });
      // The first month is often only a few days long: then the next one has the room.
      const next = new Date(`${calendar.weeks[week + 2]?.contributionDays[0].date ?? days[0].date}T00:00:00Z`).toLocaleString("en", { month: "short", timeZone: "UTC" });
      const label = now !== month && (week > 0 || next === now) && week >= free && week < calendar.weeks.length - 1 ? ((free = week + 3), text(x, top + 7 * step + 16, now, 11, c.mute)) : "";
      month = now;
      return label + days.map((day) => {
        const y = top + day.weekday * step;
        return box(x.toFixed(1), y.toFixed(1), 11, 11, c.band) + (LEVELS[day.contributionLevel] ? box(x.toFixed(1), y.toFixed(1), 11, 11, c.orange, `opacity="${LEVELS[day.contributionLevel]}"`) : "");
      }).join("");
    }).join("");
    const far = Math.round(calendar.weeks.length * step - 64 * 0.9 - 3);
    return sheet(c, 840, 262, "the last twelve months", [
      text(24, 62, `${calendar.totalContributions} contributions`, 18, c.strong, 'font-weight="700"'),
      marks,
      box(left, top - 7, Math.round(calendar.weeks.length * step - 3), 2, c.line),
      // The bot walks along the year and back.
      `<g class="year">${standing(c.bots.walk, left, top - 7 - 40 * 0.9, 0.9)}</g>`,
      moves(`.year{animation:year 26s linear infinite alternate}@keyframes year{0%,4%{transform:translateX(0)}96%,100%{transform:translateX(${far}px)}}`),
    ].join("\n"));
  },
  numbers: (c) => {
    const tiles = [[repos.length, "public projects"], [calendar.totalContributions, "contributions in a year"], [user.createdAt.slice(0, 4), "on GitHub since"]];
    return sheet(c, 840, 206, "in numbers", tiles.map(([number, said], n) => {
      const y = 76 + n * 48;
      return text(24, y, number, 28, c.orange, 'font-weight="700"') + text(112, y - 3, said, 13, c.text);
    }).join("") + box(368, 48, 1, 138, c.line) + text(400, 62, "Languages in my public code", 13, c.mute) + languages.map(([name, share], n) => {
      const y = 90 + n * 28;
      const room = 232;
      return text(400, y, name, 13, c.strong) + box(510, y - 10, room, 10, c.band) + box(510, y - 10, Math.max(3, (room * share) / 100).toFixed(1), 10, c.orange) + text(816, y, share < 1 ? "under 1%" : `${Math.round(share)}%`, 13, c.text, 'text-anchor="end"');
    }).join(""));
  },
  ...Object.fromEntries(Object.entries(PROJECTS).map(([key, [name, first, second, made]]) => [`project-${key}`, (c) => sheet(c, 412, 150, "", [
    text(20, 38, name, 18, c.strong, 'font-weight="700"'),
    text(20, 66, first, 13, c.text),
    text(20, 86, second, 13, c.text),
    box(20, 116, 9, 9, c.orange),
    text(38, 125, made, 12, c.mute),
    box(300, 133, 96, 1, c.line),
    standing(c.bots[key], 318, 101, 0.8),
  ].join("\n"))])),
};

mkdirSync(ASSETS, { recursive: true });
for (const [name, draw] of Object.entries(pictures)) for (const theme of ["dark", "light"]) writeFileSync(new URL(`${name}-${theme}.svg`, ASSETS), draw(ART[theme]));
console.log(`${Object.keys(pictures).length * 2} pictures; ${calendar.totalContributions} contributions, ${repos.length} projects`, languages);
