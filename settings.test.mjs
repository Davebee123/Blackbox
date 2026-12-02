// The Settings page (view.mjs systemMarkup, nav id 'system'): the player's options; developer tools only with ?dev.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fresh } from './dist/combat.mjs';
import { systemMarkup, rigMarkup } from './dist/view.mjs';

const DEV_ONLY = /coop-card|kills an hour|data-sound=|radio test|class="ticker"|Fight reports|class="fulllog"|data-stab="dev"/;

test('the nav says Settings; the player sees options, never developer tools', () => {
  assert.match(readFileSync(new URL('./dist/index.html', import.meta.url), 'utf8'), /<button data-module="system"[^>]*>Settings<\/button>/);
  const s = fresh();
  for (const tab of ['settings', 'dev']) assert.doesNotMatch(systemMarkup(s, { coop: true, tab }), DEV_ONLY, tab);
  assert.doesNotMatch(systemMarkup(s, { tab: 'dev' }), /data-stab/, 'no tabs without ?dev');
  assert.match(systemMarkup(s, { tab: 'dev' }), /data-volume="music"/, 'and no Dev page: Settings');
  assert.match(systemMarkup(s), /data-volume="music"/);
  assert.match(systemMarkup(s), /data-run="reset game"/);
});

test('every top-bar tab has a tooltip: its name, then what the page holds', () => {
  const html = readFileSync(new URL('./dist/index.html', import.meta.url), 'utf8');
  const tabs = [...html.match(/<nav class="modules"[\s\S]*?<\/nav>/)[0].matchAll(/<button data-module="(\w+)"([^>]*)>([A-Za-z]+)/g)];
  assert.ok(tabs.length >= 10);
  for (const [, id, attrs, label] of tabs) assert.match(attrs, new RegExp(`data-tt="${label}: [A-Z][^"]+\\."`), id);
});

test('with ?dev a Dev tab holds co-op, pace, the sound test, the wire, fight reports and the log', () => {
  const s = fresh();
  assert.match(systemMarkup(s, { dev: true }), /data-stab="dev" aria-selected="false"/);
  assert.doesNotMatch(systemMarkup(s, { dev: true }), /data-sound=|class="fulllog"/, 'not on Settings');
  const html = systemMarkup(s, { dev: true, coop: true, tab: 'dev' });
  for (const re of [/coop-card/, /kills an hour|Not enough play yet/, /data-sound="hit"/, /radio test/, /class="ticker"/, /Fight reports/, /class="fulllog"/]) assert.match(html, re);
});

test('the Rig holds Achievements, Casing (with the window\'s districts) and Terminal; Settings holds none of them', () => {
  assert.match(readFileSync(new URL('./dist/index.html', import.meta.url), 'utf8'), /<button data-module="rig"[^>]*>Rig<\/button>/);
  const s = fresh(), html = systemMarkup(s, { dev: true });
  assert.doesNotMatch(html, /data-stab="(achievements|casing|terminal)"|data-rtab|cs-dist/);
  for (const t of ['achievements', 'casing', 'terminal']) assert.match(rigMarkup(s), new RegExp(`data-rtab="${t}"`));
  assert.match(rigMarkup(s), /data-rtab="achievements" aria-selected="true"/, 'opens on Achievements');
  assert.match(rigMarkup(s, { tab: 'casing', casing: 'window' }), /cs-page[\s\S]*data-run="district sprawl"/);
});

test('Grain: on by default, off by default in the phone layout, and a choice either way overrides that', () => {
  const s = fresh();
  assert.match(systemMarkup(s), /data-run="grain off" checked [^>]*><span>Grain</);
  assert.match(systemMarkup(s, { phone: true }), /data-run="grain on"  [^>]*><span>Grain</);
  s.settings.grain = true;
  assert.match(systemMarkup(s, { phone: true }), /data-run="grain off" checked/);
  s.settings.grain = false;
  assert.match(systemMarkup(s), /data-run="grain on" /);
  s.settings.shell = 'plain';
  assert.match(systemMarkup(s), /data-run="grain on"[^>]* disabled>/, 'no CRT, no grain to switch');
  const css = readFileSync(new URL('./dist/style.css', import.meta.url), 'utf8');
  assert.match(css, /body\.grain-off #crt::after, \[data-form='phone'\] body:not\(\.grain-on\) #crt::after \{ display: none; \}/);
});

test('a setting the device can\'t use stays off it; every switch and button has a tooltip', () => {
  const s = fresh(), desk = systemMarkup(s), phone = systemMarkup(s, { phone: true });
  assert.doesNotMatch(desk, /data-toggle="haptics"/, 'no Vibrate on a desktop');
  assert.match(phone, /data-toggle="haptics"/, 'Vibrate on a phone');
  for (const r of [/data-run="casing /, /data-run="window /]) { assert.match(desk, r); assert.doesNotMatch(phone, r); }
  assert.match(desk, /<label class="set-check[^"]*" title="Tips: /, 'Tips');
  for (const name of ['Master', 'Music', 'Radio', 'Ambience', 'Places', 'Effects']) assert.match(desk, new RegExp(`<div class="vol-row[^"]*" title="${name}: [^"]+" data-tt-kind="Setting"><button type="button" class="vol-mute" data-mute="\\w+" aria-pressed="(true|false)" aria-label="${name} (on|off)" title="${name}: on or off\\."`), name); // a mute key on every row, its tip its own
  for (const name of ['Replay tips', 'Reboot screen', 'Reset game']) assert.match(desk, new RegExp(`title="${name}: [^"]+"[^>]*>${name}<`), name);
  assert.match(desk, /title="Reset game: Wipes your save/);
});

test('one Sound card: a slider a bus, Master first, each switch on its slider\'s row; Radio its own slider', () => {
  const s = fresh(), html = systemMarkup(s), card = html.match(/<section class="card vol-card">[\s\S]*?<\/section>/)[0];
  assert.deepEqual([...card.matchAll(/data-volume="(\w+)"/g)].map((m) => m[1]), ['master', 'music', 'radio', 'ambience', 'places', 'sfx']);
  for (const bus of ['master', 'music', 'radio', 'ambience', 'places', 'sfx']) assert.match(card, new RegExp(`data-mute="${bus}"[^]*?data-volume="${bus}"`), bus);
  assert.match(card, /<div class="vol-row master"/, 'Master leads, over its hairline');
  const options = html.match(/<section class="card settings-card"><h2>Options[\s\S]*?<\/section>/)[0];
  assert.doesNotMatch(options, /data-toggle="sound"|data-run="music |data-run="radio /, 'the switches moved off Options');
  const snd = readFileSync(new URL('./dist/sound.mjs', import.meta.url), 'utf8'), st = readFileSync(new URL('./dist/soundtrack.mjs', import.meta.url), 'utf8'), app = readFileSync(new URL('./dist/app.js', import.meta.url), 'utf8');
  assert.match(snd, /outputOf\(ctx\)\.gain\.value = OUT_GAIN \* vol\.master \/ 0\.8/, 'the Master on the one output');
  assert.match(st, /transmission\(ctx, rad,/, 'the chatter on the Radio bus');
  assert.match(app, /volume: \(\) => V\.volumesOf\(campaign\)\.radio/, "Tune's station on the Radio slider");
});

test('the One card: a muted bus plays at 0; Cues as Sound, Flash and Buzz keys; Flashing beside Motion; the scale to 160%', async () => {
  const { heardVolumes, cuesOf } = await import('./dist/view.mjs');
  const s = fresh();
  s.settings.mute = { places: true };
  assert.equal(heardVolumes(s).places, 0);
  assert.equal(heardVolumes(s).sfx, 0.8);
  assert.deepEqual(cuesOf(fresh()), { sound: true, flash: true, buzz: true });
  const html = systemMarkup(s);
  assert.deepEqual([...html.matchAll(/data-cue-key="(\w+)"/g)].map((m) => m[1]), ['sound', 'flash', 'buzz']);
  assert.match(html, />Motion<\/span><\/label>\s*<label class="set-check" title="Flashing: /);
  assert.match(html, /data-slide="ui scale"[^>]*data-opts="auto 80 90 100 110 125 140 160"/);
});
