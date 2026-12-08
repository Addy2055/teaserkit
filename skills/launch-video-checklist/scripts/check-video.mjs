#!/usr/bin/env node
// Check a finished launch video against what the most-shared AI launch films measure.
//
//   node check-video.mjs film.mp4            # report + pass/fail
//   node check-video.mjs film.mp4 --json     # machine-readable
//   node check-video.mjs film.mp4 --sheet    # also writes film.sheet.jpg (a contact sheet to look at)
//
// Needs ffmpeg and ffprobe on PATH. Works on any MP4 (HyperFrames, Remotion, After Effects, anything).
// Targets come from 74 measured viral launch films: median 30 s, under 10% of the time with nothing
// moving, about 2 hard cuts per 30 s (at most 6), mastered around -14 LUFS with true peak at or below
// -1 dBFS. Method: teaserkit.com/guides/motion-studio. MIT licence.

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { basename } from "node:path";

const argv = process.argv.slice(2);
const file = argv.find((a) => !a.startsWith("--"));
const asJson = argv.includes("--json"), sheet = argv.includes("--sheet");
if (!file || !existsSync(file)) { console.error("usage: node check-video.mjs <film.mp4> [--json] [--sheet]"); process.exit(2); }
for (const bin of ["ffmpeg", "ffprobe"]) if (spawnSync(bin, ["-version"]).status !== 0) { console.error(`${bin} not found on PATH`); process.exit(2); }

// ---- what the file is
const probe = JSON.parse(spawnSync("ffprobe", ["-v", "error", "-print_format", "json", "-show_streams", "-show_format", file], { encoding: "utf8" }).stdout);
const v = probe.streams.find((s) => s.codec_type === "video"), a = probe.streams.find((s) => s.codec_type === "audio");
const duration = Number(probe.format.duration);
const [fn, fd] = (v.avg_frame_rate || v.r_frame_rate).split("/").map(Number);
const fps = fd ? fn / fd : fn;
const W = v.width, H = v.height, aspect = W / H;
const aspectName = Math.abs(aspect - 16 / 9) < 0.02 ? "16:9" : Math.abs(aspect - 9 / 16) < 0.02 ? "9:16" : Math.abs(aspect - 1) < 0.02 ? "1:1" : Math.abs(aspect - 4 / 5) < 0.02 ? "4:5" : aspect.toFixed(2);

// ---- motion: ffmpeg's own detectors, so anyone can reproduce the numbers
// a still = nothing changes for at least 0.5 s (freezedetect, noise 0.002); a hard cut = scene score over 0.3
const ff = (args) => spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...args], { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 }).stderr ?? "";
const cutTimes = [...ff(["-i", file, "-vf", "scale=320:-2,select='gt(scene,0.3)',showinfo", "-an", "-f", "null", "-"]).matchAll(/pts_time:([\d.]+)/g)].map((m) => Number(m[1]));
const cuts = cutTimes.length;
const fr = ff(["-i", file, "-vf", "scale=320:-2,freezedetect=n=0.002:d=0.5", "-an", "-f", "null", "-"]);
const holds = [];
for (const m of fr.matchAll(/freeze_start: ([\d.]+)[\s\S]*?freeze_end: ([\d.]+)/g)) holds.push([Number(m[1]), Number(m[2])]);
const open = fr.match(/freeze_start: ([\d.]+)(?![\s\S]*freeze_end)/); if (open) holds.push([Number(open[1]), duration]);
// the end card may hold (it's meant to be read): judge stillness before the last 2 s
const body = holds.map(([s, e]) => [s, Math.min(e, duration - 2)]).filter(([s, e]) => e > s);
const stillPct = duration > 2 ? (100 * body.reduce((t, [s, e]) => t + e - s, 0)) / (duration - 2) : 0;
const longestStill = body.reduce((m, [s, e]) => Math.max(m, e - s), 0);
const cutsPer30 = duration ? (cuts * 30) / duration : 0;

// ---- loudness (EBU R128)
let lufs = null, tp = null;
if (a) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-map", "a:0", "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const sum = r.slice(r.lastIndexOf("Summary:"));
  lufs = Number((sum.match(/I:\s+(-?[\d.]+) LUFS/) || [])[1]);
  tp = Number((sum.match(/Peak:\s+(-?[\d.]+) dBFS/) || [])[1]);
}

// ---- verdict
const checks = [
  ["Length", `${duration.toFixed(1)} s`, duration >= 10 && duration <= 75, "Viral launch films cluster at 30 s (15 s second). Over ~75 s belongs on your site, not the feed."],
  ["Frame rate", `${fps.toFixed(2)} fps`, fps >= 29.9, "Render at 30 or 60 fps."],
  ["Aspect", `${W}x${H} (${aspectName})`, ["16:9", "9:16", "1:1", "4:5"].includes(aspectName), "16:9 for X/LinkedIn/site; 9:16 for Reels, TikTok, Shorts."],
  ["Nothing moving", `${stillPct.toFixed(1)}% of the film (longest ${longestStill.toFixed(1)} s)`, stillPct <= 10 && longestStill <= 1.5, "Keep under 10%, no hold over ~1.5 s except the end card."],
  ["Hard cuts", `${cuts} (${cutsPer30.toFixed(1)} per 30 s)`, cutsPer30 <= 6, "The best films cut about 2 times per 30 s and change things in place instead."],
  ["Has sound", a ? "yes" : "no", !!a, "89% of the viral films have sound: a song cut to the beat plus small effects."],
];
if (a) {
  checks.push(["Loudness", `${lufs} LUFS`, lufs >= -16 && lufs <= -12, "Master to about -14 LUFS integrated."]);
  checks.push(["True peak", `${tp} dBFS`, tp <= -1, "Keep true peak at or below -1 dBFS."]);
}

if (sheet) {
  const out = file.replace(/\.[^.]+$/, "") + ".sheet.jpg";
  const every = Math.max(duration / 20, 0.5);
  spawnSync("ffmpeg", ["-v", "error", "-y", "-i", file, "-vf", `fps=1/${every},scale=480:-2,tile=5x4:padding=6:color=white`, "-frames:v", "1", out]);
  if (!asJson) console.log(`contact sheet: ${out}`);
}

const passed = checks.filter((c) => c[2]).length;
if (asJson) {
  console.log(JSON.stringify({ file: basename(file), duration, fps, width: W, height: H, aspect: aspectName, stillPct: +stillPct.toFixed(2), longestStill: +longestStill.toFixed(2), cuts, cutTimes: cutTimes.map((t) => +t.toFixed(2)), cutsPer30: +cutsPer30.toFixed(2), audio: !!a, lufs, truePeak: tp, checks: checks.map(([name, value, ok, why]) => ({ name, value, ok, why })), passed, total: checks.length }, null, 2));
} else {
  console.log(`\n${basename(file)}\n`);
  for (const [name, value, ok, why] of checks) console.log(`${ok ? "PASS" : "FAIL"}  ${name.padEnd(15)} ${value}${ok ? "" : `\n      ${why}`}`);
  console.log(`\n${passed}/${checks.length} checks pass. Targets: teaserkit.com/guides/motion-studio\n`);
}
process.exit(passed === checks.length ? 0 : 1);
