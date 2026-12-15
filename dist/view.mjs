// Markup builders. Pure functions of state; they never change it.
import { isLandlord, LANDLORD, residentMove, shufflePair, shuffleOn, infectedKey, guardUp, nitroOn, silencedNow, brokenOf } from './landlord.mjs';
import { chipTheme } from './chipfx.mjs'; // a part's themed chips (docs/ui.md The fight board)
import { brewMarkup } from './brews.mjs'; // an armed skill's brew, on its key
import { masteryLine, thresholdsOf } from './mastery.mjs';
const ROMAN = ['', 'I', 'II', 'III'];
import { spriteHtml } from './daemon-sprites.mjs';
import { componentsOf } from './salvage.mjs';
import { entries as codexEntries } from './codex.mjs';
import { glyph } from './glyphs.mjs';
import { statusChips, partStatuses } from './part-status.mjs';
import { TELL_ICON } from './recap.mjs';
import { actInfo, actBar, RENT, unhit } from './acts.mjs';
import { robinOpen, robinIn, dozer, NATIVE } from './nativeacts.mjs';
import { FB, BUYER, nextBuyer, insuredAt, dumpOf, topFrame, canCall, frames, leakOf, depthOf, pendingOf, tradeOf, voteOf, forkOf, nodesOf, camerasOf, hatchers, parentOf, leverLeft, rollTo } from './floorbosses.mjs';
import { glyphMarkup } from './protocol-glyphs.mjs';
import { isLive, liveCount, memoryCap, memoryCost, joinCost, MEMORY } from './memory.mjs';
// The server whose Connect is waiting on a yes (app.js): its card shows the memory it takes.
let memAsk = null;
export const setMemAsk = (id) => { memAsk = id; };
import { WARES, WARE_IDS, CONDITIONS, HUB_CONDITION, quote, priceOf, travelMs, transfersOf, orderQuote, orderMax } from './market.mjs';
import { tickerAt, tickerTip, tickerKind, minutesLeft, orderTip, PAYERS, wanted, REACT } from './ticker.mjs';
import { cardIcon, condIcon } from './ticker-icons.mjs';
// The market's open order ticket (app.js): { f, w, side, n }.
let order = null;
export const setOrder = (o) => { order = o; };
import { PIECES, PARTS, pieceState, isFactionPiece, pendingClaims, appraisedOf, cleanStacks } from './faction-gear.mjs';
import { keptReceipts, receiptLine, STAMPS, STAMP_ORDER, RECEIPT, tallyOf, sumText } from './receipts.mjs';
import { SUPPLY, supplyOf } from './supply.mjs';
import { FACTIONS as FX, FACTION_IDS, rep, repTier, REP_TIERS, RIPPLE, hubsOf, hubOf, hubFound, metFaction, hubTraceOf, commissionOf, stanceLine, STANCE } from './factions.mjs';
import { GLYPHS } from './glyphs.mjs';
import { SKILL_TEXT } from './lore.mjs';
import { ruleHtml } from './ruletext.mjs';
import { postsOf, sizeOf as serverSize, PROGRAMS, programsOn, shopCodebases } from './sockets.mjs';
import { SPECIALS, specialsOf, leaningOf } from './specials.mjs';
import { LEANINGS, leanShown } from './leanings.mjs';
import { ABILITIES, CONFIG, FAMILIES, MUTATIONS, TICKER, QUIRKS, DAEMONS, STRAINS, GUARDS, BOSSES, STRAIN_NATIVE, DAEMON_BANDS, bandDaemons, daemonWhen, daemonBand, FLOORS, bandOf, floorOfLayer } from './data.mjs';
import { GENES, CATS, AXES, CLASHES } from './genes.mjs';
import { AUTHORS } from './authors.mjs';
import { PUZZLES } from './puzzles.mjs';
import * as UI from './uiscale.mjs';
import * as GX from './graphics.mjs';
import { chipOf, virusGenes, scannedDeep, scannedRead, packedChip, packsGene } from './genome.mjs';
import { mastered, RESEARCH, TIER } from './research.mjs';
import { SFX, levelOf as sfxLevel } from './screenfx.mjs';
import { currentLocation, takeable, takenOf, liveSpawns, zoneRooms, signalNow, zoneSpawns, TRACE } from './run.mjs';
import { ROGUE, rogueSpawns, rogueRooms, relockLeft, FARM_UNIQUES } from './rogue.mjs';
import { eventsAt, eventsOf, eventText, eventMinutes, CARDS as EVENT_CARDS, HUNT, shockOf, flickerOf, hopLeft, feudShare } from './events.mjs';
import { eventCard, leakCard, toldCard, darknetCard, EVENT_ICON, FAM_GLYPH, blipSvg } from './event-cards.mjs';
import { matesOf, mateUp, mateSignal } from './crew.mjs';
import { momentumCap } from './classes/breaker.mjs';
import { online, listed, inSprawl, whereText, simOn, peopleOn, friends, profileOf } from './presence.mjs';
import { pingsMarkup } from './pings.mjs';
import { runnerRail, runnerMark, runnerCard, runnersMap, runnersList } from './runners-view.mjs';
import { consortiumOf, isGround, sizeOf, tiersOf, nextTier as nextConTier, serversOf, memberServers, memberLevel, CONSORTIUM, rebooting, alertsOf, tiersOf as conTiers } from './consortium.mjs';
import { FACTIONS, MAIL, TIERS, openContracts, doneContracts, offers as mailOffers, findJob, heldCount, boardOpen, tierIndex, standing, tierOf, nextTier, retainer, retainerWith, unread, SLAYER, title as contractTitle, progress as contractProgress, placeOf, levelOf as contractLevel, rewardLine, ready as contractReady, nextPayIn, xpOf, repOf, jobGiver } from './mail.mjs';
import { commsOf } from './comms.mjs';
import { shopOf, chaseItem, blockOf, SHOP, sellable, sellPrice } from './store.mjs';
import { shownHidden, flagged as hiddenFlagged, items as kitOf, HIDDEN, leadOf, connectedTo, viaName } from './hidden.mjs';
import { floorsOf, graphOf, locAt, hiddenAt, exitOpen, floorOfSlot, floorName, FLOOR, canDescend, waypointOf, holderOf } from './floors.mjs';
import { ROOT, ROOT_RULES, rootOf, rootProgress, procOf, freeOfMemory } from './root.mjs';
import { situationOf } from './situations.mjs';
import { SETS, setOf, setCard, activeSets, piecesOf, greenOf, sourceText, seesRare, tierLine, rebaseLevel, rebasedStats, SET_PITY, SET_LOOT, SET_EVENT } from './sets.mjs';
import { earnedOf, cellsOf, pinsOf, PIN_MAX } from './earned.mjs';
import { logGo, homeOfUnique } from './collection.mjs';
import { tellTip, gearLive, cycleGear, gearOnParts, partTip, partCue, partRead, partLinks, lockOf, wardOf, GEAR_ICON, DAMPED, answerLine, helperPlan, beatCopy } from './fightread.mjs';
import { crossBy, BOSS_RULES, TICKS } from './interrupt.mjs';
import { programMarkup, progNow, progTarget, progText, progMove, progOnPart, progExc, progFight, progTag, progTest, progStrip, progYou, progHud } from './routines-view.mjs';
import { unlocked as routinesOpen, LOCKED as ROUTINES_LOCKED } from './routines.mjs';
import { bodyTags, AUTHOR_FAMILIES, familyName } from './families.mjs';
import { heatOf } from './parts.mjs';
import { chipRate, leavesIn, LEAVE_MS, fighting, fmtLeft, bountyOf, tellOf, quirkLine, labelOf, sendersOf, senderGrade, sendsAt, streakOf, streakMult, STREAK, daemonChance, SCOUTED, KINDS as INV_KINDS, scoutedLine, sendTop } from './invasion.mjs';
import { wornLevel, lasting, reqLevel, meetsReq, shownRarity, RULES, LOOT, SLOTS, BASES, STATS, GROUPS, RARITIES, RARITY_ORDER, ZERO_DAYS, STASH_CAP, OVERFLOW_CAP, PROTOCOL_SLOTS, SERVICES, MATERIALS, statLine, itemLabel, fmtStat, sideStats, SLOT_KINDS, groupOf, codeOf, uniqueItem, seeded, IMPLICITS, rarityName, CHASE_LINE, goodYellow } from './gear.mjs';
import { raidIntents, raidMarks, raidOf, attackTarget } from './raid.mjs';
import { EMBLEMS } from './class-emblems.mjs';
import { heldOf as heldWarm, ladderHtml, WARM } from './visit.mjs';
const WARM_MAX = WARM.max;
import { ARCHETYPES, CANTRIPS, EDGE, SYNC, STATUSES, LOADOUT, TREE, SERVER, SKILLS, xpToNext, unlockLevel, power, SUBS, SUBCLASS, skillOrder, barSlots, isRunSkill } from './data.mjs';
import { fxCooldownOf, hotStrain, HOT, freshCap, freshReady, XP_KINDS, cooldownOf, subOf, subPicked, kitTalent, specRule, skillBase, knowsPart, codexKey, previewDamage, ignoresArmor, armorTakes, parse, blocked, attackAmount, drawingFire, momentumStacks, momentumBonus, turboOn, topUpCost, UNIQUES, bossChance, listenBoost, effectLine, implicitText, paceOf, keyMap, barKeys, classOf, CANTRIP_IDS, hackerOf, hackerLevel, classTrial, trialCarry, scrapYield, nextUnlock, serverLevel, serverClass, daemonSlots, procOpen, slottedDaemons, daemonNext, loaded, loadedOn, slotCount, maxSignal, materialsOf, gearStat, critChance, critMultiplier, missChance, enemyMissChance, defense, powerOf, levelGap, zeroDay, rootkitReady, freeSlot, rigOf, stashItem, knownSkills, equippedSkills, cycleLength, familyInfo, defender, healCap, active, alive, virusIntegrity, armorLeft, intents, patches, readyIn, timersHidden, part, daemonLevel, packed, capOf, asleep, frozenNow, placeBar, BAR_KEYS } from './combat.mjs';
import { portraitMarkup } from './portraits.mjs';
import { sigOf, named, lairOf, intelOf, knowsStrain, knowsEvent, knowsRich, nameOf, NETWORK, nativeChance, homeName, isNative, whoLabel, homeOf, netSeedOf, knownNets, NATIVE_POOL, awayChance } from './network.mjs';
import { guardSetChance, lairChance, bossOdds, presetsOf, presetKeys, followOf, spikeName, spikeWord, said, mutated, capstonePoints, capPickOf, capState, freeTiers, blastOf, livingParts, keptItem, setChance, overflowHeld, makeRoomPick } from './combat.mjs';
import { tripwireOf, zipOf, heldOf } from './order.mjs';
import { youMarks, junkKey } from './mechanics.mjs';
import { cantripsOf, spikeOf, TELL, lifted, own, lift, line, daemonN } from './data.mjs';
import { lastFloor } from './data.mjs';
import { DEMO, LINKS, version, PLAY_DATA_TIP } from './demo.mjs';
import { usable, hooks, meterOf, meterNow, meterCost, meterBase, scaled, chainDone, chainsUnderway } from './combat.mjs';
import { METER } from './data.mjs';
import { EXE } from './exe.mjs';
import { sigintWindows, sigintCharges, plannedTells } from './tells.mjs';
import { daemonText } from './daemons.mjs';
import { ROOMS as ROOMS_FP, KIND_OF, KINDS as KINDS_FP, offlineLeft } from './floorplan.mjs'; // a server card's respawn timers, its type's rule
import { rivalP } from './rivals.mjs';
import { threadRows, threadReader, tempNodes, tempNodeSvg, tempCard, serverMarkSvg, transitNodes, transitSvg } from './threads-view.mjs';
import { siteNodes, siteNodeSvg, siteCard, siteRows } from './sites-view.mjs';
import { arcRows, arcReader } from './arcs-view.mjs';
import { pathOf } from './arcs.mjs';
import { threadById, serverMarks } from './threads.mjs';
import { tipOf, postFound } from './scanner.mjs';
import { POST, postNodeSvg, postNodeSub, postCard } from './scanner-view.mjs';
import { skillsTabMarkup } from './skills-view.mjs';
import { achievementsMarkup } from './achievements-view.mjs';
import { casingPageMarkup } from './casing-view.mjs';
import { terminalPageMarkup } from './terminal-view.mjs';
import { housePageMarkup } from './house-view.mjs';
import { objectiveText, objectiveTip, backupAims } from './objectives.mjs';
import { pointsOf, rigNew } from './achievements.mjs';
import { goalsOf } from './goals.mjs';
import { FINISH, finishOf } from './finish.mjs';
import { flowSvg } from './flowfx.mjs';
import { ORPHAN_TIP, TABLE, countOf, bandOf as tableBand, tableRows, tableMoves } from './table.mjs';
export { toolkitMarkup, subPromptDue } from './skills-view.mjs';

// WoW-style level colors: how an enemy's level compares with yours.
export const conClass = (gap) => (gap >= 5 ? 'con-red' : gap >= 3 ? 'con-orange' : gap >= -2 ? 'con-yellow' : gap > -10 ? 'con-green' : 'con-gray');
// A short code for an attack when its name won't fit (Surge → SRG, Encrypt → ENC): never an ellipsis.
// Name and effect together too wide for a narrow cell: show the code instead of clipping the name.
const longChip = (i) => i.name.length > 6 || i.name.length + String(effectLabel(i)).length > 14;
export const attackCode = (name = '') => (name[0] + name.slice(1).replace(/[aeiou\s'-]/gi, '')).slice(0, 3).toUpperCase();
export const levelTag = (s, level, label = `Level ${level}`) => `<b class="${conClass(level - hackerLevel(s))}" title="${level > hackerLevel(s) ? `${level - hackerLevel(s)} levels above you` : level < hackerLevel(s) ? `${hackerLevel(s) - level} levels below you` : 'your level'}">${label}</b>`;
// Skill text with this level's numbers: your own line (data.mjs own) on damage, shields and burns; heals keep half the
// level line and the lift (CONFIG.healLevel), times Restore; gear Damage and Payload add their share to every burn tick and helper hit.
export function scaledText(s, id, text, arch = null) {
  const a = ABILITIES[id];
  const L = hackerLevel(s, arch || undefined), k = arch ? own(L) : powerOf(s);
  const kHeal = lift(L) * (1 + (line(L) - 1) * CONFIG.healLevel) * (1 + gearStat(s, 'restore') / 100);
  const kDot = k, pay = gearStat(s, 'payload') / CONFIG.dotRef + gearStat(s, 'damage') / CONFIG.tickRef; // per point of tick (combat.mjs gearTick)
  if (!a || !text || (k === 1 && kHeal === 1 && kDot === 1 && !pay)) return text;
  const healing = a.verb === 'heal' || id === 'patch';
  const factor = { heal: kHeal, drain: kHeal, tick: healing ? kHeal : kDot, helper: kDot }, plus = { tick: healing ? 0 : pay, helper: pay }; // gear's share on each tick and helper hit (combat.mjs gearTick)
  // a.scales: the extra numbers a subclass skill writes in its text (dist/classes), as fields to scale.
  const nums = ['damage', 'heal', 'shield', 'tick', 'helper', 'all', 'cap', 'floor', ...(a.scales || [])].map((f) => [a[f], factor[f] ?? k, (plus[f] || 0) * a[f]]).filter(([n]) => typeof n === 'number' && n > 1);
  if (id === 'counter') nums.push([SKILLS.fixedCounter, k, 0]);
  if (id === 'hook') nums.push([SKILLS.hooked, k, 0]);
  let out = text;
  const seen = new Set();
  for (const [n, f, add] of nums) if (!seen.has(n) && seen.add(n)) out = out.replace(new RegExp(`(^|[^\\d.×])${n}(?![\\d%]| cycles)`, 'g'), (m, pre) => `${pre}${Math.max(1, Math.round(n * f + add))}`); // not a count of cycles (Heartbeat: 4 a cycle for 4 cycles)
  return out;
}

// A strain's name (its rule on hover) and its live state: keystrokes logged, asleep.
function strainTags(s, v) {
  const ice = GUARDS[v.family]?.ice && GUARDS[v.family];
  if (ice) return ` <span class="tag tag-strain" data-strain="${v.family}" title="${esc(`${ice.name}: ICE. ${ice.rule}${answerLine(ice.answer)}`)}">${esc(ice.name)} ICE</span>`;
  const st = v.strain && STRAINS[v.strain];
  if (!st) return '';
  const e = s.encounter;
  const logger = v.parts.find((p) => p.syncOnly && p.integrity > 0);
  const fighting = e?.phase === 'active';
  const shade = v.parts.find((p) => p.phase && p.integrity > 0);
  const live = logger && fighting ? ` · ${e.keylog || 0}/3 logged` : v.dormant ? ' · asleep' : shade && fighting ? (e.cycle % 2 ? ' · out of phase' : ' · in phase') : '';
  const hot = logger && (e?.keylog || 0) >= 2;
  return ` <span class="tag tag-strain${hot ? ' hot' : ''}" data-strain="${v.strain}" title="${esc(`${st.name}: ${familyInfo(v.family).name} strain. ${st.rule}${answerLine(st.answer)}`)}">${esc(st.name)}${live}</span>`;
}
export const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const ICON = { damage: 'server', encrypt: 'event-lock', scramble: 'scan', replicate: 'mutation', heal: 'shell-shield', mirror: 'interrupt', reboot: 'pulse-node', deliver: 'loot', unpack: 'mutation', redeploy: 'pulse-node', raise: 'pulse-node', blowout: 'event-warning', fuse: 'event-warning', buffer: 'shell-shield', thaw: 'event-warning', boot: 'pulse-node', silence: 'event-lock', guard: 'shell-shield', infect: 'injector', haste: 'overload', reimage: 'pulse-node' };
const icon = (name) => `style="--icon:url('ui/icons/${name}.svg')"`;
const effectLabel = (i) => (i.effect === 'damage' ? `−${i.amount}` : i.effect === 'fuse' || i.effect === 'blowout' ? `−${i.amount}` : i.effect === 'raise' ? '+zombie' : i.effect === 'buffer' ? `+${i.amount}` : i.effect === 'thaw' ? 'joins' : i.effect === 'boot' || i.effect === 'reimage' ? `${i.amount} hp` : i.effect === 'silence' ? `${i.amount} cyc` : i.effect === 'guard' ? `−${i.amount}%` : i.effect === 'infect' ? 'key' : i.effect === 'haste' ? `+${i.amount}%` : (i.hit ? `−${i.hit} · ` : '') + (i.effect === 'encrypt' ? `+${i.amount}` : i.effect === 'scramble' ? `${i.amount} cyc` : i.effect === 'heal' ? `+${i.amount} hp` : i.effect === 'mirror' ? `${i.amount}% back` : i.effect === 'reboot' || i.effect === 'redeploy' ? `${i.amount} hp` : i.effect === 'deliver' ? '+box' : i.effect === 'unpack' ? `${i.amount} drop` : '+frag'));
const TARGETS = { damage: 'Integrity', encrypt: 'damage every cycle, stacking, until it breaks', scramble: 'your attacks may hit you', replicate: 'spawns a fragment', heal: 'to its most damaged part', mirror: 'your command at one part goes to the part it points at', reboot: 'comes back, unless its twin is broken first', deliver: 'a Package on the board', unpack: 'two Droppers', redeploy: 'the Courier comes back, unless the Loader is broken first', raise: 'a broken Zombie comes back at full, unless the C&C is broken first', blowout: 'it burns out and hits you, unless you break it first', thaw: 'it thaws at the end of this cycle and joins the fight', boot: 'it boots with the signature\'s attack, unless you break it first', silence: 'every skill but key 1 offline', guard: 'every part takes less, and your hits on the others bounce', infect: 'your last skill hurts you when used', haste: 'the other parts hit harder and sooner', reimage: 'a broken part comes back' };
let runMode = false;
const effectTarget = new Proxy(TARGETS, { get: (t, k) => (k === 'damage' && runMode ? 'Integrity' : t[k]) });

// Armor chits on a part: filled = still there, hollow = broken.
// breaking: chits this cycle's hits will break (the forecast); they blink, like the white slices.
// The leaning's pay on a part, the cycle just played (leanings.mjs leanShown): a filled amber tag, its icon and number.
function leanTag(s, p) {
  const n = leanShown(s.encounter)?.[p.id], x = n && LEANINGS[s.encounter.leaning.id];
  return x ? `<span class="tag tag-lean" title="${esc(`${x.name}: Server leaning.\n${x.rule}\n▸ ${x.paid === 'signal' ? `It kept ${n} Integrity last cycle.` : `It added ${n} damage last cycle.`}`)}">${glyph(x.glyph)}${x.paid === 'signal' ? '' : '+'}${n}</span>` : '';
}
export function chitsMarkup(p, breaking = 0) {
  if (!p.maxArmor) return '';
  const going = Math.min(breaking, p.armor);
  return `<span class="chits" title="Armor: ${p.armor} of ${p.maxArmor}.${going ? ` ${going} breaks this cycle.` : ''} A hit on armor does no damage and breaks one ◆. Hits that ignore armor go through.">${'◆'.repeat(p.armor - going)}${going ? `<b class="going">${'◆'.repeat(going)}</b>` : ''}<i>${'◇'.repeat(p.maxArmor - p.armor)}</i></span>`;
}
const VEIL_NOTE = 'Veiled: Hides its timers while it wears ◆.\n▸ Strip its ◆, or Tag it to see its timer.';
const hiddenNote = (s) => {
  const e = s.encounter;
  return VEIL_NOTE;
};

export function headMarkup(s) {
  const e = s.encounter, v = e.virus;
  const m = v.mutation ? MUTATIONS[v.mutation] : null;
  const weak = v.weakKnown ? part(s, v.weakPoint) : null;
  const status = e.phase === 'active' ? (e.paused ? '<span class="tag">Paused</span>' : '') : `<span class="tag ${e.phase === 'crashed' ? 'hot' : ''}">${esc(e.phase === 'alert' ? 'Not engaged' : e.phase)}</span>`;
  return `<h1>${esc(v.name)}${byline(v)}</h1>
    <span class="meta">${levelTag(s, v.level)} ${esc(familyInfo(v.family).name)}${e.mode === 'run' ? ' · on a run' : ''}</span>
    <span class="tag" title="What this family goes after">threatens ${esc(v.threatens)}</span>
    ${m ? `<span class="tag" title="${esc(m.rule)}">${esc(m.name)}</span>` : ''}
    ${weak ? `<span class="tag you">weak point: ${esc(weak.name)}</span>` : ''}
    ${status}
    ${m ? `<p class="mutation-rule">${esc(m.name)}: ${esc(m.rule)}</p>` : ''}`;
}

export function barMarkup(s) {
  const e = s.encounter, hp = virusIntegrity(s);
  const pct = hp.max ? (hp.current / hp.max) * 100 : 0;
  const armor = armorLeft(s);
  return `<div class="bar-top"><strong>Virus Integrity</strong><span>${hp.current} / ${hp.max}</span></div>
    <div class="bigbar" role="progressbar" aria-label="Virus Integrity" aria-valuemin="0" aria-valuemax="${hp.max}" aria-valuenow="${hp.current}"><span style="width:${pct}%"></span></div>
    <p class="clock-line">armor ${armor.current}/${armor.max} ◆ · cycle ${e.cycle}</p>`;
}

export function partsMarkup(s, selected) {
  const e = s.encounter;
  runMode = e.mode === 'run';
  const nowSources = new Set(intents(s, 1).filter((i) => !i.hidden).map((i) => i.source));
  const hidden = timersHidden(s);
  return e.virus.parts
    .map((p) => {
      const broken = !alive(p);
      const tags = [];
      if (broken) tags.push('<span class="tag dim">broken</span>');
      else {
        if (p.maxArmor) tags.push(chitsMarkup(p));
        if (p.exposedUntil >= e.cycle) tags.push(`<span class="tag you" title="+50% damage">exposed ${p.exposedUntil - e.cycle + 1}</span>`);
        if (e.virus.weakKnown && e.virus.weakPoint === p.id) tags.push('<span class="tag you" data-tt-kind="Status" title="Weak: It takes 50% more damage for the rest of the fight.">weak</span>');
        if (p.boosted) tags.push('<span class="tag hot" title="Reactive: Its next attack is 50% stronger.">reactive</span>');
      }
      const does = p.attack
        ? `${esc(p.attack.name)} ${effectLabel({ ...p.attack })} ${effectTarget[p.attack.effect]}${timersHidden(s, p) ? '' : ` · every ${p.attack.interval}`}`
        : '';
      const pct = (p.integrity / p.max) * 100;
      const dmg = previewDamage(s, 'spike', p);
      return `<button type="button" class="part ${broken ? 'broken' : ''} ${selected === p.id ? 'selected' : ''} ${nowSources.has(p.id) ? 'now' : ''}" data-target="${esc(p.id)}" ${broken || !active(s) ? 'disabled' : ''} title="${broken ? 'Broken' : `Target ${esc(p.name)}: ${esc(spikeName(s))} deals ${dmg}`}">
        <span class="part-top"><span class="part-name">${esc(p.name)}</span><span class="part-hp">${p.integrity}/${p.max}</span></span>
        <span class="part-bar"><span style="width:${pct}%"></span></span>
        <span class="part-does">${does}</span>
        <span class="part-tags">${tags.join('')}</span>
      </button>`;
    })
    .join('');
}

function youChip(s) {
  const e = s.encounter;
  if (e.queue) return `<div class="intent mine"><b>You:</b> ${esc(e.queue.text)}</div>`;
  if (e.lastAttack) return `<div class="intent mine" title="Nothing typed: you ${esc(spikeName(s))} the last part you hit"><b>You:</b> ${esc(said(s, e.lastAttack))} <small>auto</small></div>`;
  return '<div class="intent mine"><b>You:</b>&nbsp;nothing queued <small>pick a target</small></div>';
}

export function timelineMarkup(s) {
  const e = s.encounter;
  runMode = e.mode === 'run';
  if (!active(s)) return `<p class="quiet" style="grid-column:1/-1">${e.phase === 'alert' ? 'Type engage to start the fight.' : 'The fight is over.'}</p>`;
  const list = intents(s, 4);
  const hidden = timersHidden(s);
  const remaining = Math.max(0, (CONFIG.cycleMs - e.elapsedMs) / 1000);
  const cols = [0, 1, 2, 3].map((c) => {
    const items = hidden ? [] : list.filter((i) => i.col === c);
    const chips = items
      .map((i) => `<div class="intent ${c === 0 ? 'now' : c === 1 ? 'next' : ''}${i.held ? ' held' : ''}" title="${esc(i.name)} from ${esc(part(s, i.source)?.name)}: ${effectLabel(i)} ${effectTarget[i.effect]}${heldTip(i)}"><span class="ico" ${icon(ICON[i.effect])}></span>${heldMark(i)}<b${longChip(i) ? ' class="long"' : ''}>${esc(i.name)}</b><i class="code${longChip(i) ? ' long' : ''}">${esc(attackCode(i.name))}</i><small>${effectLabel(i)}</small></div>`)
      .join('');
    const quiet = !hidden && !items.length ? `<span class="quiet">${runMode ? 'quiet' : 'quiet · trace lands'}</span>` : '';
    const head = c === 0
      ? `<div class="tcol-head"><span>Now</span><span class="countdown" id="countdown">${e.paused ? 'II' : remaining.toFixed(1)}</span></div><div class="cyclebar"><span id="cyclebar" style="transform:scaleX(${e.elapsedMs / CONFIG.cycleMs})"></span></div>${youChip(s)}`
      : `<div class="tcol-head"><span>+${c}</span></div>`;
    return `<div class="tcol">${head}${chips}${quiet}</div>`;
  });
  const hiddenRow = hidden
    ? `<div class="hidden-row"><span class="tag" title="${esc(hiddenNote(s))}">Veiled</span> ${[...new Set(list.map((i) => i.name))].map((n) => `<span class="tag dim">${esc(n)}</span>`).join(' ')}</div>`
    : '';
  return cols.join('') + hiddenRow;
}

// ---------- combat HUD and board ----------

// The fight at a glance: the virus's health against yours.
// What this cycle is about to cost, before it resolves: the damage your command and each
// crewmate's will do to each part (a hit on an armored part only breaks a chit), and the damage
// the virus's visible attacks will do to you and the crew (after chits, shields and Block).
// Crits and misses aren't guessed. Shown as a blinking white slice at the end of each bar.
// A Mutex's lock takes the hit first (shield: the slice blinks on the lock's segment instead), and a Lockbox's ward
// stops it at what the cap has left this cycle (combat.mjs hit).
// preview: what you're typing (app.js), counted instead of your queued command while it would go through.
export function forecast(s, preview = null) {
  const e = s.encounter, out = { parts: {}, chits: {}, shield: {}, total: 0, you: 0, mates: {} };
  if (!active(s)) return out;
  const crew = e.mode === 'run' ? matesOf(s).filter((m) => m.encounter && mateUp(m)) : [];
  const armor = Object.fromEntries(e.virus.parts.map((p) => [p.id, p.armor]));
  const lockLeft = {}, wardLeft = {};
  const shoot = (st, q) => {
    const a = ABILITIES[q?.ability];
    if (!q?.target || !a) return;
    const p = part(st, q.target);
    if (!alive(p)) return;
    const was = p.armor; p.armor = 0;
    const dmg = previewDamage(st, q.ability, p);
    p.armor = was;
    const breaks = (n) => { const k = Math.min(n, armor[p.id]); armor[p.id] -= k; if (k) out.chits[p.id] = (out.chits[p.id] || 0) + k; };
    if (a.strip) return breaks(a.strip); // Crack: chits, no damage
    if (!dmg && !a.tick) return; // Tag and the like: no hit, no chit
    // A hit (or a burn's first tick) on armor breaks one chit; a heavy hit (CONFIG.heavyHit) or a skill with chits: 2 (Rate Limit, Reclaim) two.
    if (armor[p.id] > 0 && !ignoresArmor(st, q.ability)) return breaks(a.chits > 1 || (!a.tick && skillBase(st, q.ability, p) >= CONFIG.heavyHit * powerOf(st) - 1e-9) ? 2 : 1);
    let n = dmg;
    if (!(st.encounter?.buffs?.sudo >= e.cycle)) { // Sudo: the parts' rules don't hold you
      const w = wardOf(st, e.virus, p), lk = lockOf(st, e.virus, p);
      if (w) { wardLeft[p.id] ??= w.left; n = Math.min(n, wardLeft[p.id]); wardLeft[p.id] -= n; }
      if (lk) { lockLeft[p.id] ??= lk.cur; const soak = Math.min(lockLeft[p.id], n); lockLeft[p.id] -= soak; n -= soak; if (soak) out.shield[p.id] = (out.shield[p.id] || 0) + soak; }
    }
    if (n > 0) out.parts[p.id] = Math.min(p.integrity, (out.parts[p.id] || 0) + n);
  };
  const auto = !e.queue && e.lastAttack ? { ability: e.lastAttack.split(' ')[0], target: e.lastAttack.split(' ')[1] } : null;
  shoot(s, preview?.ok && preview.ability ? preview : e.queue || auto);
  for (const m of crew) shoot(m, m.encounter.queue);
  out.total = Object.values(out.parts).reduce((a, b) => a + b, 0);
  // Incoming: this cycle's visible damage attacks, plus encryption on you.
  const hits = asTrades(s, intents(s, 1).filter((i) => i.col === 0 && !i.hidden && (i.effect === 'damage' || i.hit))).filter((i) => !i.trade || i.full).map((i) => i.full || (i.effect === 'damage' ? i.amount : i.hit)); // NIGHT DESK: a trade lands nothing until the table fills
  const take = (st, raw) => {
    let chits = st.encounter.chits || 0, shield = st.encounter.shield || 0, lost = 0;
    for (const a of raw) {
      if (chits > 0) { chits--; continue; }
      let n = blocked(st, a);
      const soak = Math.min(shield, n); shield -= soak; n -= soak;
      lost += n;
    }
    return lost;
  };
  const tank = crew.length ? (drawingFire(s) ? s : crew.find((m) => drawingFire(m))) : null;
  out.you = Math.min(defender(s).integrity, (tank && tank !== s ? 0 : take(s, hits)) + (e.encrypt || 0));
  for (const m of crew) out.mates[m.who] = Math.min(m.run.integrity, tank && tank !== m ? 0 : take(m, hits));
  return out;
}
// Halcyon's Claims (faction-gear.mjs): each claim pending as a pip past your Integrity, its payout and when on hover.
const claimMarks = (s, d) => { let at = d.integrity; return pendingClaims(s).map((c) => { const w = Math.min(c.amount, Math.max(0, d.max - at)), x = at; at += w; const n = c.at - s.encounter.cycle; return w > 0 ? `<i class="claim" style="left:${(x / d.max) * 100}%;width:${(w / d.max) * 100}%" title="${esc(`${c.name}: +${c.amount} ${n <= 0 ? 'this cycle' : n === 1 ? 'next cycle' : `in ${n} cycles`}`)}"></i>` : ''; }).join(''); };
// The Mimic's beat this cycle (fightread.mjs beatCopy): what the copy of your selected command takes from your Integrity, a
// red ghost at the end of your bar (a hit, all of it; a burn, all its ticks). The ◆ and shield it would
// strip sit on your status (statusPanel).
function copyGhost(d, loss, cp) {
  if (cp?.col !== 0 || !d.max) return '';
  const n = cp.kind === 'hit' && cp.short !== '−1◆' ? cp.amount : cp.kind === 'burn' ? cp.total : 0, w = Math.min(n, Math.max(0, d.integrity - loss));
  return w > 0 ? `<i class="copy-ghost" style="left:${((d.integrity - loss - w) / d.max) * 100}%;width:${(w / d.max) * 100}%" title="${esc(`Mimic: Beat, this cycle. Copies your ${cp.name}: ${cp.text}.`)}"></i>` : '';
}

// A Bad Block (the parts plan's P2): the cells your next heals would fill are cracked, as far as it eats.
const crackMark = (s, d) => { const bb = s.encounter?.badBlock; if (!(bb?.left > 0) || d.integrity >= d.max) return ''; const w = Math.min(bb.left, d.max - d.integrity); return `<i class="cracked-cells" style="left:${(d.integrity / d.max) * 100}%;width:${(w / d.max) * 100}%" title="${esc(`${bb.name}: your next heals lose up to ${bb.left}. Purge, Scrub, Rollback or Rotate Keys clears it.`)}"></i>`; };
// Your shield (e.shield): a bright teal hatch on your bar, at its end like an absorb (past your Integrity, back over it
// when there's no room); its number beside your Integrity's. What a hit would cost it shows in the forecast as ever.
const shieldMark = (s, d) => { const sh = s.encounter?.shield || 0; if (!(sh > 0) || !d.max) return ''; const w = Math.min(sh, d.max), from = Math.max(0, Math.min(d.integrity, d.max - w)); return `<i class="you-shield" style="left:${(from / d.max) * 100}%;width:${(w / d.max) * 100}%" title="${esc(`Shield ${sh}\nYours\nIt takes the damage from attacks before your Integrity does.`)}"></i>`; };
const shieldNum = (s) => { const sh = s.encounter?.shield || 0; return sh > 0 ? `<em class="ys-num" title="${esc(`Shield ${sh}\nYours\nIt takes the damage from attacks before your Integrity does.`)}">${glyph('shield')}${sh}</em>` : ''; };

export function hudMarkup(s, { party = true, preview = null } = {}) {
  const e = s.encounter, v = e.virus;
  runMode = e.mode === 'run';
  const hp = s.encounter?.actBars ? actBar(s) : virusIntegrity(s); // act bars (acts.mjs): this act's bar
  const vp = hp.max ? (hp.current / hp.max) * 100 : 0;
  const d = defender(s);
  const dp = (d.integrity / d.max) * 100;
  const mine = 'Your Integrity';
  const level = dp <= 30 ? 'low' : dp <= 60 ? 'mid' : 'ok';
  const m = v.mutation ? MUTATIONS[v.mutation] : null;
  const weak = v.weakKnown ? part(s, v.weakPoint) : null;
  const armor = armorLeft(s);
  const fc = forecast(s, preview);
  const cp = active(s) ? beatCopy(s, selectedCmd(s, preview)) : null; // the Mimic's beat: what it would copy of your command
  // No title of its own: the virus's name labels its health bar, its tags sit under the bar with
  // its armor. Your bar and the crew's window come first; the virus's bar is at the right.
  const tags = `${v.champion ? '<span class="tag tag-crew" data-tt-kind="Invader, elite" title="Champion: Triple XP, and a sure daemon when it falls.">★ CHAMPION</span>' : v.elite ? '<span class="tag tag-crew" data-tt-kind="Virus" title="Elite: Tougher than its room\'s kind. Three times the XP, and better loot.">ELITE</span>' : ''}${clashTag(v)}${e.invader && s.invasion?.id === e.invader ? `<span class="tag hot">invasion · ${esc(s.invasion.fromName)}</span>` : ''}${m && !geneChips(s, v) ? `<span class="tag tag-mut" data-mut="${v.mutation}" title="${esc(m.rule)}">${esc(m.name)}</span>` : ''}${strainTags(s, v)}${weak ? `<span class="tag you">weak: ${esc(weak.name)}</span>` : ''}`;
  // Yours (what you watch): your Integrity with the crew under it, over the board; the virus's total over its picture.
  // On a desktop the virus's side is drawn on the left (style.css, the Swap).
  return `<div class="hud-left"><div class="hud-you"><div class="hud-bar mine ${level}"><div class="bar-top"><strong>${glyph('integrity', 'bar-ico')}${mine}${stakeIn(s)}</strong>${progHud(s)}<span>${shieldNum(s)}${d.integrity}<small>/${d.max}</small></span></div><div class="bigbar"><span style="width:${dp}%"></span>${crackMark(s, d)}${shieldMark(s, d)}${copyGhost(d, 0, cp)}${claimMarks(s, d)}</div>${clockMeter(s)}${classMeter(s)}</div></div>${statusPanel(s, cp)}</div>
    <div class="hud-bar enemy"><div class="bar-top"><span class="vname"><strong>${v.orphan ? `<span class="orphan-mark" title="${esc(ORPHAN_TIP)}">◌</span> ` : ''}${esc(v.name)}</strong>${byline(v)}<span class="meta">${levelTag(s, v.level)}${v.strain || GUARDS[v.family]?.ice ? '' : ' ' + esc(familyInfo(v.family).name)}</span></span><span>${hp.current}<small>/${hp.max}</small></span></div>${actSegments(s, `<div class="bigbar"><span style="width:${vp}%"></span></div>`)}<p class="clock-line">${armor.max ? `<span class="chits">${'◆'.repeat(armor.current)}<i>${'◇'.repeat(armor.max - armor.current)}</i></span>` : ''}${tags}${roomBossTag(s)}${rivalTag(s)}${progFight(s)}${progTest(s)}</p>${geneChips(s, v)}</div>`;
}
// Where this level's XP came from (the picked *Chip card*, the Level chip's hover): each kind's share as a bar, and an
// amber +50% on the kinds whose Fresh bonus is ready (combat.mjs freshReady). Fights never take Fresh.
const MIX_GLYPH = { fight: 'kill', trade: 'credits', breakin: 'takeover', intel: 'eye', build: 'blueprint' };
export function xpMixCard(s) {
  const h = hackerOf(s), need = xpToNext(h.level), top = h.level >= LOADOUT.maxLevel;
  const mix = s.xpLevelMix?.level === h.level ? s.xpLevelMix.mix : {}, all = Object.values(mix).reduce((a, b) => a + b, 0);
  const pct = (n, of) => (of ? Math.round((n / of) * 100) : 0), cap = freshCap(h.level);
  const rows = Object.keys(XP_KINDS).map((k) => {
    const n = mix[k] || 0, ready = freshReady(s, k);
    const tip = k === 'fight' ? '' : `Fresh · ${XP_KINDS[k]}\nXP bonus\nThe first ${XP_KINDS[k]} XP after 20 minutes of play away from it pays half again.\n▸ ${ready ? `Ready: up to +${cap} XP.` : 'Not ready yet.'}`;
    return `<li${tip ? ` title="${esc(tip)}"` : ''}>${glyph(MIX_GLYPH[k])}<span>${XP_KINDS[k]}</span><span class="x-b" style="--f:${pct(n, all)}%"></span><em>${pct(n, all)}%</em>${k === 'fight' ? '<span></span>' : `<span class="x-fr${ready ? '' : ' off'}">${ready ? '+50%' : '—'}</span>`}</li>`;
  }).join('');
  const rested = Math.floor(s.rested || 0);
  return `<div class="x-card" role="tooltip"><b>Level ${h.level}</b><span class="x-kind">${esc(ARCHETYPES[classOf(s)]?.name || '')}</span>${top ? '' : `<div class="x-lvbar"><i style="--f:${pct(h.xp, need)}%"></i>${h.xp.toLocaleString('en-US')} / ${need.toLocaleString('en-US')}</div>`}<ul class="x-mix">${rows}</ul><span class="tt-ans">▸ +50%: that kind’s next XP pays half again.${rested ? ` ${rested.toLocaleString('en-US')} XP rested.` : ''}</span></div>`;
}
// The stake in a fight on a visit (the picked *In the bar's head*): the Warm cache's held XP in its dashed box and the
// Pack, beside the words Your Integrity: what a disconnect loses (the held XP) and banks (the pack).
function stakeIn(s) {
  const R = s.rooms;
  if (!(R?.world && R.at && R.visit)) return '';
  const held = heldWarm(s), pack = packTally(s.run?.pack || []);
  if (!held && !pack.n) return '';
  const heldTip = `Held XP\nVisit bonus\nThe Warm cache's extra XP from this visit, ${held.toLocaleString('en-US')} so far. It pays when you jack out.\n▸ A disconnect loses it.`;
  const packTip = `Pack\nWhat you carry\n${pack.text}.\n▸ A jack out or a disconnect banks it.`;
  return `<i class="stake-in">${held ? `<i class="held-q" title="${esc(heldTip)}">${glyph('xp')}${held.toLocaleString('en-US')}</i>` : ''}${pack.n ? `<i class="packchip" title="${esc(packTip)}">${glyph('pack')}${pack.n}</i>` : ''}</i>`;
}
// A run's pack, tallied as the strip's Pack button counts it: credits one line, each code one, each item one.
export function packTally(pack) {
  let credits = 0; const code = {}, items = [];
  for (const f of pack) {
    if (f.kind === 'credits') credits += f.amount || 0;
    else if (f.kind === 'code') code[f.material] = (code[f.material] || 0) + (f.amount || 0);
    else if (f.kind === 'gear' && f.item) items.push(itemLabel(f.item));
    else if (f.kind !== 'payload') items.push(f.label || f.name || 'a file');
  }
  const parts = [credits ? `${credits.toLocaleString('en-US')} credits` : '', ...Object.entries(code).map(([k, n]) => `${n} ${MATERIALS[k]?.name || k}`), ...items].filter(Boolean);
  return { n: parts.length, text: parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : parts[0] || 'Nothing', credits, code, items };
}
// The *Segments* (act bars, acts.mjs): the boss's bar in one segment an act, the acts done dark, the act now draining
// (bar: its own bigbar), the acts to come full and dim.
// The acts done and to come are act-seg, never bigbar: everything that animates the boss's bar finds the act now.
export function actSegments(s, bar) {
  const e = s.encounter, a = e?.actBars ? actInfo(e.virus) : null;
  if (!a) return bar;
  return `<div class="act-segs" style="--acts:${a.of}">${Array.from({ length: a.of }, (_, i) => (i + 1 === a.n ? bar : `<div class="act-seg ${i + 1 < a.n ? 'act-done' : 'act-wait'}"><span></span></div>`)).join('')}</div>`;
}
// An elite's clash (docs/puzzle-levers.md 4, genes.mjs CLASHES): its two levers by name, the pull and the answer in its tooltip.
export function clashTag(v) {
  const c = CLASHES.find((x) => x.id === v?.clash);
  if (!c) return '';
  const name = (k) => (k === 'seal' || k === 'cast' ? plannedTells(v).find((t) => t.kind === k)?.name : v.parts.find((p) => GENES[k]?.carried(p))?.name) || GENES[k]?.name || k;
  return `<span class="tag hot clash" title="${esc(`${c.name}\nClash\n${c.pull}\n▸ ${c.answer}`)}">${esc(name(c.a))} ⇄ ${esc(name(c.b))}</span>`;
}
// A Resident in a server room (interrupt.mjs BOSS_RULES): the rule it fights under, and (c)'s budget as pips.
// A rival's fight (rivals.mjs): its name and which of its lineup this is.
function rivalTag(s) {
  const e = s.encounter, v = e?.rooms?.as === 'rival' ? s.rooms?.visit?.rival : null;
  if (!v) return '';
  const P = rivalP(v);
  return `<span class="tag hot" title="${esc(`${P.name}\nRival · fight ${v.fight + 1} of ${v.fights}\nYour Integrity carries to their next fight. Your cooldowns start fresh.\n▸ Win all ${v.fights} to take their pack.`)}">${esc(P.name)} ${v.fight + 1}/${v.fights}</span>`;
}
function roomBossTag(s) {
  const e = s.encounter;
  if (!e?.rooms || !e.bossRule) return '';
  // No "rule a" label: only the cut budget's pips, when the rule has one (its rule in the hover).
  if (e.cutBudget == null) return '';
  const R = BOSS_RULES[e.bossRule];
  return `<span class="tag hot boss-rule" title="${esc(`Boss rule (${e.bossRule}): ${R.name}. ${R.text}`)}"><span class="cut-pips">${'●'.repeat(Math.max(0, e.cutBudget))}<i>${'○'.repeat(Math.max(0, TICKS.budget - e.cutBudget))}</i></span></span>`;
}

// Clock Speed (gear.mjs STATS.clock, capped at 25%): a thin meter under your bar that fills each cycle by your Clock Speed
// and flashes the cycle it pays out (every cooldown ticks one extra cycle). It starts empty every fight; hidden without the stat.
// A class meter (combat.mjs meterOf): five amber pips under your bar, in the class's shape (Breaker a cracked plate,
// Bastion a shield, Infiltrator a hex cell, Operator a dot); its rule and what the spender would deal now in the tooltip.
// meterfx.mjs keeps the row across re-renders and plays each fill and spend.
const METER_SHAPE = {
  breaker: '<g class="a"><path d="M2.5 2H7.6L6.2 6.1 8.1 9.6 6.6 14H2.5Z"/></g><g class="b"><path d="M8.8 2H13.5V14H7.8L9.3 9.6 7.4 6.1Z"/></g>',
  bastion: '<path d="M8 1.6 13.4 3.7V8.1C13.4 11.2 11.2 13.3 8 14.5 4.8 13.3 2.6 11.2 2.6 8.1V3.7Z"/>',
  infiltrator: '<path d="M8 1.7 13.5 4.85V11.15L8 14.3 2.5 11.15V4.85Z"/>',
  operator: '<circle cx="8" cy="8" r="5.3"/>',
};
function meterAnswer(s, m, n) {
  const id = Object.keys(m.spend).find((k) => m.spend[k] === 'all'), name = ABILITIES[id].name, e = s.encounter;
  if (!n) return `Fill it before you ${name}.`;
  if (id === 'botnet') { const k = e.helpers?.length || 0; return k ? `${name} now: ${k} ${k === 1 ? 'helper' : 'helpers'}, ${scaled(s, meterBase(s, id, n))} more each.` : `${name} needs a helper out.`; }
  return `${name} now: ${Math.round(meterBase(s, id, n) * powerOf(s) + (id === 'retaliate' ? e.struck || 0 : 0))} damage.`;
}
function classMeter(s) {
  const m = meterOf(s), cls = classOf(s);
  if (!m || !active(s)) return '';
  const n = meterNow(s), sh = METER_SHAPE[cls], svg = (k) => `<svg class="${k}" viewBox="0 0 16 16">${sh}</svg>`;
  const tip = `${m.name}: ${m.rule(spikeName(s))}${answerLine(meterAnswer(s, m, n))}`;
  return `<div class="cmeter cm-${cls}${n >= METER.max ? ' full' : ''}" data-n="${n}" title="${esc(tip)}" data-tt-kind="Resource" role="img" aria-label="${esc(`${m.name} ${n} of ${METER.max}`)}">${Array.from({ length: METER.max }, (_, i) => `<span class="cmp${i < n ? ' on' : ''}">${svg('o')}${svg('f')}${svg('h')}${svg('r')}</span>`).join('')}</div>`;
}
function clockMeter(s) {
  const e = s.encounter, rate = gearStat(s, 'clock');
  if (!e || !rate) return '';
  const fill = Math.max(0, Math.min(100, Math.floor(e.clock || 0))), paid = e.clockPaid === e.cycle;
  const tip = `Clock Speed ${rate}%${rate >= STATS.clock.cap ? ' (max)' : ''}: the meter fills ${rate}% a cycle. At 100%, every cooldown ticks one extra cycle. It starts empty every fight.`;
  return `<div class="clock-meter${paid ? ' paid' : ''}" style="--ck:${paid ? 100 : fill}" title="${esc(tip)}" role="img" aria-label="${esc(`Clock Speed meter ${fill}%`)}"><span class="ck-ring"><i></i></span><span class="ck-k">Clock ${rate}%</span></div>`;
}
// One status on you as a square (the designer's pick B): its glyph centred, its number on the corner, like a part's
// status chips (part-status.mjs). data-name keeps its identity for the fly-in and the phone's bar card (app.js).
export const ST_KIND = { you: 'Buff', hot: 'Debuff', daemon: 'Helpers' };
export function statusChip(x, g = '', strip = null) {
  const state = [x.state ? `${x.kind === 'hot' ? 'hot' : x.kind === 'daemon' ? 'muted' : 'you'}|${x.state}` : '', g ? `hot|The Mimic's Beat copies your ${strip.name} this cycle.` : ''].filter(Boolean).join('\n');
  return `<span class="st sq ${x.kind}${g ? ' ghosted' : ''}" data-name="${esc(x.name)}" title="${esc(`${x.name}: ${x.tip}`)}" data-tt-kind="${ST_KIND[x.kind] || 'Status'}"${state ? ` data-tt-state="${esc(state)}"` : ''} tabindex="0" aria-label="${esc(x.name)}">${glyph(x.g || 'debuff')}${x.n ? `<i class="st-n">${x.n}</i>` : ''}${g ? `<b class="st-ghost">${esc(g)}</b>` : ''}</span>`;
}
// Everything on you right now, between your bar and the virus's: timed effects (with the cycles
// they have left) and standing ones (encryption, shield, armor, Clock Speed, …). Was a row on the
// board and tags in your row; here it sits by your health.
function statusPanel(s, cp = null) {
  if (!active(s)) return '<div class="hud-status"></div>';
  // Each a square: its glyph, the cycles left (or its size) on the corner. Its name, kind and rule in the tooltip.
  const timed = statusSpans(s).map((x) => ({ ...x, n: x.cycles, state: `${x.value ? x.value + ' · ' : ''}${x.cycles} ${x.cycles === 1 ? 'cycle' : 'cycles'} left`, tip: x.title }));
  const all = [...timed, ...youStanding(s)];
  // The Mimic's beat this cycle strips your ◆ and shield if you fire a strip (fightread.mjs beatCopy): a red ghost on
  // them, its tooltip in the beat's words.
  const strip = cp?.col === 0 && cp.kind === 'strip' ? cp : null;
  const ghost = (x) => (strip && x.name === 'Armor' && strip.chits ? `−${strip.chits}◆` : strip && x.name === 'Shield' && strip.shield ? `−${strip.shield}` : '');
  const group = (xs) => xs.map((x) => statusChip(x, ghost(x), strip)).join('');
  // Your gear first, then what the virus put on you, then your own, a hairline between groups.
  const groups = [gearSquare(s), group(all.filter((x) => x.kind === 'hot')), group(all.filter((x) => x.kind !== 'hot'))].filter(Boolean);
  return `<div class="hud-status"><div class="bar-top"><strong>Status</strong></div><div class="st-list">${groups.join('<i class="st-sep"></i>') || '<small class="quiet">nothing on you</small>'}</div>${leanRow(s)}</div>`;
}
// The server's leaning (leanings.mjs): a chip with what it has paid this fight, lit amber on the cycle it paid.
function leanRow(s) {
  const L = s.encounter?.leaning, x = L && LEANINGS[L.id];
  if (!x) return '';
  const lit = !!leanShown(s.encounter), paid = L.paid || 0;
  return `<div class="hud-gear hud-lean" aria-label="Leaning"><span class="hg-k">${glyph(x.glyph, 'hg-ico')}Server</span><span class="gfx-list"><span class="gfx lean${lit ? ' lit' : ''}" title="${esc(`${x.name}: Server leaning.\n${x.rule}\n▸ ${x.answer}`)}" tabindex="0"><template class="tt-more"><span class="rw" title="${x.paid === 'signal' ? 'Integrity kept this fight' : 'Damage dealt this fight'}">${glyph(x.paid)}<b>+${paid}</b></span></template>${esc(x.name)}${paid ? `<b class="lean-n">+${paid}</b>` : ''}</span></span></div>`; // its count once it has paid, never +0
}
// Your gear's conditional rules (fightread.mjs gearLive) as one square first in Status: amber while any holds, its
// count on the corner, red while one costs you, every rule in the tooltip. app.js lights it while the bar is in a
// Sync Window for a rule that waits on one, and flashes it when a rule fires.
function gearSquare(s) {
  const by = new Map();
  for (const g of gearLive(s)) { if (by.has(g.name)) by.get(g.name).push(g); else by.set(g.name, [g]); }
  if (!by.size) return '';
  // One square for all of it, amber (what you use): its number how many items hold now, red while one costs you.
  // Each item's rules, and whether they hold, in its tooltip. One item's several effects (Glass Jaw's two sides) share a line.
  const items = [...by.values()].map((gs) => ({ name: gs[0].name, good: gs.some((x) => x.lit && !x.bad), bad: gs.some((x) => x.lit && x.bad), spent: gs.every((x) => x.spent), text: gs.map((x) => x.text).join(' ') }));
  const on = items.filter((x) => x.good || x.bad).length, bad = items.some((x) => x.bad);
  const order = [...items.filter((x) => x.good || x.bad), ...items.filter((x) => !x.good && !x.bad)];
  const word = (x) => (x.bad ? 'Costing you' : x.good ? 'Live' : x.spent ? 'Spent' : '');
  const tip = order.map((x) => `${x.name}: ${x.text}${word(x) ? ` ${word(x)}.` : ''}`).join('\n'); // the plain text (a phone's sheet, a reader)
  // The card's rows (app.js ttCardHtml, a tt-more with data-body stands in for the text): a rule a row, its name lit by
  // its state, what it does muted under it; the live ones first.
  const rows = order.map((x) => `<span class="gr${x.bad ? ' bad' : x.good ? ' on' : x.spent ? ' spent' : ''}"><b>${esc(x.name)}</b><small>${esc(x.text)}</small></span>`).join('');
  const ids = [...by.values()].flat();
  return `<span class="st sq gear${on ? ' lit' : ''}${bad ? ' bad' : ''}" data-name="Gear" data-fx="${esc(ids.map((x) => x.id).join(' '))}" data-if="${esc(ids.map((x) => x.cond).join(' '))}" data-gear="${esc(items.map((x) => `${x.name}${x.bad ? ' (costing you)' : x.good ? ' (live)' : ''}`).join(', '))}" title="${esc(`Gear: ${tip}`)}" data-tt-kind="Equipped rules" tabindex="0" aria-label="Gear"><template class="tt-more" data-body>${rows}</template>${glyph('protocol')}${on ? `<i class="st-n">${on}</i>` : ''}</span>`;
}


// A tell (tells.mjs): on its part's row, in the column it lands, never hidden. The chip is the glance: its kind and
// when it lands (NOW while its window is open), its name and number, and a SIGINT mark when SIGINT can stop it. The tooltip says the rest
// once each (fightread.mjs tellTip): what happens if it lands. A longer window marks the
// cells before it (tellSpan).
const TELL_KICK = { charge: 'Charged', cast: 'Casting', seal: 'Sealing', mimic: 'Recording', lock: 'Locking' };
function tellChip(s, i, c, k = '', to = null) {
  const open = i.open ?? c === 0;
  // What it does, as short as an attack chip's number: a charge's hit, a cast's price (the Integrity its attacks would add,
  // a Self-Update's Integrity), the ◆ a seal would hand out in all (tells.mjs tellPrice).
  const what = i.tell === 'charge' ? (i.effect === 'damage' ? `−${i.amount}` : i.effect === 'encrypt' ? `−${i.price ?? i.amount}` : i.effect === 'replicate' ? `+${i.spawn || 2} frags` : i.effect === 'scramble' ? `−${i.hit || 0} · scramble` : `+${i.amount} hp`)
    : i.tell === 'cast' ? (i.does === 'grow' ? `+${i.grow ?? 0} hp` : i.does === 'overclock' ? '×2 both ways' : `−${i.price ?? 0}`)
    : i.tell === 'seal' ? `+${i.armorOut ?? 0} ◆` : i.tell === 'lock' ? 'locks a key' : i.copy ? i.copy.short : 'copies you'; // the Mimic: what your selected command would copy
  // SIGINT stops it (a cast, or from level 17 a charge too): a small mark, no words. The answer itself is the tooltip's.
  const sig = usable(s).includes('sigint') && (i.tell === 'cast' || (i.tell === 'charge' && sigintCharges(s)));
  // A price in your Integrity reads in threat red, a seal's ◆ in steel.
  const kindOf = i.tell === 'seal' ? ' tl-armor' : (i.tell === 'charge' && ['damage', 'encrypt'].includes(i.effect)) || (i.tell === 'cast' && ['loud', 'haste'].includes(i.does)) ? ' tl-price' : '';
  return `<div class="intent tell t-${esc(i.tell)}${i.effect === 'replicate' ? ' replicate' : ''}${i.scare ? ` scare-${i.scare}` : ''} ${c === 0 ? 'now' : ''} ${open ? 'win' : ''}" ${k ? `data-k="${esc(k)}"` : ''} title="${esc(tellTip(s, i, c, to))}">`
    + `<div class="tl-kick"><span class="ico" ${icon(TELL_ICON[i.tell])}></span><span class="tl-kind">${TELL_KICK[i.tell] || ''}</span>${sig ? `<span class="ico tl-sig" ${icon('interrupt')} aria-label="SIGINT stops it"></span>` : ''}${open ? '<b class="tl-win">NOW</b>' : `<span class="tl-when">${c ? `in ${c}` : 'now'}</span>`}</div>`
    + (i.clocks ? `<i class="tl-clocks" title="${esc(`Two clocks\nElite\nThis lands on the same cycle as another tell, on another part. One command answers one.${answerLine('Answer the other a cycle early.')}`)}">${glyph('clock')}</i>` : '')
    + `<div class="tl-main"><i class="code">${esc(attackCode(i.name))}</i><b>${esc(i.name)}</b><small class="tl-what${kindOf}${i.copy ? ` copy${i.copy.dear ? ' dear' : ''}` : ''}">${esc(what)}</small></div>`
    + `${to ? `<small class="at">→ ${esc(to)}</small>` : ''}</div>`;
}
// A tell's window over more than one cycle (levels 1 to 5, an elite's or a boss's charge, a cast): a strip in each
// cell of it before the cell it lands in, lit NOW in the cycle you're in.
function tellSpan(s, i, c) {
  const now = c === 0;
  return `<div class="tl-window ${now ? 'live' : ''}" title="${esc(`${i.name}'s window${now ? ' is open now' : ` opens ${c === 1 ? 'next cycle' : `in ${c} cycles`}`}. It lands ${i.col === 1 ? 'next cycle' : `in ${i.col} cycles`}, and every cycle until then counts toward the answer.`)}">${now ? '<span class="tw-word">Window · </span>now' : 'Window'}</div>`;
}
// An attack already delayed once (combat.mjs delayAttack) wears a pause mark: no other delay moves it.
const heldTip = (i) => (i.held ? '. It is already delayed, and no other delay moves it.' : '');
const heldMark = (i) => (i.held ? `<i class="held">${glyph('stall')}</i>` : '');
// The parts plan's marks on a chip (parts.mjs): a volley's hits joined by a bracket (tap 1 of 2…), a Backlog's SYN, a
// Zip Bomb's fuse, a Buffer's next shield.
// The P2 parts' (genes.mjs): a Scraper's takes-buffs mark, a Bad Block's cracked mark, a Cold Store's thaw, a Spare's boot.
const chipCls = (i) => (i.packed ? '' : chipCls0(i)); // a packed part's chip (combat.mjs intents): no mark says what it is
const chipCls0 = (i) => `${i.taps ? ` tap t${i.tap}${i.tap === 1 ? ' first' : ''}${i.tap === i.taps ? ' last' : ''}` : ''}${i.syn ? ' syn' : ''}${i.effect === 'fuse' ? ' fuse' : ''}${i.effect === 'buffer' ? ' bufup' : ''}${i.scrape ? ' scrape' : ''}${i.bad ? ' bad' : ''}${i.effect === 'thaw' ? ' thaw' : ''}${i.effect === 'boot' ? ' boot' : ''}${i.effect === 'replicate' ? ' replicate' : ''}${i.loud ? ' loud' : ''}`;
const chipTip = (i) => (i.loud ? `\nLoud: if the ${i.loud.by} breaks this cycle, it deals ${i.loud.amount} instead of ${i.loud.was}${i.loud.from > i.col ? ` and lands ${i.col === 0 ? 'this cycle' : i.col === 1 ? 'next cycle' : `in ${i.col} cycles`}` : ''}.` : '') + chipTip0(i);
const chipTip0 = (i) => (i.taps ? `\nHit ${i.tap} of ${i.taps} of one volley. A cut stops the rest, and a delay moves all of it.` : i.syn ? '\nThe skill you fire this cycle cools down 2 cycles longer.' : i.effect === 'fuse' ? `\nThe fuse goes off on both sides: a ◆ or a shield of yours absorbs your share, and every part of the virus loses a ◆ and ${Math.round(CONFIG.zipbomb.parts * 100)}% of its max. Ending the fight first puts it out.` : i.effect === 'buffer' ? '\nIts shield absorbs your commands\' hits first. Burns and helpers bypass it.'
  : i.scrape ? '\nRemoves your shield, your ◆ and your timed buffs as it lands. Gains up to 2 ◆ from them. Null Route makes it miss.\n▸ Buff after it lands, not before.' : i.bad ? '\nYour next heals lose up to 10% of your max health. Purge, Scrub, Rollback and Rotate Keys clear it.'
  : i.effect === 'thaw' ? `\nFrozen and immune to damage until then. Its first hit deals ${i.amount}, 2 cycles after it thaws.` : i.effect === 'boot' ? '\nThe signature part broke, so it boots with its attack. Drops its ◆ as it boots.\n▸ Break it before then, or once it boots.' : '');
// The Decoy's beat (combat.mjs bendCommand): a red Bend chip in the column it lands, saying where the pointer is once
// the Decoy's timers show (its ◆ stripped, or Tagged), ? while it's veiled. Its tooltip: the rule, and when to fire.
const bendWhen = (c) => (c === 0 ? 'this cycle' : c === 1 ? 'next cycle' : `in ${c} cycles`);
function bendChip(i, c, k = '') {
  const self = i.to && i.to === i.source, label = !i.to ? '→ ?' : self ? '→ itself' : `→ ${i.toName}`;
  const head = `Decoy: Bend, ${bendWhen(c)}. Your command at one part goes to the part the Decoy points at${i.sings ? `, and ${i.amount}% of its hit comes back at you` : ''}. Area commands and the ones on you aren't bent.`;
  if (i.sings) { // A singing Decoy (acts.mjs, a bend beat): every bend bounces
    const where = !i.to ? (i.veiled ? ' It hides where while it wears ◆.' : '') : self ? ' It points at itself.' : ` It points at the ${i.toName}.`;
    return `<div class="intent bend harm${c === 0 ? ' now' : c === 1 ? ' next' : ''}${i.to ? '' : ' veiled'}" ${k ? `data-k="${esc(k)}"` : ''} title="${esc(`${head}${where}${answerLine('Fire a shield, a buff or an area command then, or a small hit.')}`)}"><span class="ico" ${icon(ICON.mirror)}></span><b class="bend-to">${esc(label)}</b></div>`;
  }
  const tip = !i.to ? `${head} ${i.veiled ? 'It hides where while it wears ◆.' : 'Where it points next shows after this beat.'}${answerLine(i.veiled ? 'Strip its ◆, or Tag it, to see where.' : 'Read it after this beat.')}`
    : self ? `${head} It points at itself: the command lands on the Decoy, and ${i.amount}% of a hit bounces back at you.${answerLine('Fire nothing at one part then: a shield, a buff or an area command.')}`
      : i.harm ? `${head} It points at the ${i.toName}, a part that must not be hit now.${answerLine('Fire nothing at one part then: a shield, a buff or an area command.')}`
        : `${head} It points at the ${i.toName}.${answerLine(`Fire then if you want the ${i.toName} hit.`)}`;
  return `<div class="intent bend${c === 0 ? ' now' : c === 1 ? ' next' : ''}${self || i.harm ? ' harm' : ''}${i.to ? '' : ' veiled'}" ${k ? `data-k="${esc(k)}"` : ''} title="${esc(tip)}"><span class="ico" ${icon(ICON.mirror)}></span><b class="bend-to">${esc(label)}</b></div>`;
}
// A P4 boss's Backlash (acts.mjs): a dashed red chip on each part with an attack, in the columns the beat falls in, with
// what the lash costs. Its tooltip: the rule, and the answer.
// Adware's marks (families.mjs roomIntents): a Sponsor's red +N ▸ POP and a Splash's =N ▸ POP in the Popup's column, and
// the Ad Spawner's beats, each with the kind it spawns.
const AD_SPAWN_TIP = { sponsor: 'The other parts hit harder while it lives.', banner: 'The other parts take half damage while it lives.', splash: 'Every hit on you lands at one flat number while it lives.' };
function adChip(i, c, k = '') {
  const when = bendWhen(c), cls = `${c === 0 ? ' now' : c === 1 ? ' next' : ''}`, at = k ? `data-k="${esc(k)}"` : '';
  if (i.effect === 'adpop') return `<div class="intent adpop${cls}" ${at} title="${esc(`Pop boost\nSponsor\nAdds ${i.amount} to the Popup's Pop ${when}, while the Sponsor lives.${answerLine('Pop it before then.')}`)}"><b>+${i.amount}</b><small>▸ POP</small></div>`;
  if (i.effect === 'adflat') return `<div class="intent adpop${cls}" ${at} title="${esc(`Flat hit\nSplash\nSets the Popup's Pop to exactly ${i.amount} ${when}, while the Splash lives. Your cuts and crits don't change it. A shield still soaks it.${answerLine('Pop it, or shield.')}`)}"><b>=${i.amount}</b><small>▸ POP</small></div>`;
  const name = i.name.replace('+ ', '');
  const tip = i.effect === 'adspawn' ? `${name}\nAd Spawner\nSpawns a ${name} ${when}. ${AD_SPAWN_TIP[i.ad] || ''}${answerLine('Break the Ad Spawner to stop it.')}`
    : `Capped\nAd Spawner\nSpawns nothing ${when}, since one Ad of each kind is alive.${answerLine('Pop one to free its turn.')}`;
  return `<div class="intent ad ${i.effect}${cls}" ${at} title="${esc(tip)}"><b>${esc(i.effect === 'adspawn' ? `+ ${name.toUpperCase()}` : 'capped')}</b></div>`;
}
// The Resident's Rent (acts.mjs), on its ♛: its size now, by how many parts are untouched.
function rentChip(i, c, k = '') {
  const every = i.every || 4, pct = (x) => Math.round(x * 100);
  const tip = `Rent\nThe Resident's beat, every ${every} cycles\nDeals ${RENT.base ? `${pct(RENT.base)}% of your max Integrity, plus ${pct(RENT.per)}%` : `${pct(RENT.per)}% of your max Integrity`} for each part you haven't hit this act. ${i.untouched === 1 ? 'One is' : `${i.untouched} are`} untouched now.${i.repairs ? ' When it lands, the part you\'ve hurt least gains a ◆.' : ''}${answerLine('Hurt every part, or raise a ◆.')}`;
  return `<div class="intent rent${c === 0 ? ' now' : c === 1 ? ' next' : ''}${i.untouched >= 3 ? ' big' : ''}" ${k ? `data-k="${esc(k)}"` : ''} title="${esc(tip)}"><span class="rent-ic" aria-hidden="true">⌂</span>Rent <b>−${i.amount}</b></div>`;
}
// NIGHT DESK's attacks (floorbosses.mjs holdTrade): none lands, each opens a pending trade. Marked here (trade), and the
// one that fills the table, or the Desk's Margin Call (act 3), carries what settles (full).
function asTrades(s, list) {
  const v = s.encounter.virus;
  if (!v.desk) return list;
  const all = pendingOf(s);
  let n = all.length, sum = all.reduce((t, x) => t + tradeOf(s, x), 0);
  return list.map((i) => {
    if (i.tell || i.hidden || !(i.effect === 'damage' || i.hit)) return i;
    const size = i.effect === 'damage' ? i.amount : i.hit, call = v.desk.call && part(s, i.source)?.core;
    n++; sum += size;
    const out = { ...i, trade: size, ...(n >= FB.desk.full || call ? { full: sum, call } : {}) };
    if (n >= FB.desk.full || call) { n = 0; sum = 0; }
    return out;
  });
}
// A trade's chip: dashed, a clock and the trade's size. The one that fills the table is solid red, with all that settles.
function tradeChip(i, c, k = '') {
  const tip = i.call ? `${i.name}\nMargin Call\nSettles every pending trade on you with it, in full, for ${i.full}.${answerLine('Settle the traders first, or break the Desk.')}`
    : i.full ? `${i.name}\nTrade\nThe table fills at ${FB.desk.full} pending. Every trade settles on you in full, for ${i.full}.${answerLine('Settle a part\'s trades at half before then.')}`
    : `${i.name}\nTrade\nOpens a pending trade of ${i.trade} on this part. It deals nothing until it settles.${answerLine('Hit the part to settle its trades at half.')}`;
  return `<div class="intent trade${i.full ? ' full' : ''}${c === 0 ? ' now' : c === 1 ? ' next' : ''}" ${k ? `data-k="${esc(k)}"` : ''} title="${esc(tip)}">${glyph('clock', 'tr-ico')}<b${longChip(i) ? ' class="long"' : ''}>${esc(i.name)}</b><i class="code${longChip(i) ? ' long' : ''}">${esc(attackCode(i.name))}</i><small>${i.full ? `−${i.full}` : i.trade}</small></div>`;
}
// A boss rule's own chip (floorbosses.mjs fbIntents: a vote, a sweep, a leak): drawn beside its part's attack, never in its place.
const ruleChip = (i) => !!(i.vote || i.sweep || i.leak || i.rollback);
function attackChip(i, c, k = '', to = null) {
  if (i.trade) return tradeChip(i, c, k);
  if (i.effect === 'mirror') return bendChip(i, c, k);
  if (i.effect === 'rent') return rentChip(i, c, k);
  if (['adpop', 'adflat', 'adspawn', 'adcap'].includes(i.effect)) return adChip(i, c, k);
  if (i.packed) i = { ...i, syn: false, scrape: false, bad: false, taps: 0 };
  return `<div class="intent ${c === 0 ? 'now' : c === 1 ? 'next' : ''}${i.held ? ' held' : ''}${chipCls(i)}${i.bk ? ' to-bk' : ''}" ${k ? `data-k="${esc(k)}"` : ''} title="${esc(i.name)}: ${effectLabel(i)} ${i.bk ? 'to the Backup' : to ? `at ${esc(to)}` : i.packed && !['damage', 'fuse'].includes(i.effect) ? '' : effectTarget[i.effect] || ''}${heldTip(i)}${esc(i.packed ? '' : chipTip(i))}">${i.bk ? glyph('backup', 'bk-ico') : `<span class="ico" ${icon(ICON[i.effect])}></span>`}${heldMark(i)}<b${longChip(i) ? ' class="long"' : ''}>${esc(i.name)}</b><i class="code${longChip(i) ? ' long' : ''}">${esc(attackCode(i.name))}</i><small>${effectLabel(i)}</small>${i.syn ? '<em class="synmark">SYN</em>' : ''}${i.scrape ? `<em class="scrapemark" title="Takes your buffs">${glyph('scraper')}</em>` : ''}${i.bad ? '<em class="badmark" title="Cracks your next heals">▦</em>' : ''}${i.taps ? `<em class="tapmark">${i.tap}/${i.taps}</em>` : ''}${to ? `<small class="at">→ ${esc(to)}</small>` : ''}</div>`;
}

// What you've put on a part (part-status.mjs): its keys as classes on its row (m-exposed hatches its bar: it's open),
// and its statuses as chips under the bar.
export const partMarks = (s, p) => (alive(p) ? [...new Set(partStatuses(s, p).map((x) => x.k))] : []);

const an = (w) => (/^[aeiou]/i.test(w) ? 'An' : 'A');
const list = (xs) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);
const list2 = list;
// Who wrote it, after its name: · TOLLGATE, in its author's colour (authors.mjs). SPRAWL-00's strays have none.
export const byline = (v) => (v?.author && AUTHORS[v.author] ? `<span class="byline" style="--ac:${AUTHORS[v.author].colour}" title="${esc(AUTHORS[v.author].style)}">· ${esc(AUTHORS[v.author].name)}</span>` : '');
// Its genes, as chips under its bar: the body's dim, what it rolled or was built with bright, ??? until seen. A
// mutation's chip carries its tip (tips.mjs .tag-mut).
export function geneChip(c, extra = '') {
  // WoW's grammar: its name, its kind on a line of its own (Attack type), what it does, then the answer, muted.
  const ax = AXES[c.axis], what = c.catName[0].toUpperCase() + c.catName.slice(1);
  const how = GENES[c.id]?.decode === 'part' ? `Reach research ${TIER.rule} on a part that carries it to learn its rule.` : GENES[c.id]?.decode === 'tell' ? 'Answer it once to learn its rule.' : 'Beat two viruses that carry it to learn its rule.';
  const title = c.packed ? `Packed: ${an(c.catName)} ${c.catName} the Packer hides until it breaks. A scan before the fight reads it.` : !c.name ? `${an(c.catName)} ${c.catName} you haven't seen.` : c.rule ? `${c.name}: ${what}\n${c.rule}${answerLine(c.answer)}` : `${c.name}: ${what}\n${how}`;
  return `<span class="gchip g-${c.src}${c.name ? '' : ' unknown'}${c.packed ? ' packed' : ''}"${c.name ? `style="--ax:${ax.colour}"` : ''} ${extra} title="${esc(title)}">${glyph(c.name ? ax.icon : CATS[c.cat].icon)}${esc(c.name ? c.name.toLowerCase() : '???')}</span>`;
}
function geneChips(s, v) {
  const genes = virusGenes(v);
  if (!genes.length) return '';
  const deep = scannedDeep(s, v), read = scannedRead(s, v);
  return `<p class="gene-line">${genes.map((g) => (packsGene(s, v, g) ? geneChip(packedChip(chipOf(s, g.id, g.src, deep, read)), 'data-packed="1"') : geneChip(chipOf(s, g.id, g.src, deep, read), GENES[g.id].mutation && g.src !== 'boss' ? `data-mut="${g.id}"` : ''))).join('')}</p>`;
}
// A scan on a run: the genome card in the terminal (genome.mjs genomeCard), and on a server's rooms the notice (app.js).
export function scanMarkup(e) {
  const c = e.card, a = AUTHORS[c.author];
  const row = (label, chips) => (chips.length ? `<div class="sc-row"><span class="sc-k">${label}</span><span class="sc-chips">${chips.map((x) => geneChip(x)).join('')}</span></div>` : '');
  return `<div class="scan-card"><div class="sc-head"><b>${esc(c.name)}</b>${a ? `<span class="byline" style="--ac:${a.colour}">· ${esc(a.name)}</span>` : '<span class="byline stray">· unsigned</span>'}<small>Lv ${c.level} · ${esc(c.strain || c.body)}${c.grade > 1 ? ` · v${c.grade}` : ''}</small></div>${a ? `<p class="sc-style">${esc(a.style)}</p>` : ''}${row('body', c.genes.filter((x) => x.src === 'core'))}${row('rolled', c.genes.filter((x) => x.src !== 'core'))}${row('tells', c.tells)}${c.deep ? `<ul class="sc-deep">${[...c.genes, ...c.tells].filter((x) => x.rule && x.state !== 'decoded').map((x) => `<li><b>${esc(x.name)}</b> ${esc(x.rule)}</li>`).join('')}</ul>` : ''}</div>`;
}
// The collection log: every unique and trophy, found or not. Hidden until your first one; one you
// haven't found shows where it comes from (a strain's name only once you've met that strain).
const collSource = (s, src) => !src ? '' : src.kind === 'sprawl' ? 'SPRAWL-00' : src.kind === 'vault' ? (src.floor ? `${floorName(src.floor)} vaults` : `Layer ${src.layer || 1} vaults`)
  : src.kind === 'lair' ? `${floorName(src.floor)} lair boss` : src.kind === 'rare' ? `${floorName(src.floor)} rare spawns` : src.kind === 'thread' ? `Threads on ${floorName(src.floor)}` : src.kind === 'puzzle' ? `${floorName(src.floor)} puzzle boards`
  : src.kind === 'raid' ? 'Crew bosses' : src.kind === 'strain' && !src.id ? 'Strain trophies'
  : src.kind === 'guard' ? `${GUARDS[src.id]?.name || src.id} guard` : src.kind === 'strain' ? (s.met?.[src.id] ? `${STRAINS[src.id]?.name} trophy` : '???')
  : src.kind === 'rogue' ? `${ROGUE.kinds[src.id]?.name || 'Rogue'} servers` : src.kind === 'story' ? 'Storyline' : src.kind === 'contract' ? 'Contract reward' : src.kind === 'store' ? 'Halcyon store'
  : src.kind === 'boss' ? (src.id === 'resident' ? 'A Resident' : BOSSES[src.id]?.name || src.id) : src.kind === 'farm' ? 'KESSLER-FARM-00 packs' : src.kind === 'invasion' ? 'Invasion captures' : src.kind === 'jackpot' ? `Any kill on ${floorName(src.floor)}` : '';
// A native unique's source line: the network you know it from, or just native.
const nativeSource = (s, id) => { const who = homeOf(s, id); return who ? `Native · ${nameOf(s, who)} (${whoLabel(who)})` : 'Native · another network'; };
export function collectionMarkup(s) {
  // Native uniques (network.mjs) count once they're yours to chase: found, named, or native to a network you know.
  const got = s.collection || {}, nets = knownNets(s), all = Object.values(UNIQUES).filter((u) => !isNative(u.id) || got[u.id] || named(s, u.id) || nets.some((w) => sigOf(s, w)?.uniques.includes(u.id)));
  const n = all.filter((u) => got[u.id]).length;
  if (!n) return '';
  const posts = postsOf(s), listenable = (u) => (u.sources || []).some((src) => !['story', 'contract', 'store'].includes(src.kind)) && (!isNative(u.id) || named(s, u.id));
  const rows = all.filter((u) => !setOf(u.id) && !isFactionPiece(u.id)).sort((a, b) => a.level - b.level).map((u) => { // set pieces list under Sets
    const src = (isNative(u.id) ? nativeSource(s, u.id) : collSource(s, (u.sources || [])[0])) + (u.lean ? ` · ${ARCHETYPES[u.lean]?.name || SUBS[u.lean]?.name || u.lean}` : '');
    const boss = (u.sources || []).find((x) => x.kind === 'boss')?.id;
    return got[u.id]
      ? `<li class="on" title="${esc(UNIQUES[u.id].flavour || '')}"><b class="iname r-zeroday">${esc(u.name)}</b><small>Lv ${u.level} · ${esc(src)}</small></li>`
      : `<li${s.listen === u.id && posts ? ' class="heard"' : ''}><span class="coll-q">???</span><small>Lv ${u.level} · ${esc(src)}${boss ? ` · <span class="coll-odds" title="Each kill that drops none of its uniques adds ${Math.round(bossOdds(boss).pity * 100)}%">${Math.round(bossChance(s, boss) * 100)}% a kill</span>` : ''}</small>${posts && listenable(u) ? (s.listen === u.id ? `<span class="tag hot coll-listen" title="Kills on a server running a Listening Post roll for it twice as often">listening</span>` : `<button type="button" class="act dim coll-listen" data-run="listen ${esc(u.id)}" title="Listen for it: twice as often on a server running a Listening Post">listen</button>`) : ''}</li>`;
  }).join('');
  // A set: the crew dungeon's eight, once it's on your map.
  const farm = (s.locations || []).some((l) => l.farm) ? `<p class="coll-set">KESSLER-FARM-00 · ${FARM_UNIQUES.filter((id) => got[id]).length}/${FARM_UNIQUES.length}</p>` : '';
  return `<section class="card coll-card"><h2>Collection · ${n}/${all.length}</h2><div class="sb-bar coll-bar"><i style="width:${Math.round((n / all.length) * 100)}%"></i></div>${farm}<ul class="coll">${rows}</ul>${collectionPieces(s)}${collectionSets(s)}</section>`;
}
// The parts toward a faction piece (faction-gear.mjs) as PARTS.need pips, filled for each held; the count on hover.
// next: the pip the next part fills (a feud card's reward) marked too.
export const partPips = (st, cls = '', next = false) => `<span class="part-pips${cls ? ' ' + cls : ''}" style="--fc:${FX[st.f].color}" title="${esc(`${Math.min(st.parts, st.need)} of ${st.need} parts${st.parts > st.need ? ` (${st.parts} held)` : ''}`)}" role="img" aria-label="${Math.min(st.parts, st.need)} of ${st.need} parts">${Array.from({ length: st.need }, (_, i) => `<i${i < st.parts ? ' class="on"' : next && i === st.parts ? ' class="next"' : ''}></i>`).join('')}</span>`;
// The Collection's faction pieces: one row a faction, its mark, its piece (gold once assembled) and its parts as pips.
export function collectionPieces(s) {
  const rows = Object.keys(PIECES).filter((f) => FX[f]).map((f) => {
    const st = pieceState(s, f), u = UNIQUES[st.id], tip = `${u.flavour || ''} ${FX[f].short}'s piece: a part a feud won for them, ${st.need} to assemble at ${FX[f].hub.name}.`.trim();
    return `<li class="coll-piece${st.found ? ' on' : ''}" style="--fc:${FX[f].color}" title="${esc(tip)}"><b class="iname${st.found ? ' r-zeroday' : ''}">${fIcon(f)}${esc(u.name)}</b>${partPips(st)}<small>${esc(SLOTS[BASES[u.base]?.slot]?.name || '')}${st.held ? ` · Lv ${st.held.level}` : ''}</small></li>`;
  }).join('');
  return rows ? `<h3 class="coll-sets-h coll-pieces-h">Faction pieces</h3><ul class="coll coll-pieces">${rows}</ul>` : '';
}
// Where a set piece drops, once you've found it: its source, and a guard's floor and next-kill chance (its pity).
const pieceSource = (s, u) => {
  const src = (u.sources || [])[0];
  if (src?.kind === 'guard') return `${collSource(s, src)} · floor ${floorOfLayer(src.layer || 1)}+ · <span class="coll-odds" title="${esc('The chance its next kill drops it. Each kill without one adds to it while you lack its piece.')}">${Math.round(guardSetChance(s, src.id) * 100)}% a kill</span>`;
  if (src?.kind === 'story') return `${esc(collSource(s, src))} · Lv ${u.level}`;
  if (SET_PITY[setOf(u.id)?.id] && ['lair', 'thread'].includes(src?.kind)) { // a slow set (sets.mjs SET_PITY): its next chance, its pity on top
    const ctx = { kind: src.kind, floor: Array.isArray(src.floor) ? src.floor[0] : src.floor }, odds = SET_LOOT[src.kind], ev = SET_EVENT[src.kind] || 'kill';
    return `${esc(sourceText(src, SOURCE_NAMES))} · Lv ${u.level}+ · <span class="coll-odds" title="${esc(`The chance the next ${ev} drops a piece: ${Math.round(odds.chance * 100)}%, +${Math.round((odds.pity + SET_PITY[setOf(u.id).id]) * 100)}% for each ${ev} without one while you lack a piece.`)}">${Math.round(setChance(s, ctx) * 100)}% a ${ev}</span>`;
  }
  return `${esc((u.sources || []).map((x) => sourceText(x, SOURCE_NAMES)).join(', '))} · Lv ${u.level}+`; // the loot plan's sources (sets.mjs)
};
const SOURCE_NAMES = { boss: (id) => BOSSES[id]?.name || id, lineage: (id) => FAMILIES[id]?.name || id, author: (id) => AUTHORS[id]?.name || id, puzzle: (id) => PUZZLES[id]?.name || id };
// The Collection's Sets (sets.mjs): one row a set, its pieces found (with where each drops) or ???. The general sets
// first, then the class sets under Tier sets, each row saying it is its class's tier set for level 50.
export function collectionSets(s) {
  const got = s.collection || {};
  const row = (set) => {
    const ids = piecesOf(set.id), have = ids.filter((id) => got[id]).length;
    const pieces = ids.map((id) => (got[id] ? `<li class="on"><b class="iname r-zeroday">${esc(UNIQUES[id].name)}</b><small>${esc(SLOTS[BASES[UNIQUES[id].base]?.slot]?.name || '')} · ${pieceSource(s, UNIQUES[id])}</small></li>` : '<li><span class="coll-q">???</span></li>')).join('');
    const tier = tierLine(set.id);
    return `<li class="coll-set-row${have === ids.length ? ' done' : ''}"><b class="set-name">${esc(set.name)} <span>${have}/${ids.length}</span></b>${tier ? `<small class="set-tier">${esc(tier)}</small>` : ''}<ul class="coll">${pieces}</ul></li>`;
  };
  const all = Object.values(SETS), general = all.filter((x) => !x.tier).map(row).join(''), tiers = all.filter((x) => x.tier).map(row).join('');
  return (general ? `<h3 class="coll-sets-h">Sets</h3><ul class="coll-sets">${general}</ul>` : '') + (tiers ? `<h3 class="coll-sets-h">Tier sets · level 50</h3><ul class="coll-sets">${tiers}</ul>` : '');
}

// What a component does and what answers it (fightread.mjs partRead), for the codex and the board. ??? until decoded.
export function partAbout(p, v = null, s = null) {
  const r = partRead(s, v || { parts: [p] }, p);
  return `${r.does}${answerLine(r.answer)}`;
}
// Floor 2's lair bosses' act rules on their parts (nativeacts.mjs): Tumblers, Round robin, Out of band, Hotfix, the dozer,
// Shatter. Each tag's tooltip: the rule, and the answer.
function nativeTags(s, p) {
  const e = s.encounter, v = e.virus, out = [], tag = (label, tip) => out.push(`<span class="tag hot" title="${esc(tip)}">${label}</span>`);
  const cyc = (n) => `${n} ${n === 1 ? 'cycle' : 'cycles'}`;
  if (v.tumblers && p.lockMax && livingParts(s).some((m) => m.lock === p.id)) tag('tumblers', `Tumblers\nBoss rule\nEvery ${NATIVE.tumblers.every} cycles the ${p.name} casts Tumblers. Compiled, it reboots a broken Mutex, locks the ${p.name} again and hits you for ${Math.round(NATIVE.tumblers.hit * 100)}% of your Integrity. A Deadbolt that lands relocks it too.${answerLine('Keep SIGINT for Tumblers.')}`);
  const open = v.robin && p.kind === 'system' ? robinOpen(s) : null;
  if (open === p) { const n = robinIn(s); tag(`open ${n}`, `Round robin\nBoss rule\nThe ${p.name} is open and takes full damage. The other parts take ${Math.round(NATIVE.robin.shut * 100)}%. The turn moves on in ${cyc(n)}. Every ${NATIVE.robin.cast} cycles the C2 Node casts Roll call, and every part strikes at once.${answerLine('Hit the open part, and SIGINT Roll call.')}`); }
  else if (open) tag('⅔', `Round robin\nBoss rule\nThe ${p.name} is shut and takes ${Math.round(NATIVE.robin.shut * 100)}% damage. The ${open.name} is open.${answerLine('Hit the open part.')}`);
  if (v.oob && p.attack?.effect === 'heal') tag('oob', `Out of band\nBoss rule\nWhen your hit takes a part across a tick, the ${p.name} patches it at once for ${p.attack.amount}. Every ${NATIVE.oob.cast} cycles it casts Forced restart, and the Surge lands ×${NATIVE.oob.restart}.${answerLine('Cross both ticks in one hit, or break the Patcher first. SIGINT Forced restart.')}`);
  if (v.hotfix === true && p.core) tag('hotfix', `Hotfix\nBoss rule\nThe last part you break this act comes back once at 25%.${answerLine('Save a big hit for the last part.')}`);
  if (dozer(s) === p) {
    const a = livingParts(s).find((x) => x.attack?.alarm), alarm = a ? ` and sounds the Alarm for ${a.attack.amount}` : '';
    tag('z ×2', v.rem.terror ? `Night Terror\nBoss rule\nThe ${p.name} dozes and charges, and takes double damage. A hit on it wakes it, calls the charge off${alarm}.${answerLine('Wake it, or take the charge.')}` : `REM\nBoss rule\nThe ${p.name} dozes: its attack waits, and it takes double damage. A hit on it wakes it${alarm}.${answerLine('Hit it when you can take the Alarm, or leave it be.')}`);
  }
  if (v.shatter && p.mimic) tag('shatter', `Shatter\nBoss rule\nOn its beat the ${p.name} plays your hit back as three shards, a third each. A ◆ on you stops one shard.${answerLine('Hold ◆ for the beat, or fire small on it.')}`);
  return out;
}
function partTags(s, p) {
  const e = s.encounter, tags = [], pk = packed(s, e.virus, p); // a Packer standing: a rolled part's rule reads as ???
  if (pk && p.integrity > 0) tags.push(`<span class="tag packed" title="${esc('Packed: its name and rule are hidden until the Packer breaks.')}">${glyph('crate')}???</span>`);
  if (p.veiled && p.armor > 0) tags.push(`<span class="tag" title="${VEIL_NOTE}">veiled</span>`);
  const o = e.objective; // a Priority's mark, and its cycles left (objectives.mjs)
  if (o?.kind === 'priority' && o.part === p.id && !o.failed) tags.push(`<span class="tag prio${o.met ? ' met' : ''}" title="${esc(objTip(s))}" data-tt-kind="Objective">${glyph('target')}${o.met ? '✓' : o.n - e.cycle + 1}</span>`);
  if (p.resisted && e.cycle - p.resisted.cycle <= 1 && p.integrity > 0) tags.push(`<span class="tag hot" data-tt-kind="Status" title="${esc(`Resisted: ${levelGap(s)} ${levelGap(s) === 1 ? 'level' : 'levels'} above you, it shrugged off your ${p.resisted.name}. A part resists your delays and statuses 10% more often for each level it is above you.${answerLine('Fight nearer your level, or lean on plain damage.')}`)}" data-tt-kind="Level gap">resisted</span>`);
  if (p.phase && p.integrity > 0) tags.push(e.cycle % 2 ? '<span class="tag hot" data-tt-kind="Status" title="Out of phase: Your hits pass through it this cycle, and 15% of each command hits you.">phased out</span>' : '<span class="tag you" data-tt-kind="Status" title="In phase: It takes damage this cycle.">in phase</span>');
  if (p.attack?.windup && p.attack.due - e.cycle <= 2 && p.integrity > 0) tags.push(`<span class="tag hot" data-tt-kind="Status" title="Winding up: Deal ${p.attack.windup} damage to it before it lands to call it off.">wind-up ${p.attack.wound || 0}/${p.attack.windup}</span>`);
  if (p.enrage && p.integrity > 0 && p.integrity < p.max / 2) tags.push('<span class="tag hot" data-tt-kind="Part rule" title="Enraged: It deals 30% more damage below half Integrity.">enraged</span>');
  // A Keyring's re-arm, a Mutex's lock and its relock: the tether between the rows says them (boardMarkup tethers).
  if (p.attack?.grow && p.integrity > 0) tags.push(`<span class="tag hot" data-tt-kind="Part rule" title="Trace-back: It deals more damage every cycle the fight lasts.">+${p.attack.bonus || 0}</span>`);
  if (p.ratchet && p.integrity > 0) { const now = heatOf(p, e.cycle); tags.push(`<span class="tag hot esc" data-tt-kind="Part rule" title="${esc(`${p.ratchet.name}: From cycle ${p.ratchet.from + 1}, deals damage to you every cycle while the ${p.name} stands. The damage grows by ${p.ratchet.amount} every ${p.ratchet.every} cycles. Purge or Rollback starts it over.${answerLine(`Break the ${p.name} early.`)}`)}">▲ ratchet${now ? ` ${now}` : ''}</span>`); }
  if (p.echo && p.integrity > 0) tags.push('<span class="tag hot" data-tt-kind="Part rule" title="Echoing: While it stands, every hit you take repeats a cycle later at half damage.">echoing</span>');
  const ap = appraisedOf(s); // Kestrel's Appraisal (faction-gear.mjs): its next hit, and more damage to it until it breaks
  if (ap?.part === p.id && p.integrity > 0) tags.push(`<span class="tag you appraised" title="${esc(`${ap.name}: you deal ${ap.value}% more to it until it breaks.${p.attack ? ` Its next hit: ${blocked(s, attackAmount(p))}.` : ''}`)}">${glyph('f-kestrel')}${p.attack ? `−${blocked(s, attackAmount(p))}` : `+${ap.value}%`}</span>`);
  // A breach's rolled mutation lives on a part (breach.mjs): break the part and the rule ends.
  for (const id of p.integrity > 0 ? p.carries || [] : []) tags.push(`<span class="tag hot carrier" title="${esc(`${GENES[id]?.name || id}: ${GENES[id]?.does || ''} Breaking this part ends the rule.`)}">${esc((GENES[id]?.name || id).toLowerCase())}</span>`);
  // Mutations: an Adaptive part one more cycle of hits from hardening; damage a Rerouting virus moved here.
  if (mutated(s, 'adaptive') && p.integrity > 0 && p.adaptRun >= 2 && p.adaptAt === e.cycle - 1) tags.push('<span class="tag hot" title="Adapting: Gains 1 ◆ at the end of this cycle if your commands hit it again.">adapting</span>');
  if (p.rerouted && p.integrity > 0) tags.push(`<span class="tag hot" title="Rerouted: its attack deals ${p.rerouted} more damage, passed on from a broken part">+${p.rerouted} rerouted</span>`);
  // Parts that change the fight (data.mjs FAMILIES): a Tripwire, the C2 Node, the parts gone loud.
  const T = CONFIG.tripwire, pc = (k) => Math.round((k - 1) * 100);
  const sooner = p.loudSooner ?? T.sooner;
  if (p.deadman && p.integrity > 0 && !pk) tags.push(`<span class="tag hot" title="${esc(`Tripwire: Breaking it while other parts stand makes them deal ${pc(T.loud)}% more damage and attack ${sooner} ${sooner === 1 ? 'cycle' : 'cycles'} sooner. They also take ${pc(T.taken)}% more damage and lose their ◆.${answerLine('Break it last, or first if the rest fall fast.')}`)}">tripwire</span>`);
  if (p.loud && p.integrity > 0) tags.push(`<span class="tag hot" title="${esc(`Loud: deals ${pc(T.loud)}% more damage and attacks a cycle sooner. Takes ${pc(T.taken)}% more damage, and its ◆ are gone.`)}">loud</span>`);
  // A Lockbox's held damage (docs/puzzle-levers.md 3.4): yours, in your teal.
  for (const h of p.integrity > 0 && !pk ? heldOf(s, p) : []) tags.push(`<span class="tag you held" title="${esc(`Held: the ${p.name} holds ${h.held} of your damage on the ${h.partner.name}. When it breaks, half of it, ${h.land}, lands on the ${h.partner.name} at once.`)}">${glyph('unlock')}held ${h.held}</span>`);
  // Fallback (combat.mjs): the part that takes over its partner's attack when the partner breaks first.
  if (p.rival) { const v = s.rooms?.visit?.rival, P = v && rivalP(v); if (P) tags.push(`<span class="tag hot" title="${esc(`${p.name}\nPart · added by ${P.name}, read from how you won their last fight.`)}">+ ${esc(P.name)}</span>`); }
  if (p.fallback && p.integrity > 0) { const t = e.virus.parts.find((x) => x.id === p.fallback); if (p.tookOver) tags.push(`<span class="tag hot" title="${esc(`Took over: took over the ${t?.name || 'broken part'}'s ${t?.attack?.name || 'attack'} when the ${t?.name || 'other part'} broke.`)}">took over</span>`); else if (t && t.integrity > 0 && t.attack) tags.push(`<span class="tag hot" title="${esc(`Fallback: if the ${t.name} breaks first, the ${p.name} takes over its ${t.attack.name}.`)}">fallback</span>`); }
  // The parts plan (data.mjs BASICS, genes.mjs): an Accumulator's charge, a Hotspot's glow, the Idle Timer's countdown on
  // the signature's row, an Obfuscator's smoke.
  if (p.accum && p.attack && p.integrity > 0) { const n = Math.max(0, p.attack.due - e.cycle), k = p.attack.interval, f = Math.max(0, Math.min(k, k - n)); tags.push(`<span class="tag hot accum" title="${esc(`${p.attack.name}: lands ${n <= 0 ? 'this cycle' : n === 1 ? 'next cycle' : `in ${n} cycles`} and deals ${blocked(s, attackAmount(p))} damage to you.`)}">${glyph('damage')}<i class="acc-bar"><b style="width:${Math.round((f / k) * 100)}%"></b></i></span>`); }
  if (p.hotspot && p.integrity > 0 && !pk) tags.push(`<span class="tag hot hotspot" title="${esc('Hot: when your command hits it, the virus\'s next attack 2 or more cycles away becomes a charge. Burns and helpers do not set it off.')}">${glyph('burn')}hot</span>`);
  const idler = p.special && p.integrity > 0 && e.virus.parts.find((x) => x.idle && x.integrity > 0 && !packed(s, e.virus, x));
  if (idler) { const left = Math.max(0, idler.idle - (e.cycle - (e.virus.idleHit || 0))); tags.push(`<span class="tag${left <= 2 ? ' hot' : ''} idlepips" title="${esc(`${idler.name}: ${left ? `every part re-arms to full ◆ in ${left} ${left === 1 ? 'cycle' : 'cycles'}` : 'every part re-arms at the end of this cycle'} unless your command hits the ${p.name}.`)}">${glyph('clock')}${'●'.repeat(left)}<i>${'○'.repeat(Math.max(0, idler.idle - left))}</i></span>`); }
  if (p.obfuscate && p.integrity > 0) tags.push(`<span class="tag" title="Smoke: While it stands, every part hides its timers, even parts with no ◆. ${p.exe ? 'Tag reveals nothing.' : 'Tag still reveals one timer.'}">smoke</span>`);
  // The parts plan's P2: a Limiter's cap, a Spare on standby, a Damper's dropped kind, a Cold Store's thaw.
  const capN = p.integrity > 0 && !pk ? capOf(s, p) : null; // its own Limiter's, or a Limiter.exe's on every part
  if (capN) tags.push(`<span class="tag limcap" title="${esc(`Limiter: no single hit takes more than ${capN} of its Integrity. Damage past the cap is lost.${answerLine('Use many small hits.')}`)}">${glyph('shield')}cap ${capN}</span>`);
  if (asleep(p) && p.integrity > 0 && !pk) tags.push(`<span class="tag standby" title="${esc(p.bootAt ? `Booting: boots ${p.bootAt - e.cycle <= 0 ? 'at the end of this cycle' : `in ${p.bootAt - e.cycle} ${p.bootAt - e.cycle === 1 ? 'cycle' : 'cycles'}`} with the ${p.bootFrom?.name || 'signature'}'s attack. Drops its ◆ as it boots.${answerLine('Break it first, or once it boots.')}` : `Standby: sleeps under its ◆ until the signature part breaks. Then boots with its attack and drops its ◆.${answerLine('Pay for its ◆ asleep, or its Integrity once booted.')}`)}">${glyph('snapshot')}${p.bootAt ? 'booting' : 'standby'}</span>`);
  if (p.damper && p.integrity > 0 && !pk) { const k = DAMPED[p.damperKind] || DAMPED.burn; tags.push(`<span class="tag damper${p.armor > 0 ? '' : ' off'}" title="${esc(p.armor > 0 ? `Damper: while it wears ◆, immune to damage from ${k.many}${p.damperKind2 ? ` and ${DAMPED[p.damperKind2].many}` : ''}. ${p.damperKind2 ? 'They' : k.many[0].toUpperCase() + k.many.slice(1)} still break its ◆.` : `Damper: stripped. ${k.many[0].toUpperCase() + k.many.slice(1)} damage it again until its ◆ patches back.`)}">${glyph(k.icon)}<s>${esc(k.short)}</s></span>`); }
  if (frozenNow(s, p) && !pk) { const k = p.thawAt ?? p.frozen, f = Math.max(0, Math.min(1, (e.cycle - 1) / k)), n = k - e.cycle + 1; tags.push(`<span class="tag frost" title="${esc(`Frozen: off the timeline and immune to damage. Thaws ${n <= 1 ? 'at the end of this cycle' : `in ${n} cycles`}. Its first hit lands 2 cycles after the thaw.`)}">${glyph('clock')}<i class="thaw-bar"><b style="width:${Math.round(f * 100)}%"></b></i></span>`); }
  // The solo bosses (docs/solo-bosses.md): the ♛ part, RELAY-KING's Broadcast, REPO MAN's Liens, HOLLOW CHOIR's Round.
  const v = e.virus;
  if (p.core && p.integrity > 0 && !isLandlord(v)) tags.push(`<span class="tag hot crown" title="${esc(`${p.name}\nBoss part\nIt carries the boss's signature.${e.actBars ? ' Break every part to end the act.' : ''}`)}">♛</span>`);
  // The act rules on the board (combat.mjs bossPhases): RELAY-KING's Crown Hop and Flood, the Resident's act 3.
  if (p.core && p.integrity > 0 && v.hop === true) tags.push(`<span class="tag hot" title="${esc(`Crown Hop\nBoss rule\nWhen the ${p.name} crosses half, the ♛ hops to the healthiest other part, and the two swap how full they are. Once this act.${answerLine('Bring the other parts down first, so the swap gives little back.')}`)}">${glyph('relay')}hop</span>`);
  if (p.broadcast && p.integrity > 0 && v.flood) tags.push(`<span class="tag hot" title="${esc(`Flood\nBoss rule\nEach ${p.attack?.name || 'Broadcast'} that lands hatches a fragment on every part, up to ${CONFIG.fragmentCap} on the board.${answerLine('Cut the Broadcast, or break parts before it lands.')}`)}">flood</span>`);
  // The Resident's Rent (acts.mjs): a ⌂ on each part you haven't hit this act, and their count on its ♛.
  if (v.rent && p.integrity > 0 && livingParts(s).some((x) => x.core)) {
    if (unhit(p)) tags.push(`<span class="tag hot untouched" title="${esc(`Untouched
Not hit this act
It adds ${Math.round(RENT.per * 100)}% of your max to the next Rent.${answerLine('Hit it once.')}`)}">⌂</span>`);
    if (p.core) { const n = livingParts(s).filter(unhit).length; tags.push(`<span class="tag hot deed" title="${esc(`Rent
Boss rule
The ${p.name} charges Rent every ${v.rent.every} cycles, more for each part you haven't hit this act. ${n === 1 ? 'One is' : `${n} are`} untouched now.${answerLine('Leave no part untouched.')}`)}">⌂ ${n}</span>`); }
  }
  if (p.broadcast && p.attack && p.integrity > 0) { const n = livingParts(s).filter((x) => x.kind === 'fragment').length, each = Math.round(p.attack.amount * (p.fanin || 0)); tags.push(`<span class="tag hot" title="${esc(`Broadcast\nBoss rule\nThe ${p.name}'s ${p.attack.name} deals ${each} more damage for each fragment on the board.${answerLine('Clear the fragments before it lands, or cut it.')}`)}">${glyph('relay')}×${n}</span>`); }
  if (p.lien && p.integrity > 0) { const n = v.liens || 0, each = Math.round(p.attack ? p.attack.amount * p.lien * (v.interest || 1) : 0); tags.push(`<span class="tag hot liens" title="${esc(`Lien\nBoss rule\nEach of your commands that a ◆ absorbs puts a Lien on the ${p.name}. Each Lien adds ${each} damage to its ${p.attack?.name || 'Collection'}${v.interest > 1 ? ' (Interest: it counts twice)' : ''}. A Collection clears all Liens when it lands or is cut.${v.repo ? ' One that lands puts a ◆ back for each Lien.' : ''}${answerLine('Break ◆ with strips, burns or helpers. Cut the Collection.')}`)}">§${n}</span>`); }
  // A Resident (landlord.mjs): each part's rule, and what a cut on it does.
  if (isLandlord(v) && p.integrity > 0) for (const [g, n, tip, off] of residentTags(s, p)) tags.push(`<span class="tag hot ll${off ? ' off' : ''}" title="${esc(tip)}">${glyph(g, 'tag-ico')}${esc(n)}</span>`); // a glyph and a number; the rule in its tooltip
  for (const x of p.integrity > 0 ? floorTags(s, p) : []) tags.push(x); // the floor 2 and 3 bosses (floorbosses.mjs)
  for (const x of p.integrity > 0 ? nativeTags(s, p) : []) tags.push(x); // floor 2's lair bosses' act rules (nativeacts.mjs)
  if (p.mimic && v.round && p.integrity > 0) tags.push(`<span class="tag hot" title="${esc(`Round\nBoss rule\nOn its beat the ${p.name} plays back your last three commands: the one you fire on the beat and the two before it. A cycle you hold adds nothing.${answerLine('Hold or fire small in the two cycles before a beat.')}`)}">round</span>`);
  if (p.command && p.integrity > 0) tags.push(`<span class="tag hot" title="${esc(`${p.name}: Fragments deal ${Math.round((p.gnaw ?? CONFIG.c2.gnaw) * 100)}% more damage while it stands. When it breaks, every fragment drops.`)}">commands fragments</span>`);
  for (const [text, tip, kind] of bodyTags(s, p)) tags.push(`<span class="tag ${kind}" title="${esc(tip)}">${kind === 'adpay' ? glyph('credits', 'tag-ico') : ''}${esc(text)}</span>`); // an Ad's pay: the credits icon // a server room's bodies (families.mjs)
  // A packed part: no tag of its own rule says what it is. Its ??? tag, its veil and what you put on it stay.
  return (pk ? tags.filter((t) => /^<span class="tag (packed|you|daemon)\b/.test(t) || t.includes(`title="${VEIL_NOTE}"`)) : tags).join('');
}

// A Resident's part tags (landlord.mjs): [text, tooltip], each tooltip its rule, what a cut does and the answer.
function residentTags(s, p) {
  const v = s.encounter.virus, a = p.attack, L = LANDLORD, out = [], pc = (x) => Math.round(x * 100);
  const x = shuffleOn(s), named = (id) => v.parts.find((q) => q.id === id)?.name, n = x ? x.until - s.encounter.cycle + 1 : 0;
  if (x && x.from === p.id) out.push(['target', `⇢${n}`, `Shuffled\nBoss rule\nMoves your hits on the ${p.name} to the ${named(x.to)} for ${n} more ${n === 1 ? 'cycle' : 'cycles'}.${answerLine('Hit another part until it ends.')}`]);
  if (x && x.to === p.id) out.push(['target', `⇠${n}`, `Shuffled\nBoss rule\nTakes your hits on the ${named(x.from)} for ${n} more ${n === 1 ? 'cycle' : 'cycles'}.${answerLine('Hit another part until it ends.')}`]);
  if (!a) return out;
  if (p.role === 'collector') out.push(['hit', `+${a.lift || 0}`, `Collection\nBoss rule\nHits ${a.lift || 0} harder now. Grows with all the damage you deal the boss, up to ${pc(L.collect * L.most)}% of your max.${answerLine('Break it before it grows.')}`]);
  if (p.role === 'defragger') out.push(['lock', `${L.silence}`, `Lockout\nBoss rule\nTakes every skill but key 1 offline for ${L.silence} cycles. The ${p.name} casts it every other move, between Defrags.${answerLine('Cut the Lockout.')}`, residentMove(s, p).name !== 'Lockout']);
  if (p.role === 'reimager') { const b = brokenOf(s, p); out.push(['restart', `${pc(L.restore)}%`, `Reimage\nBoss rule\nBrings a broken part back at ${pc(L.restore)}% with its ◆. The ${p.name} casts it every other move while a part is broken, and heals another part ${pc(L.heal)}% otherwise.${answerLine('Cut the Reimage.')}`, !b]); }
  if (p.role === 'bouncer') out.push(['mirror', `${pc(L.bounce)}%`, `Bounce\nBoss rule\nCuts the damage every part takes by ${pc(1 - L.taken)}% while it holds. Bounces ${pc(L.bounce)}% of your hits on the other parts back at you. A cut drops it until its next Bounce.${answerLine('Hit the Bouncer, or cut it.')}`, !guardUp(s)]);
  if (p.role === 'shuffler') { const y = shufflePair(s); out.push(['target', `${L.shuffle}`, `Shuffle\nBoss rule\nHits you, then for ${L.shuffle} cycles moves your hits on the most hurt part to the healthiest.${y ? ` Next, the ${y.from.name}'s go to the ${y.to.name}.` : ''}${answerLine('Cut the Shuffle.')}`]); }
  if (p.role === 'ddoser') { const k = infectedKey(s); out.push(['st-infested', k ? `×${k.n + 1}` : '', `Infect\nBoss rule\nInfects your last skill. Each use of it deals you ${pc(L.infect)}% of your max, ${pc(L.infect)}% more each time. A cut cleans the key.${answerLine('Cut the Infect, or rest the key.')}`, !k]); }
  if (p.role === 'hotrod') out.push(['booster', `+${pc(L.nitro - 1)}%`, `Nitro\nBoss rule\nMakes the other parts hit ${pc(L.nitro - 1)}% harder and come a cycle sooner, until its next Nitro. A cut ends it.${answerLine('Break it first.')}`, !nitroOn(s)]);
  return out;
}

// Your own effects: shields up, helpers running.
// Standing effects on you (no timer): { name, kind, tip, g, n }. g: its glyph (glyphs.mjs); n: the number on its corner.
function youStanding(s) {
  const e = s.encounter, out = [];
  const add = (name, kind, tip, g, n = 0) => out.push({ name, kind, tip, g, n });
  if (e.encrypt > 0) add('Encrypted', 'hot', `Deals ${e.encrypt} damage to you every cycle until the Encryptor breaks. A ◆ stops the next Encrypt.${answerLine('Wipe it with Purge, Scrub or Rollback.')}`, 'cipher', e.encrypt);
  for (const p of e.virus.parts) { const heat = alive(p) ? heatOf(p, e.cycle) : 0; if (heat) add('Ratcheted', 'hot', `Deals ${heat} damage to you every cycle until the ${p.name} breaks. It grows by ${p.ratchet.amount} every ${p.ratchet.every} cycles.${answerLine('Restart it with Purge or Rollback.')}`, 'repair', heat); }
  if (rootkitReady(s)) add('Rootkit', 'you', 'Makes your first hit this fight ignore armor.', 'kernel');
  if (slottedDaemons(s).includes('snapshot') && !e.once?.['dmn-snapshot']) add('Snapshot', 'you', daemonText('snapshot', daemonLevel(s, 'snapshot')), 'snapshot');
  if (e.chits > 0) add('Armor', 'you', 'Stops one attack on you for each ◆, however big.', 'reduction', e.chits);
  if (e.shield > 0) add('Shield', 'you', `Absorbs the next ${e.shield} damage from attacks.`, 'shield', e.shield);
  if (e.badBlock?.left > 0) add('Cracked', 'hot', `Cuts up to ${e.badBlock.left} from your next heals.${answerLine('Clear it with Purge, Scrub, Rollback or Rotate Keys.')}`, 'st-buckled', e.badBlock.left);
  if (e.helpers?.length) add('Helpers', 'daemon', `${e.helpers.length === 1 ? 'Hits' : 'Each hits'} after you every cycle.`, 'daemon', e.helpers.length);
  for (const x of raidMarks(s, s)) add(x.name, x.kind, x.tip, x.g, x.n); // a crew boss: Thermal Stress, Corruption, encrypted sectors, marks, aggro
  return out;
}

// Timed effects on you: { name, value, cycles, kind, title, g }. g: its glyph (glyphs.mjs). Now = this cycle.
export function statusSpans(s) {
  const e = s.encounter, out = [];
  const add = (name, until, kind, title, value = '', g = kind === 'hot' ? 'debuff' : 'buff') => { if (until >= e.cycle) out.push({ name, value, cycles: until - e.cycle + 1, kind, title, g }); };
  const st = momentumStacks(s);
  if (st) add('Momentum', e.momentum.until, 'you', `Increases your damage by ${Math.round(momentumBonus(s) * 100)}%. Each break adds a stack, up to ${momentumCap(s)}, and restarts the timer.`, `+${Math.round(momentumBonus(s) * 100)}%${st > 1 ? ` ×${st}` : ''}`, 'buff');
  const tb = turboOn(e); // an Overclocker crewmate's Turbo Boost
  if (tb) add('Turbo', tb.until, 'you', `Increases your damage by ${Math.round((tb.dealt - 1) * 100)}% and the damage you take by ${Math.round((tb.taken - 1) * 100)}%. It comes from ${tb.who === 'you' ? 'your' : `${tb.who}'s`} Turbo Boost.`, `+${Math.round((tb.dealt - 1) * 100)}% · +${Math.round((tb.taken - 1) * 100)}% taken`, 'booster');
  const helpOf = (k) => (ABILITIES[k]?.help || '').replace(/^[^—]*— /, '');
  for (const [k, until] of Object.entries(e.buffs || {})) if (k !== 'null-route') add(k === 'sinkhole' ? 'Drawing fire' : k === 'stolen' ? 'Stolen cast' : ABILITIES[k]?.name || k, until, 'you', k === 'sinkhole' ? 'Draws every attack onto you.' : k === 'stolen' ? 'Increases the damage of your hits by 35%.' : helpOf(k), '', k === 'sinkhole' ? 'target' : k === 'stolen' ? 'capture' : 'buff');
  add('Null-routed', e.buffs?.['null-route'] ?? -1, 'you', "Makes this cycle's attacks miss you. Your next skill is a critical strike.", '', 'evasion');
  // What a tell that landed left on you (tells.mjs): Corrupted, a hung command, a skill knocked offline.
  if (e.corrupt) add('Corrupted', e.cycle + e.corrupt.left - 1, 'hot', `Deals ${e.corrupt.amount} damage to you every cycle.${answerLine('Cleanse it with Purge, Scrub or Rollback.')}`, `−${e.corrupt.amount}`, 'st-poisoned');
  if (e.hung >= e.cycle) add('Hung', e.hung, 'hot', 'Stops your command from firing this cycle.', '', 'stall');
  add('Throttled', e.throttledUntil ?? -1, 'hot', `Lowers the damage of your hits to ${Math.round(TELL.copy.throttled * 100)}%. Burns and helpers deal full damage.`, `${Math.round(TELL.copy.throttled * 100)}% hits`, 'st-throttled');
  if (silencedNow(s)) add('Locked out', e.silenced, 'hot', 'Keeps every skill but key 1 from firing.', '', 'cut'); // a Resident's Lockout (landlord.mjs)
  for (const [id, until] of Object.entries(e.locked || {})) add(`${ABILITIES[id]?.name || id} offline`, until, 'hot', 'Keeps this skill from firing.', '', 'cut');
  if (e.lockArmed) add('Lock armed', e.cycle, 'hot', `Locks the first command you fire for 3 cycles, key 1 included.${answerLine('Fire a skill that is cooling anyway.')}`, '', 'lock');
  if (e.virus?.buffs?.overclock >= e.cycle) add('Overclocked', e.virus.buffs.overclock, 'hot', 'Doubles the damage every part of the virus takes. Every attack comes a cycle sooner.', '×2', 'damage');
  for (const x of youMarks(s)) add(x.name, x.until, 'hot', x.title, x.value || '', x.g); // the mechanics list's statuses on you (mechanics.mjs)
  add('Scrambled', e.scrambleUntil ?? -1, 'hot', `Gives each of your attacks a ${Math.round(CONFIG.scramble.chance * 100)}% chance to hit you instead, at ${Math.round(CONFIG.scramble.self * 100)}% damage.`, `${Math.round(CONFIG.scramble.chance * 100)}% self-hit`, 'fuzzer');
  return out;
}

// The interrupt (interrupt.mjs, every fight but a crew boss's): two ticks on a part's bar at 50% and 25%. A spent one
// goes hollow; a boss's core part under rule (a) has phase ticks instead.
// The floor 2, 3 and 4 bosses' marks (floorbosses.mjs), each with its rule in WoW's grammar: CENTRIFUGE's bid on the Gavel
// and the buyer a part came from, SHAKEDOWN's Ransom Clock on its ♛, SHOULDER SURFER's window and log on the Logger,
// RECURSION's top frame and its Call, NIGHT DESK's pending trades and table, BYZANTINE's vote, CAMSWARM's sweep.
function floorTags(s, p) {
  const e = s.encounter, v = e.virus, out = [], when = (n) => (n <= 0 ? 'this cycle' : n === 1 ? 'next cycle' : `in ${n} cycles`);
  const tag = (cls, tip, body) => out.push(`<span class="tag ${cls}" title="${esc(tip)}">${body}</span>`);
  // PAGE NINE: Insured now, and next.
  if (v.prem) {
    const now = insuredAt(s).includes(p), next = !now && insuredAt(s, 1).includes(p);
    if (now) tag('hot insured', `Insured\nBoss rule\nDamage on the ${p.name} comes back at the end of this cycle, and it can't break.${v.prem.claim ? ' What comes back hits you too.' : ' Your direct hits on it cost you a quarter of what they deal.'}${answerLine('Hit a part that isn\'t Insured.')}`, 'insured');
    if (next) tag('insured', `Insured next\nBoss rule\nThe ${p.name} is Insured next cycle. Cover moves in order: Policy, Premium, Claims.`, 'next');
  }
  if (p.gavel && p.attack && v.bid) {
    const k = p.attack.interval, who = BUYER[nextBuyer(v)], spec = BOSSES[v.boss].buyers[nextBuyer(v)];
    tag(k <= FB.bid.fast ? 'hot bid' : 'bid', `Bidding\nBoss rule\nThe ${p.name}'s Surge comes every ${k} cycles, and each one that lands spins it faster. A Surge at every 2 sells to ${who}: its ${spec.name} joins the fight${v.bid.lots > 1 ? ', with a second buyer' : ''}. ${v.bid.reserve ? 'A delay or Throttle steps it back one.' : 'A delay or Throttle takes it back to every 4.'} Each sale heals the Rotor ${Math.round(FB.bid.heal * 100)}% of its max and makes the Surge ${Math.round(FB.bid.sold * 100)}% harder for the act${v.bid.sold ? ` (${v.bid.sold} so far)` : ''}. Each command you aim at the Gavel while the Rotor stands is a bid: it spins one faster.${answerLine('Leave the Gavel for last. Delay, Throttle or SIGINT it at every 2.')}`, `${glyph('clock')}${k} · ${esc(who)}`);
  }
  if (p.buyer) tag('', `${p.name}\nBought by ${BUYER[p.buyer]}\nIt joined when the Gavel sold.`, esc(BUYER[p.buyer]));
  if (p.core && v.ransom) {
    const L = v.ransom.left, k = leakOf(v), n = Math.round(defender(s).max * k);
    tag(L <= 3 ? 'hot ransom' : 'ransom', `Ransom Clock\nBoss rule\nIt leaks ${n} (${Math.round(k * 100)}% of your max) ${when(L - 1)}, then restarts at ${FB.ransom.restart}. Each leak in an act takes ${Math.round(FB.ransom.grow * 100)}% more than the last, up to ${Math.round(FB.ransom.most * 100)}%, and each act starts a new clock. Breaking a Demand while the Collector stands halves the time left. A Deadline that lands adds ${FB.ransom.pay} cycles. One you call off buys nothing.${v.ransom.notice ? ' Each leak re-arms the Demand and brings the Lockbox back.' : ''}${answerLine('Let a Deadline land when the clock would run out first.')}`, `${glyph('clock')}${L}`);
  }
  const lev = leverLeft(s, p);
  if (lev != null) tag(lev <= 0 ? 'hot' : '', `Leverage\nBoss rule\nThe ${p.name} loses at most ${Math.round(FB.ransom.lever * 100)}% of its max a cycle: ${lev} more this cycle. The rest of a hit is lost.${answerLine('Fit your hit to the cap. Keep the Demands standing.')}`, `cap ${lev}`);
  if (p.syncOnly && v.surf) {
    const shut = e.cycle % 2 === 1, d = dumpOf(s);
    tag(shut ? 'hot window' : 'window', `Replay\nBoss rule\nThe Sync Window ${shut ? 'is shut this cycle and opens next cycle' : 'is open this cycle'}. The ${p.name} takes damage only from commands fired in it, and logs each one fired outside it: ${e.keylog || 0} of ${FB.surf.log}. At ${FB.surf.log} its Dump plays back ${d ? `your ${ABILITIES[d.id]?.name || d.id} for ${d.amount}` : 'your last logged command'}${v.surf.dumps ? `, ${Math.round(FB.surf.grow * v.surf.dumps * 100)}% harder for the Dumps before it` : ''}. Each Dump that plays your command back makes the next ${Math.round(FB.surf.grow * 100)}% bigger.${v.surf.top ? ' The log never clears now.' : ''}${answerLine('Fire at it in the window. On a shut cycle, hold or fire small.')}`, `${shut ? 'shut' : 'open'} · ${e.keylog || 0}/${FB.surf.log}`);
    if (v.surf.again) { const n = v.surf.again - e.cycle; tag('hot', `Again\nBoss rule\nOn its beat, ${when(n)}, the ${p.name} plays your last three commands back at you, each at ${Math.round(FB.surf.echo * 100)}%.${answerLine('Hold or fire small in the two cycles before the beat.')}`, `again ${Math.max(0, n)}`); }
  }
  if (p.frame != null && v.stack) {
    const top = topFrame(s), n = v.stack.callAt - e.cycle;
    if (p === top) tag(canCall(p) ? 'hot call' : 'call', `Top frame\nBoss rule\nYour one-part commands land on it, whichever frame you aim at. ${canCall(p) ? `It Calls ${when(n)}: a new frame on top at 60% of its max.` : 'Under a quarter of its max, it cannot Call.'}${v.stack.ret ? ' A frame that breaks makes the one beneath attack a cycle sooner and 50% harder.' : ''} Each Call brings the next one a cycle sooner (down to every ${FB.stack.soonest}) and makes every frame hit ${Math.round(FB.stack.deeper * 100)}% harder${v.stack.calls ? `: +${Math.round((depthOf(v) - 1) * 100)}% now` : ''}.${answerLine('SIGINT the Call, break the frame before it, or leave it under a quarter.')}`, canCall(p) ? `${glyph('clock')}call ${Math.max(0, n)}` : 'top');
    else tag('dim', `Frame\nBoss rule\nUnder the top frame. Only burns, helpers and area hits reach it.`, 'stacked');
    if (p.core && v.stack.overflow) tag(frames(s).length >= FB.stack.overflow - 1 ? 'hot' : '', `Overflow\nBoss rule\nAt ${FB.stack.overflow} frames every frame attacks at once.${answerLine('Keep the stack at four or fewer.')}`, `${frames(s).length}/${FB.stack.overflow}`);
  }
  const pct = (x) => Math.round(x * 100);
  // NIGHT DESK: the trades waiting on a part, the table on its ♛, its traders.
  if (v.desk) {
    const all = pendingOf(s), sum = (xs) => xs.reduce((n, t) => n + tradeOf(s, t), 0);
    if (p.pending?.length) { const n = sum(p.pending); tag('hot trade', `Pending ${p.pending.length === 1 ? 'trade' : 'trades'}\nBoss rule\n${p.pending.length === 1 ? 'One trade waits' : `${p.pending.length} trades wait`} on the ${p.name}: ${n} in full. Your one-part command on the ${p.name} settles ${p.pending.length === 1 ? 'it' : 'them'} on you at half, for ${Math.round(n * FB.desk.half)}.${v.desk.night != null ? ` Each grows ${pct(FB.desk.grow)}% a cycle.` : ''}${v.desk.call ? ' The Desk\'s Margin Call settles every trade in full.' : ''}${answerLine('Settle before the table fills.')}`, `${glyph('clock')}${p.pending.length} · ${n}`); }
    if (p.core) tag(all.length >= FB.desk.full - 1 ? 'hot table' : 'table', `No Timeout\nBoss rule\nIts attacks never land. They wait as pending trades: ${all.length} of ${FB.desk.full}. At ${FB.desk.full}, every trade settles on you in full${all.length ? ` (${sum(all)} now)` : ''}, and each trade after that opens ${pct(FB.desk.margin)}% bigger${v.desk.margin ? ` (+${pct(FB.desk.margin * v.desk.margin)}% so far)` : ''}. No single hit takes more than ${pct(FB.desk.limit)}% of the ${p.name}'s max.${answerLine('Hit a part to settle its trades at half.')}`, `${all.length}/${FB.desk.full}`);
    if (p.role === 'trader') tag('dim', `${p.name}\nOn the books\nIt takes no damage while the Desk stands, and goes when the Desk breaks. Your one-part command on it settles its trades.`, 'books');
  }
  // BYZANTINE: the vote on the Node it would restore, the traitor, the Hard fork.
  if (v.vote && p.role === 'node') {
    const x = voteOf(s), n = v.vote.at - e.cycle;
    if (x && p === x.low) tag(x.passes ? 'hot vote' : 'vote', `Vote\nBoss rule\nThe Nodes vote ${when(n)}. ${x.passes ? `It passes: the ${p.name} is ${pct(FB.vote.pass)}% or more under ${x.turned ? 'the healthiest Node' : 'the average'}, and is restored by ${x.gain}.` : `It fails: no Node is ${pct(FB.vote.pass)}% under ${x.turned ? 'the healthiest Node' : 'the average'}.`} Each vote that passes makes every Node hit ${pct(FB.vote.harder)}% harder for the act${v.vote.passed ? ` (+${pct(FB.vote.harder * v.vote.passed)}% now)` : ''}. No single hit takes more than ${pct(FB.vote.limit)}% of a Node's max.${answerLine(`Keep the Nodes within ${pct(FB.vote.pass)}%, then break one between two votes.`)}`, `${glyph('clock')}vote ${Math.max(0, n)}${x.passes ? ` · +${x.gain}` : ''}`);
    if (p.id === v.vote.traitor) tag(x?.turned ? 'hot' : '', `Traitor\nBoss rule\nWhile the ${p.name} is not the most damaged Node, a vote restores the most damaged Node to the healthiest Node's level.${answerLine('Keep it the most damaged Node.')}`, 'traitor');
    if (v.vote.fork && p === nodesOf(s)[0]) tag(forkOf(s) ? 'hot' : '', `Hard fork\nBoss rule\nEvery broken Node returned as the phase started. A Node that breaks now returns at the next vote, at the others' average, unless every other Node is under half.${answerLine('Bring every Node under half before you break one.')}`, 'fork');
  }
  // CAMSWARM: the sweep and the Lockout on the Hive, a fragment's fuse, a Camera.
  if (v.swarm) {
    const n = v.swarm.at - e.cycle, h = hatchers(s), host = parentOf(s, p);
    if (p.core) tag(h.length ? 'hot sweep' : 'sweep', `Telnet Sweep\nBoss rule\nIt sweeps ${when(n)}. Each part under half its Integrity hatches a fragment and shields it: ${h.length ? h.map((x) => x.name).join(', ') : 'none'} now. The ${p.name} never hatches. Each fragment hatched brings the next sweep a cycle sooner, down to every ${FB.swarm.soonest} (every ${v.swarm.every} now). No single hit takes more than ${pct(FB.swarm.limit)}% of a part's max.${answerLine('Break a part between two sweeps, or leave it above half.')}`, `${glyph('clock')}sweep ${Math.max(0, n)}${h.length ? ` · ${h.length}` : ''}`);
    if (p.core && v.swarm.lockout) tag(camerasOf(s).length ? 'hot' : '', `Lockout\nBoss rule\nThe ${p.name} takes no damage while a Camera stands.${answerLine('Break every Camera first.')}`, 'locked');
    if (p.kind === 'fragment' && p.hatched != null) { const k = p.hatched + FB.swarm.grows - e.cycle; tag('hot', `Fragment\nBoss rule\nIt becomes a Camera ${when(k)}.${host ? ` The ${host.name} shields it: it takes no damage, and drops when the ${host.name} breaks.` : ''}${answerLine(host ? `Break the ${host.name}.` : 'Break it first.')}`, `${glyph('clock')}cam ${Math.max(0, k)}${host ? ' · shielded' : ''}`); }
    if (p.role === 'camera') tag('', `${p.name}\nRecruited\nA part with a Surge of its own. Under half, it hatches on the sweep.${v.swarm.botnet ? ' It fires when the C2 Node\'s Beacon lands.' : ''}`, 'camera');
  }
  // GRACE PERIOD: each part's grace, the balance on its ♛, the Rider.
  if (v.grace && p.grace != null) {
    const paid = p.paidAt === e.cycle, n = paid ? v.grace.days : p.grace;
    tag(n <= 1 ? 'hot grace' : 'grace', `Grace\nBoss rule\n${paid ? `Paid up: ${v.grace.days} cycles of grace from the end of this cycle.` : `The ${p.name} lapses at the end of ${n <= 1 ? 'this cycle' : `${n} cycles`}.`} Your command on it pays it up. When it lapses, its next attack is a charge${v.grace.reinstate ? ' and its ◆ refill' : ''}. Your command on it on the cycle the charge lands calls it off.${answerLine('Keep three paid, and hit a lapsed part on the cycle its charge lands.')}`, `${glyph('clock')}grace ${n}${paid ? ' · paid' : ''}`);
    if (p.core && v.grace.fees) tag('hot', `Balance\nBoss rule\nEach lapse charge that lands makes every later one ${pct(FB.grace.fee)}% bigger. ${v.grace.fees === 1 ? 'One has' : `${v.grace.fees} have`} landed: +${pct(FB.grace.fee * v.grace.fees)}% now.${answerLine('Hit each lapsed part as its charge lands.')}`, `fee +${pct(FB.grace.fee * v.grace.fees)}%`);
    if (p.role === 'rider') tag('hot', `Rider\nBoss rule\nWhile the ${p.name} stands, every other part hits ${pct(FB.grace.rider)}% harder.`, `rider +${pct(FB.grace.rider)}%`);
  }
  // EXIT NODE: the restore on the Core, what each part goes back to, the Front.
  if (v.roll) {
    const n = v.roll.at - e.cycle, to = rollTo(s, p), cold = v.roll.coldOn && v.roll.cold;
    if (p.core) tag(n <= 1 ? 'hot rollback' : 'rollback', `Rollback\nBoss rule\nIt restores its own bars ${n <= 0 ? 'at the end of this cycle' : n === 1 ? 'at the end of next cycle' : `in ${n} cycles`}, to ${cold ? 'the image taken as Backup v6 broke' : `the image taken ${FB.roll.back} cycles before`}. A quarter of what it gives back lands on you${(() => { const k = Math.round(livingParts(s).reduce((t, x) => t + Math.max(0, (rollTo(s, x)?.hp ?? x.integrity) - x.integrity), 0) * FB.roll.charge); return k ? ` (${k} now)` : ''; })()}. A broken part stays broken. The ${p.name} is never restored past its last act tick.${v.roll.kept ? ' A charge you cut in the 2 cycles before a restore comes back at it.' : ''}${answerLine(n <= 1 ? 'Break a part outright now, or answer the Glass Cut and wait.' : 'Do your damage now.')}`, `${glyph('clock')}rollback ${Math.max(0, n)}`);
    if (to && to.hp > p.integrity) tag('dim', `Rollback image\nBoss rule\nAt the restore the ${p.name} goes back to ${to.hp}/${p.max}${to.armor > (p.armor || 0) ? `, with ${to.armor} ◆` : ''}.`, `↺ ${to.hp}`);
    if (p.role === 'front') tag('hot', `Front\nBoss rule\nWhile the ${p.name} stands, your one-part commands at the Core land on it. Burns, helpers and area hits reach the Core.${answerLine('Break it to reach the Core.')}`, 'front');
  }
  return out;
}
// A part's interrupt ticks on its bar (interrupt.mjs).
function ticksMarkup(s, p) {
  if (!s.encounter?.ticked || !p.ticks) return '';
  return p.ticks.map((t) => `<i class="ptick${t.spent ? ' spent' : ''}" style="left:${t.at * 100}%" title="${esc(`Tick at ${Math.round(t.at * 100)}%: Cancels the ${p.name}'s move if you take it across this tick on a cycle the move is due. Each tick works once per fight.${t.spent ? ' Spent.' : ''}`)}"></i>`).join('');
}

// ---------- what protects what (fightread.mjs partLinks) ----------
// A Mutex's lock on its partner's own bar, WoW absorb style: a hatched steel segment over the end of the fill, as wide as
// the lock on the bar's scale, with a padlock at the edge hits drain it from and the number on hover. While a hit this
// cycle would only take lock, the blinking preview slice sits on the segment, not the Integrity. A Lockbox's ward: a cap
// line at the most the part can still lose this cycle. Both show before the protector is decoded (??? in the tooltip).
// A part you've researched to 100% (research.mjs): a small amber star by its name, here and in the Codex.
// A part's name, its .exe (exe.mjs) in red: a harder build of a part you know.
export const exeName = (p) => (p.exe && EXE[p.exe] && p.name.endsWith('.exe') ? `${esc(p.name.slice(0, -4))}<span class="pexe" title="${esc(`${p.name}\nA harder build of the ${p.name.slice(0, -4)}.\n${EXE[p.exe].what}`)}">.exe</span>` : esc(p.name));
export const masteredMark = (p) => `<span class="pmast" title="${esc(`${p.name} mastered: research ${RESEARCH.max}. It drops components ${Math.round((RESEARCH.perk.drop - 1) * 100)}% more often, and you deal ${Math.round((RESEARCH.perk.dmg - 1) * 100)}% more damage to it.`)}">${glyph('mastered')}</span>`;
const unknownTip = (what, by) => `${what}: ???\nBreak one ${by.name} to decode what it does.`;
function guardMarks(s, v, p, fc) {
  const max = p.max || 1, at = (n) => `${((Math.max(0, Math.min(max, n)) / max) * 100).toFixed(2)}%`;
  const lk0 = lockOf(s, v, p), wd0 = wardOf(s, v, p), lk = lk0 && !packed(s, v, lk0.by) ? lk0 : null, wd = wd0 && !packed(s, v, wd0.by) ? wd0 : null; // a packed protector draws nothing
  let out = '';
  if (lk) {
    const from = Math.max(0, p.integrity - lk.cur), cur = Math.min(lk.cur, max - from), lose = Math.min(cur, fc.shield?.[p.id] || 0);
    const tip = knowsPart(s, v, lk.by) ? `Lock ${lk.cur}/${lk.max}: the ${lk.by.name}'s shield on the ${p.name}. Every hit on it drains the lock first.` : unknownTip(`Shield ${lk.cur}/${lk.max}`, lk.by);
    out += `<i class="lockseg" data-lock="${lk.cur}" style="left:${at(from)};width:${at(cur)}" title="${esc(tip)}"><b class="lockpad">${glyph('lock')}</b></i>`;
    if (lose > 0) out += `<i class="loss lockloss" style="left:${at(from)};width:${at(lose)}" title="−${lose} lock this cycle"></i>`;
  }
  if (p.bufHp > 0 && alive(p) && v.parts.some((x) => alive(x) && x.id === p.bufBy)) {
    const by = v.parts.find((x) => x.id === p.bufBy), cur = Math.min(p.bufHp, max), from = Math.max(0, p.integrity - cur);
    const tip = knowsPart(s, v, by) ? `Shield ${p.bufHp}/${p.bufMax || p.bufHp}: the ${by.name}'s shield on the ${p.name}. Your commands' hits drain it first; burns and helpers go under it.` : unknownTip(`Shield ${p.bufHp}`, by);
    out += `<i class="lockseg bufseg" data-lock="${p.bufHp}" style="left:${at(from)};width:${at(cur)}" title="${esc(tip)}"><b class="lockpad">${glyph('shield')}</b></i>`;
  }
  if (wd && wd.left < p.integrity) {
    const tip = knowsPart(s, v, wd.by) ? `Ward cap: the ${p.name} can lose ${wd.left} more this cycle, at most ${wd.cap} a cycle while the ${wd.by.name} stands.` : unknownTip('Cap', wd.by);
    out += `<i class="wardcap${wd.left ? '' : ' spent'}" data-left="${wd.left}" style="left:${at(p.integrity - wd.left)}" title="${esc(tip)}"></i>`;
  }
  return out;
}
// The tethers: a bracket in the board's left gutter from the part a rule sits on to each part it reaches, drawn a piece
// a row (so it follows the rows at any height: dense, a phone), with a node at the middle of its span carrying the
// rule's icon (? until the codex knows the part), or a clock and its countdown. It glows while the rule holds, goes grey
// while it's down (a broken lock), its countdown taking the node's place, and snaps as the part it hangs from dissolves. Two lanes at most.
function tethers(rows, links, dying) {
  const idx = new Map(rows.map((p, i) => [p.id, i])), per = rows.map(() => '');
  const spans = links.map((l) => {
    const at = [l.from, ...l.to].map((id) => idx.get(id)).filter((i) => i != null);
    return idx.has(l.from) ? { l, a: Math.min(...at), b: Math.max(...at), src: idx.get(l.from), ends: new Set(at) } : null;
  }).filter(Boolean).sort((x, y) => x.a - y.a || y.b - y.a - (x.b - x.a));
  // A lane takes a span that starts below where the last one ended, or on that row when one arrives from above and the
  // other leaves downward: their arms split there (--arm), so the two arrows share one line.
  const lanes = [];
  for (const sp of spans) {
    let k = lanes.findIndex((ln) => ln.end < sp.a || (ln.end === sp.a && ln.from < ln.end && sp.a < sp.b));
    if (k < 0) k = Math.min(lanes.length, 1);
    lanes[k] = { end: Math.max(lanes[k]?.end ?? -1, sp.b), from: sp.a }; sp.lane = k;
  }
  // Two arms on one row: the span arriving from above takes the upper one, the span leaving downward the lower.
  const arms = new Map();
  for (const sp of spans) for (const r of sp.ends) arms.set(r, (arms.get(r) || 0) + 1);
  const armOf = (sp, r) => (arms.get(r) > 1 && sp.a !== sp.b ? (r === sp.b ? -5 : r === sp.a ? 5 : 0) : 0);
  for (const sp of spans) {
    const { l } = sp, mid = (sp.a + sp.b) / 2, nodeRow = Math.floor(mid), edge = mid !== nodeRow; // an even span: on the line between two rows
    const p = rows[sp.src], snap = l.snap ? `--snap:${-dying(p)}ms;` : ''; // before its dissolve: a wait
    const cls = `tether k-${l.kind} lane${sp.lane} ${l.up ? 'up' : 'down'}${l.known ? '' : ' unk'}${l.snap ? ' snap' : ''}${sp.a === sp.b ? ' stub' : ''}`;
    for (let r = sp.a; r <= sp.b; r++) {
      const top = r === sp.a ? '50%' : '-1px', bottom = r === sp.b ? '50%' : '0';
      const arm = sp.ends.has(r) ? `<i class="tt-arm ${r === sp.src ? 'src' : 'dst'}"></i>` : '';
      // A countdown is the node: a clock and the cycles left, centered on the line (the part's name carries its ?).
      const clock = l.count != null;
      const node = r === nodeRow ? `<b class="tt-node${edge ? ' edge' : ''}${clock ? ' clock' : ''}">${clock ? `${glyph('clock', 'tt-ico')}<span class="tt-count">${l.count}</span>` : l.known ? glyph(l.icon, 'tt-ico') : '?'}</b>` : '';
      const off = armOf(sp, r);
      const style = snap + (off ? `--arm:${off}px;` : '');
      per[r] += `<span class="${cls}" data-links="${esc([l.from, ...l.to].join(' '))}" data-kind="${l.kind}"${style ? ` style="${style}"` : ''} title="${esc(l.tip)}"><i class="tt-line" style="top:${top};bottom:${bottom}"></i>${arm}${node}</span>`;
    }
  }
  return per;
}

// Rows = parts, columns = cycles. Health and timing on the same line.
// The command you have selected this cycle: what you're typing (when it would go), your queued command, your program's
// next move, or the auto-repeat. The Mimic's beat cell previews its copy (fightread.mjs beatCopy).
function selectedCmd(s, preview) {
  const e = s.encounter;
  if (preview?.ok && preview.ability) return { ability: preview.ability, target: preview.target || null };
  if (e.queue) return { ability: e.queue.ability, target: e.queue.target || null };
  const p = progMove(s);
  if (p) return p;
  const [ability, target] = (e.lastAttack || '').split(' ');
  return ability ? { ability, target: target || null } : null;
}
export function boardMarkup(s, selected, preview = null) {
  const e = s.encounter;
  runMode = e.mode === 'run';
  const fighting = active(s);
  const fc = forecast(s, preview);
  const cp = fighting ? beatCopy(s, selectedCmd(s, preview)) : null; // what the Mimic's beat would copy of your command
  // Your helpers' hits (fightread.mjs helperPlan): a row of small teal pips a helper, in the columns it hits a part, edged
  // red where a hit trips a lever. The rows line up across the columns, so a helper's schedule reads like a part's.
  const hplan = fighting ? helperPlan(s, fc) : { pips: [], moves: [] }, hrows = {};
  for (const x of hplan.pips) (hrows[x.part] ||= new Set()).add(x.helper);
  const pipCell = (p, c) => {
    const rows = [...(hrows[p.id] || [])].sort((a, b) => a - b);
    return rows.length ? `<span class="hpips">${rows.map((k) => { const x = hplan.pips.find((y) => y.part === p.id && y.col === c && y.helper === k); return x ? `<i class="hpip${x.trips ? ' trip' : ''}" title="${esc(x.tip)}"></i>` : '<i class="hpip none"></i>'; }).join('')}</span>` : '';
  };
  // Damage on the timeline is what you'll actually take after your Reduction.
  const list0 = fighting ? asTrades(s, intents(s, 4).map((i) => (i.effect === 'damage' ? { ...i, amount: blocked(s, i.amount) } : i.hit ? { ...i, hit: blocked(s, i.hit) } : i))) : [];
  // The order levers on the board (order.mjs, docs/puzzle-levers.md 3.2 to 3.4). A Tripwire your move breaks this cycle
  // (the forecast): the other parts' attacks show their loud numbers, a cycle sooner, and their ◆ blink as falling.
  const trip = fighting ? tripwireOf(s) : null;
  const tripping = !!trip && (fc.parts[trip.id] || 0) >= trip.integrity && !(trip.armor > 0) && !((e.buffs?.sudo ?? -1) >= e.cycle) && knowsPart(s, e.virus, trip);
  const loudAt = (x) => tripping && x.id !== trip.id && x.kind === 'system' && alive(x);
  const list = !tripping ? list0 : list0.map((i) => {
    const x = part(s, i.source);
    if (!loudAt(x) || i.tell || i.hidden || !['damage', 'encrypt'].includes(i.effect) && !i.hit) return i;
    const k = CONFIG.tripwire.loud, amt = ['damage', 'encrypt'].includes(i.effect) ? 'amount' : 'hit';
    return { ...i, [amt]: Math.max(1, Math.round(i[amt] * k)), col: Math.max(0, i.col - (trip.loudSooner ?? CONFIG.tripwire.sooner)), loud: { by: trip.name, was: i[amt], amount: Math.max(1, Math.round(i[amt] * k)), from: i.col } };
  });
  if (tripping) for (const x of e.virus.parts.filter(loudAt)) if (x.armor > 0) fc.chits[x.id] = x.armor;
  // A Zip Bomb lit, or one your move breaks this cycle: every other part's bar shows the blast's bite as a ghost.
  const zip = fighting ? zipOf(s) : null;
  const blast = zip && knowsPart(s, e.virus, zip) && (zip.fuseAt ? zip.fuseAt - e.cycle : alive(zip) && (fc.parts[zip.id] || 0) >= zip.integrity && !(zip.armor > 0) ? zip.fuseIn ?? CONFIG.zipbomb.fuse : null);
  const ghosts = (p) => (alive(p) ? orderMarks(s, p, fc, blast != null && p !== zip ? { zip, in: blast } : null) : '');
  const hidden = fighting && timersHidden(s);
  const remaining = Math.max(0, (cycleLength(s) - e.elapsedMs) / 1000);
  const quietCol = (c) => fighting && !hidden && !list.some((i) => i.col === c);
  // A rule of yours that holds on odd (or even) cycles marks the columns it is live in (fightread.mjs cycleGear).
  const gearCyc = (c) => { const names = fighting ? cycleGear(s, e.cycle + c) : []; return names.length ? `<i class="gcyc" title="${esc(`${list2(names)}: live on cycle ${e.cycle + c}.`)}">${glyph('clock')}</i>` : ''; };
  const live = fighting ? gearLive(s) : [], onParts = gearOnParts(live);
  // Scareware's beat lamp (tells.mjs TELL.bluff): a real False Alarm's chip pulses with it, a bluff's flickers off it.
  const lamp = fighting && e.virus?.tells?.list?.some((t) => t.bluffs) ? `<i class="scare-lamp" title="${esc(`Beat lamp\nScareware\nA real False Alarm pulses with this lamp. A bluff flickers off its beat.${answerLine('Cut the ones on the beat.')}`)}"></i>` : '';
  const head = `<div class="brow bhead"><div class="bcell bname">Part</div>
    <div class="bcell bnow${gearCyc(0) ? ' gear-cyc' : ''}"><span>Now <small class="cyc">cycle ${e.cycle}</small>${e.cycleMs ? `<small class="tag hot fastclk" data-tt-kind="Rule" title="${esc(`Fast clock: Runs every cycle in ${e.cycleMs / 1000} seconds, whatever your speed.`)}">${e.cycleMs / 1000}s</small>` : ''}${lamp}${gearCyc(0)}</span><span class="countdown" id="countdown">${!fighting ? '—' : e.paused ? 'II' : remaining.toFixed(1)}</span><div class="cyclebar">${e.sync && fighting ? `<i class="sync-win" id="sync-win" style="left:${(e.sync.at * 100).toFixed(1)}%;width:${(e.sync.width * 100).toFixed(1)}%" title="${esc(`Sync Window: Gives your command ${Math.round(CONFIG.sync.bonus * 100)}% more damage when fired while the bar is here. ${SYNC[classOf(s)]?.rule || ''}`)}"></i>` : ''}<span id="cyclebar" style="transform:scaleX(${e.elapsedMs / cycleLength(s)})"></span></div></div>
    ${[1, 2, 3].map((c) => `<div class="bcell${gearCyc(c) ? ' gear-cyc' : ''}">+${c}${gearCyc(c)}${quietCol(c) && !runMode ? '<small class="quiet">quiet</small>' : ''}</div>`).join('')}</div>`;
  // Your row mirrors the parts: what you'll do in each upcoming cycle.
  const cutNote = (q) => { const x = q?.target && e.ticked ? crossBy(s, q.ability, part(s, q.target)) : null; return x === 'cut' ? ' <small class="cuts">cuts</small>' : x === 'both' ? ' <small class="cuts">cuts · −tick</small>' : x === 'waste' ? ' <small class="cuts waste">−tick</small>' : ''; };
  const prog = !e.queue && fighting ? progNow(s) : null; // your program's next move (routines.mjs), when one runs your fights
  const nowChip = e.queue
    ? `<div class="intent mine" data-k="you@${e.cycle}" data-at="${esc(e.queue.target || '')}" title="Press Enter on an empty line to go now">${esc(e.queue.text)}${cutNote(e.queue)}${fighting && e.queue.target ? armorBadge(s, e.queue.ability, part(s, e.queue.target)) : ''}</div>`
    : prog || (e.lastAttack
        ? `<div class="intent mine auto" data-k="you@${e.cycle}" data-at="${esc(e.lastAttack.split(' ')[1] || '')}" title="Nothing typed: you ${esc(spikeName(s))} the last part you hit">${esc(said(s, e.lastAttack))} <small>auto</small></div>`
        : '<div class="intent mine idle">—</div>');
  const planCell = (i) => (e.plan[i] ? `<div class="intent mine plan" data-k="you@${e.cycle + 1 + i}" data-at="${esc(e.plan[i].target || '')}">${esc(e.plan[i].text)}</div>` : '');
  // Your slotted daemons: each chip sits on the cycle it acts next.
  const dmn = fighting ? slottedDaemons(s).filter((id) => DAEMONS[id].cd && (!DAEMONS[id].exfil || e.objective?.kind === 'exfil')) : [];
  const daemonCell = (c) => dmn.filter((id) => daemonNext(s, id) === e.cycle + c).map((id) => `<div class="intent daemon faced" data-k="daemon:${id}@${e.cycle + c}" title="${esc(DAEMONS[id].name)} lv ${daemonLevel(s, id)}: ${esc(daemonText(id, daemonLevel(s, id)))}"><span class="dm-chipface">${spriteHtml(id, { size: 4, cls: 'still' })}</span>${esc(DAEMONS[id].name.toLowerCase())}</div>`).join('');
  const cronCell = (c) => daemonCell(c);
  // A chain under way (combat.mjs chainsUnderway): its steps left, as dashed amber chips on the cycles they'd fire.
  const way = fighting ? chainsUnderway(s)[0] : null, stepName = (x) => (x === 'spike' ? spikeName(s) : ABILITIES[x].name);
  const ghostCell = (c) => { const i = way ? way.m + c : -1, x = way?.c.steps[i]; if (!x || (c === 0 && e.queue) || (c > 0 && e.plan[c - 1])) return ''; const fin = i === way.c.steps.length - 1; return `<div class="intent mine chain-ghost${fin ? ' fin' : ''}" data-tt-kind="Chain" title="${esc(`${way.c.name}: ${fin ? way.c.text : `step ${i + 1} of ${way.c.steps.length}.`}${answerLine(way.c.steps.map(stepName).join(' → '))}`)}">${esc(stepName(x))}</div>`; };
  const you = () => fighting
    ? `<div class="brow byou${e.steps?.order?.[e.steps.next - 1] === 'you' ? ' acting' : ''}${e.leaving ? ' leaving' : ''}"><div class="bcell bname">${progYou(s)}</div><div class="bcell">${nowChip}${ghostCell(0)}${cronCell(0)}${quietCol(0) && !runMode ? '<small class="quiet">quiet</small>' : ''}</div><div class="bcell">${planCell(0)}${ghostCell(1)}${cronCell(1)}${leaveChip(s, 1)}</div><div class="bcell">${planCell(1)}${ghostCell(2)}${cronCell(2)}${leaveChip(s, 2)}</div><div class="bcell">${ghostCell(3)}${cronCell(3)}${leaveChip(s, 3)}</div></div>`
    : `<div class="brow byou"><div class="bcell bname"><b>You</b></div><div class="bcell span4 quiet">${e.phase === 'alert' ? 'not engaged' : 'over'}</div></div>`;
  // Simulated crewmates (crew.mjs): a row each, with Integrity and what they'll do this cycle.
  const crew = fighting && e.mode === 'run' ? matesOf(s).filter((m) => m.encounter) : [];
  const sink = crew.length ? (drawingFire(s) ? 'you' : crew.find((m) => mateUp(m) && drawingFire(m))?.who || null) : null;
  // Whose turn just played in a stepped cycle (crew.mjs): their row lights up.
  const actedWho = e.steps?.order?.[e.steps.next - 1], acted = actedWho ? crew.find((m) => m.who === actedWho) : null; // whose turn just played
  // Who's aiming at which part this cycle: their initials sit on the part's top-left corner.
  const initials = (h) => h.replace(/[^a-z0-9]/gi, '').slice(0, 2).toUpperCase() || 'YO';
  const aimOf = (enc) => enc.queue?.target || (!enc.queue && enc.lastAttack ? enc.lastAttack.split(' ')[1] : null);
  const aims = {};
  if (fighting) {
    const add = (t, who, kind, text) => { if (t) (aims[t] ||= []).push({ who, kind, text }); };
    // While you type a command naming a part, your avatar previews it there (app.js previewAim).
    if (preview?.target) add(preview.target, s.profile?.handle || 'you', `you preview${preview.ok ? '' : ' bad'}`, preview.ok ? `${preview.text} (Enter to queue)` : preview.why);
    else if (!e.queue && progTarget(s)) add(progTarget(s), s.profile?.handle || 'you', 'you prog', progText(s));
    else add(aimOf(e), s.profile?.handle || 'you', 'you', said(s, e.queue?.text || e.lastAttack));
    for (const m of crew.filter(mateUp)) add(aimOf(m.encounter), m.who, 'crew', said(s, m.encounter.queue?.text));
  }
  const pips = (id) => (aims[id] ? `<span class="aim-pips">${aims[id].map((a) => `<span class="aim ${a.kind}" data-who="${esc(a.kind.startsWith('you') ? 'you' : a.who)}" title="${esc(a.who)}${a.text ? ': ' + esc(a.text) : ''}">${esc(initials(a.who))}</span>`).join('')}</span>` : '');

  // A part just broken stays a moment, dissolving (app.js sets _dyingUntil), before it joins the broken list. It
  // stands whole until the hit that broke it lands (its last DISSOLVE ms are the dissolve), so a late beat (a burn's
  // tick, a long effect) still finds it there.
  const dying = (p) => !alive(p) && Math.max(p._dyingUntil || 0, p._heldUntil || 0) > Date.now(); // _heldUntil: its research tag's name still holds there (callouts.mjs)
  const dissolving = (p) => dying(p) && p._dyingUntil - Date.now() <= 1000;
  const fusing = (p) => !alive(p) && p.fuseAt && !p.fused && fighting; // a broken Zip Bomb stays on the board while its fuse burns
  const living = e.virus.parts.filter((p) => alive(p) || dying(p) || fusing(p));
  const patchList = fighting ? patches(s, 4) : [];
  // What protects what, between the rows (a dissolving part's tether snaps with it).
  const since = (p) => Math.round(1000 - ((p._dyingUntil || 0) - Date.now())); // negative: not yet begun
  // And where the helpers of a part breaking this cycle move on to: a dashed teal tether (docs/puzzle-fights.md 3.2).
  const moveOn = hplan.moves.filter((m) => living.some((p) => p.id === m.from) && living.some((p) => p.id === m.to)).map((m) => {
    const from = part(s, m.from), to = part(s, m.to);
    return { kind: 'moveon', from: m.from, to: [m.to], icon: 'relay', known: true, up: true, count: null, snap: false, tip: `Helpers: The ${from.name} breaks this cycle. ${m.helpers === 1 ? 'Its helper moves' : `Its ${m.helpers} helpers move`} on to the ${to.name}, the part that attacks soonest.` };
  });
  const ties = tethers(living, [...partLinks(s, e.virus, { stands: (p) => alive(p) || dying(p) }), ...moveOn], since);
  const rows = living.map((p, ri) => {
    const mine = list.filter((i) => i.source === p.id);
    const nowHit = mine.some((i) => i.col === 0 && i.effect !== 'buffer'); // a Buffer's shield isn't an attack
    const pct = (p.integrity / p.max) * 100;
    const patch = patchList.find((x) => x.source === p.id);
    const cells = [0, 1, 2, 3].map((c) => {
      // Encryption is one ongoing drain: the full chip in Now, then a thin striped line through the
      // later cycles (it keeps going; hover it and it opens up to say so), so the one-off events in those cells stay readable.
      const crypting = e.encrypt > 0 && p.attack?.effect === 'encrypt';
      const cryptChip = !crypting ? '' : c === 0 ? `<div class="intent crypt" title="Encrypted: you lose ${e.encrypt} this cycle. Break ${esc(p.name)} to stop it.">−${e.encrypt} <small>encrypted</small></div>` : `<div class="crypt-line" data-label="−${e.encrypt} encrypted"></div>`;
      // A Ratchet (parts.mjs): the part's own stack, a step more every few cycles it lives; each column shows that cycle's.
      const heat = alive(p) ? heatOf(p, e.cycle + c) : 0;
      const escChip = !heat ? '' : c === 0 ? `<div class="intent crypt esc" title="${esc(`${p.ratchet.name}: you lose ${heat} this cycle, ${p.ratchet.amount} more every ${p.ratchet.every} cycles ${p.name} lives. Break it to end it.`)}">−${heat} <small>ratchet</small></div>` : `<div class="crypt-line esc" data-label="−${heat} ratchet"></div>`;
      const patchChip = patch?.col === c ? `<div class="intent patch" data-k="patch:${esc(p.id)}@${e.cycle + c}" title="${esc(p.name)} patches one ◆ back at the end of ${c === 0 ? 'this cycle' : `cycle ${e.cycle + c}`}, unless you break it first">◆ patch</div>` : '';
      // A tell shows whatever the part hides (tells.mjs): nothing big lands unannounced.
      const told = mine.filter((i) => i.tell && i.col === c).map((i) => tellChip(s, i.tell === 'mimic' ? { ...i, copy: cp } : i, c, `tell:${p.id}:${i.id}@${e.cycle + c}`, crew.length && i.effect === 'damage' ? sink || 'all' : null)).join('')
        + mine.filter((i) => i.tell && i.winFrom != null && c >= i.winFrom && c < i.col).map((i) => tellSpan(s, i, c)).join(''); // a window longer than a cycle (tells.mjs)
      const lash = mine.filter((i) => i.col === c && i.effect === 'rent').map((i) => rentChip(i, c, `rent:${p.id}@${e.cycle + c}`)).join(''); // the Resident's Rent (acts.mjs), beside what lands
      const rule = mine.filter((i) => i.col === c && ruleChip(i)).map((i) => attackChip(i, c, `rule:${p.id}@${e.cycle + c}`)).join(''); // a vote, a sweep or a leak: beside the part's own attack
      if (timersHidden(s, p) && p.attack) return `<div class="bcell">${cryptChip}${escChip}${told || '<div class="intent hidden">?</div>'}${rule}${lash}${c === 0 ? progOnPart(s, p) : ''}${patchChip}${pipCell(p, c)}</div>`;
      const hit = mine.find((i) => i.col === c && !i.tell && i.effect !== 'rent' && !ruleChip(i));
      // With a crew, a damage attack lands on everyone, or on whoever is drawing fire; a crew boss's part with a
      // target rule (raid.mjs) on the one player it's aiming at.
      const aimed = crew.length && hit?.effect === 'damage' && !sink && p.attack.target ? attackTarget(s, p) : null;
      const to = crew.length && hit?.effect === 'damage' ? sink || (aimed ? aimed.who || 'you' : 'all') : null;
      return `<div class="bcell">${cryptChip}${escChip}${told}${hit && !(p.attack ? false : hit.hidden) ? attackChip(hit.effect === 'damage' && backupAims(e, e.cycle + c) ? { ...hit, bk: true } : hit, c, `${p.id}@${e.cycle + c}`, to) : ''}${rule}${lash}${c === 0 ? progOnPart(s, p) : ''}${patchChip}${pipCell(p, c)}</div>`;
    }).join('');
    // A part with no attack of its own (a Mutex, a Mimic) still shows its row's cells when a tell or a beat sits there.
    const showCells = p.attack || p.ratchet || hrows[p.id] || mine.some((i) => i.tell || !i.hidden || i.effect === 'fuse');
    const spike = `${esc(spikeName(s))} ${p.armor > 0 ? 'breaks a ◆' : `deals ${previewDamage(s, 'spike', p)}`}`;
    const marks = partMarks(s, p);
    // A redraw mid-dissolve picks the fade up where it was (a negative delay), not from the start.
    const fade = dissolving(p) ? ` style="animation-delay:-${Math.max(0, since(p))}ms"` : '';
    // Its name cell carries what it does (fightread.mjs partTip: ??? until decoded); the rest of the row, the target.
    // A decoded part whose rule reaches another row shows it under its name (a Mutex: "locks Encryptor").
    const known = knowsPart(s, e.virus, p), cue = known ? partCue(s, e.virus, p) : null;
    const cueTag = cue ? `<span class="pcue"${cue.link ? ` data-link="${esc(cue.link)}"` : ''}>${glyph(cue.icon, 'pcue-ico')}${esc(cue.text)}</span>` : '';
    const guard = alive(p) ? guardMarks(s, e.virus, p, fc) : '';
    const gearMark = onParts[p.id] ? `<span class="gpart" title="${esc(`${list2(onParts[p.id])}: live on the ${p.name} now.`)}">${glyph('protocol')}</span>` : '';
    return `<button type="button"${fade} class="brow bpart ${dissolving(p) ? 'dying' : ''} ${(preview?.target || selected) === p.id ? 'selected' : ''} ${nowHit ? 'now' : ''} ${p.maxArmor && !p.armor ? 'cracked' : ''}${frozenNow(s, p) && !packed(s, e.virus, p) ? ' frozen' : ''}${asleep(p) && alive(p) && !packed(s, e.virus, p) ? ' standby' : ''}${alive(p) && Object.values(GENES).some((g) => g.lever && g.carried(p)) ? ' lever' : ''} ${marks.map((k) => 'm-' + k).join(' ')}${fighting && progExc(s, p) ? ' m-exc' : ''}" data-target="${esc(p.id)}"${chipTheme(p.name) && !packed(s, e.virus, p) ? ` data-th="${chipTheme(p.name)}"` : ''} ${fighting ? '' : 'disabled'} title="Target ${esc(p.name)}: ${spike}">
      <div class="bcell bname" title="${esc(partTip(s, e.virus, p))}">${ties[ri]}${pips(p.id)}<span class="part-top"><span class="part-name">${exeName(p)}${known ? '' : '<sup class="unk">?</sup>'}${mastered(s, e.virus, p) && !packed(s, e.virus, p) ? masteredMark(p) : ''}</span>${gearMark}${leanTag(s, p)}<i class="pt-br"></i>${chitsMarkup(p, fc.chits[p.id] || 0)}<span class="part-hp">${p.integrity}/${p.max}</span></span><span class="part-bar${guard ? ' guarded' : ''}"><span style="width:${pct}%"></span>${ghosts(p)}${guard}${capLine(s, p)}${ticksMarkup(s, p)}</span><span class="part-tags">${statusChips(s, p)}${fighting ? progTag(s, p) : ''}${cueTag}${partTags(s, p)}</span></div>
      ${showCells ? cells : '<div class="bcell span4"></div>'}</button>`;
  }).join('');
  // A fight whose parts protect each other keeps the tethers' gutter after the last one goes, so the rows don't jump.
  const keep = !ties.some(Boolean) && (e.virus.parts.some((p) => p.lock || p.ward || p.wardsToo || p.twin || p.rearm || p.command || p.buffer || p.front || p.idle) || (fighting && e.helpers?.length)) ? '<i class="tether keep" hidden></i>' : ''; // helpers out: room for their move-on tether
  // Whose half is playing, across the top of the board (the board itself takes its colour: style.css).
  const ph = fighting ? phaseOf(s) : null, who = esc(e.virus.name.split('-')[0]);
  const strip = ph ? `<div class="phase-strip ph-${ph}" title="Each cycle, you move first, then the virus">${progStrip(s, ph === 'wait' ? 'Your move' : 'You')}<i>▸</i><span class="ps-them">${who}</span>${e.objective ? objChip(s) : ''}</div>` : '';
  return strip + head + you() + backupRow(s) + raidRow(s) + escapeRow(s) + rows + keep;
}
// The order levers' ghosts on a part's bar (order.mjs, docs/puzzle-levers.md 3.3 and 3.4), past this cycle's slice:
// a Zip Bomb's blast (its bite, when the fuse runs out) hatched in white, and the damage a Lockbox holds for its partner
// (half of it lands when the Lockbox breaks) in your teal. Each says it in its tooltip; the board shows the number.
function orderMarks(s, p, fc, blast) {
  const max = p.max || 1, loss = Math.min(p.integrity, fc.parts[p.id] || 0), at = (n) => `${((Math.max(0, Math.min(max, n)) / max) * 100).toFixed(2)}%`;
  let out = '', left = p.integrity - loss;
  if (blast) {
    const bite = Math.min(left, Math.floor(blastOf(p) * (p.loud ? CONFIG.tripwire.taken : 1))), when = blast.in <= 0 ? 'this cycle' : blast.in === 1 ? 'next cycle' : `in ${blast.in} cycles`;
    const tip = `Blast: the ${blast.zip.name}'s fuse runs out ${when}. The ${p.name} loses ${p.armor > 0 ? 'a ◆ and ' : ''}${bite} Integrity${bite >= left ? ', and breaks' : ''}.${answerLine(blast.zip.fuseAt ? 'A ◆ or a shield of yours takes your share. Ending the fight first puts the fuse out.' : 'Have a ◆ or a shield up for its fuse.')}`;
    if (bite > 0) out += `<i class="blastghost${bite >= left ? ' breaks' : ''}" style="left:${at(left - bite)};width:${at(bite)}" title="${esc(tip)}"></i>`;
    left -= bite;
  }
  for (const box of livingParts(s).filter((x) => x.held?.[p.id])) {
    const h = heldOf(s, box).find((x) => x.partner === p);
    if (!h || !(h.land > 0) || left <= 0) continue;
    const land = Math.min(left, h.land);
    const tip = `Held: the ${box.name} holds ${h.held} of your damage on the ${p.name}. When it breaks, half of it, ${h.land}, lands at once${h.land >= left ? ' and breaks it' : `, leaving it at ${left - land}`}.${answerLine(h.land >= left ? `Break the ${box.name} now.` : `Fill it more, or break the ${box.name} when half is enough.`)}`;
    out += `<i class="heldghost${h.land >= left ? ' breaks' : ''}" style="left:${at(left - land)};width:${at(land)}" title="${esc(tip)}"></i>`;
    left -= land;
  }
  return out;
}
// A Limiter's cap line (the parts plan's P2): where one hit at most takes its bar down to.
const capLine = (s, p) => { const n = alive(p) && !packed(s, s.encounter.virus, p) ? capOf(s, p) : null; return n ? `<i class="capline" style="left:${Math.max(0, ((p.integrity - n) / p.max) * 100)}%" title="${esc(`Cap: one hit takes it down to ${Math.max(0, p.integrity - n)} at most.`)}"></i>` : ''; };
// An objective (objectives.mjs): its chip in the phase strip ("Uptime 3/8"; the Exfil's on phones, where its row hides).
const objTip = (s) => { const e = s.encounter, p = e.objective.part && e.virus.parts.find((x) => x.id === e.objective.part); return objectiveTip(e, p && !packed(s, e.virus, p) ? p.name : null); };
const objChip = (s, e = s.encounter) => `<b class="${e.objective.kind === 'exfil' ? 'ps-esc' : `ps-obj ob-${e.objective.kind}${e.objective.met ? ' met' : e.objective.failed ? ' failed' : ''}`}" title="${esc(objTip(s))}" data-tt-kind="Objective">${esc(objectiveText(e))}</b>`;
// A Backup (objectives.mjs): its own row under yours, ivory, its bar in segments. The hits coming for it are marked on
// the attacks' own chips (attackChip: to-bk).
function backupRow(s) {
  const e = s.encounter, o = e?.objective;
  if (o?.kind !== 'backup' || !active(s)) return '';
  const tip = esc(objTip(s));
  return `<div class="brow bbackup${o.failed ? ' lost' : ''}"><div class="bcell bname" title="${tip}" data-tt-kind="Objective"><span class="part-top"><span class="part-name">${glyph('backup', 'bk-ico')}<b>Backup</b></span><span class="part-hp">${o.hp}/${o.n}</span></span><span class="part-bar"><span style="width:${(o.hp / o.n) * 100}%"></span></span></div><div class="bcell"></div><div class="bcell"></div><div class="bcell"></div><div class="bcell"></div></div>`;
}
// A runner (the Exfil): its own row, "Upload 2/6", the fuse on the cycle its upload completes.
function escapeRow(s) {
  const e = s.encounter, o = e?.objective;
  if (o?.kind !== 'exfil' || !active(s)) return '';
  const col = o.n - e.cycle;
  const cells = [0, 1, 2, 3].map((c) => `<div class="bcell">${c === col ? `<div class="intent raid fuse escape${c === 0 ? ' now' : ''}" title="${esc(objTip(s))}" data-tt-kind="Objective"><b>Upload done</b><small>${c === 0 ? 'this cycle' : `cycle ${o.n}`}</small></div>` : ''}</div>`).join('');
  return `<div class="brow braid bescape"><div class="bcell bname"><b>${esc(e.virus.name)}</b><small class="esc-left">${objectiveText(e)}</small></div>${cells}</div>`;
}

// A crew boss (raid.mjs): its mechanics on their own row, each chip on the cycle it lands, with who it's
// going at. A cast shows as Compiling, and says whether SIGINT stops it. Hover a chip for the whole of it.
const RAID_WHAT = { buster: 'a big hit on whoever holds aggro', pulse: 'a hit on everyone', burst: 'a big hit on the marked player', dot: 'damage every cycle until it is cleansed', absorb: 'a lock that eats the next heals', adds: 'a pair of adds that hit the marked player every cycle unless someone draws fire', priority: 'an add that shields the boss and goes off unless it is broken', shield: 'a shield over the boss to break in time' };
function raidRow(s) {
  if (!raidOf(s) || !active(s)) return '';
  const list = raidIntents(s, 4);
  const chip = (i) => {
    const aim = i.aim ? `→ ${i.aim}` : i.kind === 'priority' ? 'comes online' : i.kind === 'shield' ? 'goes up' : '';
    if (i.left) return `<div class="intent raid fuse" title="${esc(i.kind === 'shield' ? `${i.name} has ${i.amount} shield left. Break it before it runs out, or it goes off on everyone.` : `Break ${i.name} before it goes off on everyone.`)}"><b>${esc(i.name)}</b><small>${i.kind === 'shield' ? `${i.amount} left` : 'goes off'}</small></div>`;
    const tip = `${i.name} is ${RAID_WHAT[i.kind] || i.kind}${i.amount ? `, ${i.amount} on ${i.aim === 'everyone' ? 'each of you' : i.aim || 'its target'}` : i.aim ? `, going for ${i.aim}` : ''}. It lands ${i.col ? `in ${i.col}` : 'this cycle'}.${i.cast ? (i.interrupt ? ' SIGINT stops it.' : ' It can\'t be interrupted.') : ''}`;
    return `<div class="intent raid ${i.cast ? 'cast' : ''} ${i.col === 0 ? 'now' : ''}" data-k="raid:${esc(i.id)}@${s.encounter.cycle + i.col}" title="${esc(tip)}">${i.cast ? '<small class="compiling">Compiling…</small>' : ''}<b>${esc(i.name)}</b><small>${esc(aim)}${i.cast && !i.interrupt ? ' · no SIGINT' : ''}</small></div>`;
  };
  const cells = [0, 1, 2, 3].map((c) => `<div class="bcell">${list.filter((i) => i.col === c).map(chip).join('')}</div>`).join('');
  return `<div class="brow braid"><div class="bcell bname"><b>${esc(s.encounter.virus.name)}</b><small class="quiet">${list.length ? 'what it does next' : 'nothing announced'}</small></div>${cells}</div>`;
}

const LOG_CLASS = { escaped: 'warn', cut: 'you', 'tick-wasted': 'dim', telegraph: 'warn', reroute: 'bad', miss: 'warn', evaded: 'good', regen: 'dim', 'pack-hit': 'bad', heal: 'good',  resolved: 'you', 'server-hit': 'bad', encrypt: 'bad', encrypted: 'bad', decrypted: 'good', blind: 'bad', spawn: 'bad', crashed: 'bad', broken: 'good', loot: 'good', victory: 'good', scan: 'good', trace: 'good', armor: 'you', patch: 'warn', warning: 'warn', 'daemon-set': 'daemon', fled: 'warn', interrupt: 'you', status: 'you', vault: 'note', hold: '', 'trace-lost': 'warn', 'warning-soft': 'warn', blocked: 'note', intrusion: 'note', engage: 'note', damage: 'you', research: 'note', mastered: 'good', exception: 'exc', program: 'you', rail: 'warn' };

// Whose half of the cycle is playing: 'you' (you and your crew), 'them' (the virus), or 'wait' (your move).
export function phaseOf(s) {
  const e = s.encounter, st = e?.steps, now = Date.now();
  // Each half stays lit a moment (app.js holds it), and yours always shows before theirs.
  if (e?._youUntil > now) return 'you';
  if (st?.after || e?._themUntil > now) return 'them';
  return st ? 'you' : 'wait';
}
// Which side a log line belongs to: yours teal, the virus's red.
const THEIRS = new Set(['server-hit', 'encrypt', 'encrypted', 'blind', 'spawn', 'patch', 'evaded', 'blocked', 'intrusion', 'telegraph']);
const MINE_LOG = new Set(['damage', 'broken', 'miss', 'resolved', 'status', 'armor', 'interrupt', 'hold']);
export function logMarkup(s, limit = 60) {
  const start = s.logs.findLastIndex((e) => e.type === 'intrusion');
  const lines = s.logs.slice(Math.max(0, start)).filter((e) => e.type !== 'queued' && !(e.type === 'warning' && e.fight && !e.who)).slice(-limit); // your typo shows once, in the notice
  return lines.map((e) => `<li class="${e.who ? 'crew ' : ''}${THEIRS.has(e.type) && !e.who ? 'side-them' : MINE_LOG.has(e.type) || e.who ? 'side-you' : ''}"><span class="c">c${e.cycle}</span><span class="${e.auto === 'daemon' ? 'daemon' : LOG_CLASS[e.type] ?? ''}">${e.who ? `<b class="who">${esc(e.who)}</b> ` : ''}${esc(e.message)}</span></li>`).join('');
}

// The part a key would hit now: the part you queued it on, else the part you selected, else the one it hits with none
// named (combat.mjs parse: the last part you hit, else the soonest attacker).
function keyAim(s, id, selected) {
  const e = s.encounter, a = ABILITIES[id];
  if (!a || !['part', 'attack'].includes(a.target)) return null;
  if (e.queue?.ability === id && e.queue.target) return part(s, e.queue.target);
  const sel = selected ? part(s, selected) : null;
  if (alive(sel) && (a.target === 'part' || sel.attack)) return sel;
  const q = parse(s, id);
  return q?.target ? part(s, q.target) : null;
}
// Armor takes it: a small ◆ on your Now chip (a tray key turns its icon steel instead) whose hit a ◆ on that part would take whole, breaking it and
// dealing no damage (combat.mjs armorTakes: never on Crack and the skills that break or ignore ◆). Steel, the colour of
// what protects a part. The tooltip says what happens and what to do.
export function armorBadge(s, id, p) {
  const n = alive(p) ? armorTakes(s, id, p) : 0;
  if (!n) return '';
  const crack = barKeys(s).some(([, x]) => x === 'crack');
  const tip = `Armor takes this hit: it breaks ${n} ◆ and deals no damage. ${crack ? 'Crack it first.' : 'Break its ◆ first.'}`;
  return `<span class="armd" title="${esc(tip)}" aria-label="${esc(tip)}">◆</span>`;
}

// SIGINT's key against the live windows (tells.mjs sigintWindows; docs/puzzle-levers.md 3.6): a line each in its tooltip,
// for each cast and charge it could stop, red while SIGINT will be ready in time, muted when it won't.
function sigintLines(s) {
  return sigintWindows(s).map((w) => {
    const open = w.from === 0 ? (w.to === 0 ? 'its window is open this cycle' : `its window is open until it lands ${w.to === 1 ? 'next cycle' : `in ${w.to} cycles`}`) : `its window opens ${w.from === 1 ? 'next cycle' : `in ${w.from} cycles`}`;
    return [w.reach ? 'hot' : 'muted', `${w.name}: ${w.kind === 'cast' ? 'cast' : 'charge'}, ${open}. ${w.reach ? 'SIGINT is ready in time' : 'SIGINT is too late for it'}.`];
  });
}
// A key's kind line under its tooltip's name, like WoW's "Instant · 8 sec cooldown": its verb and its cooldown.
const KEY_KIND = { hit: 'Hit', burn: 'Burn', stun: 'Stun', debuff: 'Debuff', shield: 'Shield', heal: 'Heal', buff: 'Buff' };
function keyKind(s, id) {
  const a = ABILITIES[id], cd = cooldownOf(s, id);
  return `${KEY_KIND[a.verb] || 'Utility'} · ${a.once ? 'Once per fight' : cd ? `${cd} cycle cooldown` : 'No cooldown'}`;
}
// A key's face is its icon and its name. What it does is its tooltip, like WoW's action bar; what changes in a fight is
// the key's border and the tooltip's status lines (data-tt-state: "tone|text" a line, app.js ttShow colours them), the
// cycles to go drawn over its dimmed icon, and a steel icon when armor would take its hit.
const keyFace = (ico, name) => `<span class="ico" ${icon(ico)}></span><span class="name">${esc(name)}</span>`;
const ttState = (lines) => (lines.length ? ` data-tt-state="${esc(lines.map(([tone, t]) => `${tone}|${t}`).join('\n'))}"` : '');
// selected: the part you picked on the board (app.js), the one a key prefills.
// INIT's table in the header's tooltip (app.js tableMeter, its <template class="tt-more">): the bar from 70% to 95% with
// its two bands and the count's tick, what the band does now as rows, how it moves as chips.
export function tableMore(s) {
  const span = TABLE.max - TABLE.min, at = (n) => ((n - TABLE.min) / span) * 100, band = tableBand(s);
  const seg = (k, a, b, label) => `<i class="tb-seg ${k}${band === k ? ' on' : ''}" style="flex:${b - a}">${label}</i>`;
  const bar = `<span class="tb-bar">${seg('clear', TABLE.min, TABLE.clear[0], 'Clear')}${seg('between', TABLE.clear[0], TABLE.full[0], '')}${seg('full', TABLE.full[0], TABLE.max, 'Full')}<b class="tb-tick" style="left:${at(countOf(s)).toFixed(1)}%"></b></span>`;
  const chip = (g, v) => `<span class="rw">${g ? glyph(g) : ''}<b>${esc(v)}</b></span>`;
  const row = (what, chips) => `<span class="tb-row"><span>${esc(what)}</span><span class="tb-chips">${chips}</span></span>`;
  const rows = tableRows(s).map(([g, what, v]) => row(what, chip(g, v))).join('');
  const moves = tableMoves().map(([what, cs]) => row(what, cs.map(([g, v]) => chip(g, v)).join(''))).join('');
  return `${bar}${rows}<span class="tb-moves">${moves}</span>`;
}
// slots (a desktop): every key, 1 to 0 and -, like WoW's bar: an empty key dashed (a click opens the Toolkit), the next
// unlock and SIGINT faint on the keys they will take. A phone shows the keys you have.
// armed: the skill the prompt holds armed (app.js armedSkill): its key lights, and plays its brew (brews.mjs) until you
// fire it while brews (the Graphics row, Motion and Screen effects) allow it.
export function trayMarkup(s, selected = null, { slots = false, armed = null, brews = true } = {}) {
  const e = s.encounter;
  const fighting = active(s), ways = fighting ? chainsUnderway(s) : [];
  // Key 1 Spike, 2–9 and 0 your equipped skills, - SIGINT.
  const cards = barKeys(s).map(([key, id]) => {
    const a = ABILITIES[id];
    const cantrip = CANTRIP_IDS.includes(id);
    if (!a) {
      const sk = ARCHETYPES[classOf(s)].skills.find((x) => x.id === id);
      const note = sk?.verb === 'run' ? 'Works on runs, not in fights.' : 'Not in fights yet.';
      return `<button type="button" class="ability cooling" disabled title="${esc(`${sk?.name || id}: ${sk?.rule || ''}`)}"${ttState([['muted', note]])}>${keyFace('command', sk?.name || id)}</button>`;
    }
    const wait = fighting ? readyIn(s, id) : 0;
    const queued = fighting && (e.queue?.ability === id || (id === 'fork' && e.queue?.fork));
    // Procs: a lit key only works while its window is open; unlit, it waits.
    const lit = fighting && a.proc && procOpen(s, a.proc);
    // A chain (data.mjs CHAINS): the key that finishes one, or the next step of one under way.
    const fin = fighting ? chainDone(s, id) : null, step = fighting && !fin ? ways.find((w) => w.c.steps[w.m] === id) : null;
    const owe = fighting && !fin?.free ? meterCost(s, id) : 0, short = owe > meterNow(s); // a meter's spender you can't afford yet: dark, like a proc
    const dark = fighting && ((a.proc && !lit) || short);
    // Its moment is on the board (situations.mjs): an amber border, and the moment in its tooltip.
    const moment = fighting && !wait && !dark ? situationOf(s, id) : null;
    const offline = fighting && (e.locked?.[id] >= e.cycle || (id !== 'spike' && silencedNow(s))); // a Resident's Lockout: every key but 1
    const infected = fighting && infectedKey(s)?.id === id; // a Resident's DDoser
    const wiped = fighting && e.wiped?.[id] >= e.cycle; // a Wiper's Wipe (families.mjs)
    const junk = fighting && junkKey(s) === id; // a Junker's junk process (mechanics.mjs): firing the key clears it
    // The charge bar along the bottom: full when it's ready, filling back up while it recharges.
    const cd = cooldownOf(s, id), charge = dark ? 0 : !fighting || !wait ? 100 : cd ? Math.round((1 - wait / Math.max(cd, wait)) * 100) : 0;
    // The wait as a shade over the key that drains to its left edge (the count is in its tooltip), and its keycap.
    const count = fighting && wait ? `<span class="cd-fill" style="width:${100 - charge}%" aria-label="${wait} ${wait === 1 ? 'cycle' : 'cycles'} to go"></span>` : '';
    const cap = `<kbd class="kc" aria-hidden="true">${key}</kbd>`;
    const name = id === 'spike' ? spikeName(s) : a.name;
    const help = (id === 'spike' ? said(s, a.help).replace(/Spike/g, name) : a.help).replace(/^[^—]*— /, '').replace(/ \d+ cycle cooldown\.$/, ''); // key 1 under your class's name; the command's syntax and cooldown off (the kind line has it)
    const ml = masteryLine(s, classOf(s), id); // its mastery, on its own line (mastery.mjs; app.js ttShow lights it)
    const aim = fighting && !dark && !offline && !wiped ? keyAim(s, id, selected) : null; // a key you can't press now says nothing of armor
    const takes = alive(aim) ? armorTakes(s, id, aim) : 0;
    const crack = takes && barKeys(s).some(([, x]) => x === 'crack');
    const lines = !fighting ? [] : [
      queued && ['you', 'Queued for this cycle.'],
      fighting && armed === id && !queued && ['you', 'Armed: Enter or its key fires it, and Esc drops it.'],
      junk && ['hot', 'Junk process: a dead key holds this skill. Firing it clears the junk, and that is your command this cycle.'],
      wiped && ['hot', `Wiped for ${e.wiped[id] - e.cycle + 1} more ${e.wiped[id] - e.cycle + 1 === 1 ? 'cycle' : 'cycles'}.`],
      offline && ['hot', silencedNow(s) && !(e.locked?.[id] >= e.cycle) ? 'Offline: Locked out.' : 'Offline: a tell knocked this skill out.'],
      infected && ['hot', `Infected: using it deals you ${Math.round(LANDLORD.infect * (infectedKey(s).n + 1) * 100)}% of your max.`],
      fin && ['amber', `Finishes ${fin.name}: ${fin.text}`],
      step && ['amber', `${step.c.name}, step ${step.m + 1} of ${step.c.steps.length}: ${step.c.steps.map((x) => (x === 'spike' ? spikeName(s) : ABILITIES[x].name)).join(' → ')}.`],
      lit && ['amber', 'Lit: usable now.'],
      short && ['muted', `Needs ${owe} ${meterOf(s).name}.`],
      dark && !short && ['muted', 'Waiting for its moment.'],
      moment && id !== 'sigint' && ['amber', `Now: ${moment}.`], // SIGINT's windows say it whole, below
      wait && ['muted', `Ready in ${wait} ${wait === 1 ? 'cycle' : 'cycles'}.`],
      takes && ['steel', `Armor takes this hit: it breaks ${takes} ◆ and deals no damage. ${crack ? 'Crack it first.' : 'Break its ◆ first.'}`],
      ...(id === 'sigint' && !queued && !offline && !wiped ? sigintLines(s) : []),
    ].filter(Boolean);
    const isArmed = fighting && armed === id && !queued, brew = isArmed && brews ? brewMarkup(id, spikeWord(s)) : '';
    return `<button type="button" class="${['ability', cantrip && 'cantrip', wait || dark ? 'cooling' : fighting && 'ready', lit && 'lit', moment && 'moment', (offline || junk) && 'offline', infected && 'infected', wiped && 'wiped', fin && 'chain fin', step && 'chain', queued && 'queued', takes && 'armd', isArmed && 'armed', brew && 'brewing'].filter(Boolean).join(' ')}" data-ability="${id}" title="${esc(`${name}: ${scaledText(s, id, help)}${ml ? '\n' + ml : ''}`)}" data-tt-kind="${esc(keyKind(s, id))}"${ttState(lines)}>${cap}${keyFace(a.icon, name)}${fin || step ? `<i class="chain-n" aria-hidden="true">${fin ? fin.steps.length : step.m + 1}/${(fin || step.c).steps.length}</i>` : ''}${brew}${count}<span class="charge" style="width:${charge}%"></span></button>`;
  });
  // The next thing your level will unlock, as a faint slot.
  const nx = nextUnlock(s);
  const ghost = (u, key = '') => `<div class="ability ghost" title="${esc(`${u.name}: Unlocks at level ${u.level}.`)}">${key ? `<kbd class="kc" aria-hidden="true">${key}</kbd>` : ''}${keyFace(ABILITIES[u.id]?.icon || 'command', u.name)}</div>`;
  if (slots) {
    const have = new Map(barKeys(s).map(([k], i) => [k, cards[i]])), arch = classOf(s), sk = equippedSkills(s, arch);
    // Where the next unlock lands (a skill only while a slot is free; your subclass takes no key), and SIGINT's.
    const soon = {};
    if (nx && nx.id !== 'edge' && (nx.id === 'sigint' || sk.length < barSlots(hackerLevel(s)))) { const at = placeBar(s, arch, sk, [nx.id]); soon[Object.keys(at).find((k) => at[k] === nx.id)] = nx; }
    if (unlockLevel(arch, 'sigint') > hackerLevel(s) && nx?.id !== 'sigint') { const at = placeBar(s, arch, sk, ['sigint']); soon[Object.keys(at).find((k) => at[k] === 'sigint')] ||= { id: 'sigint', name: ABILITIES.sigint.name, level: unlockLevel(arch, 'sigint') }; }
    const out = BAR_KEYS.map((k) => have.get(k) || (soon[k] ? ghost(soon[k], k)
      : `<button type="button" class="ability empty" data-toolkit="${arch}" title="${esc(`Key ${k}: Empty. Put an ability on it in the Toolkit, between fights.`)}" data-tt-kind="Key T"><kbd class="kc" aria-hidden="true">${k}</kbd></button>`));
    return out.join('') + `<button type="button" class="tk-open" data-toolkit="${arch}" title="Toolkit: Your abilities and your bar. Keys change between fights." data-tt-kind="Key T" aria-label="Toolkit"><span class="ico" ${icon('command')}></span></button>`;
  }
  if (nx) cards.push(ghost(nx));
  // The Toolkit (skills-view.mjs), quiet at the tray's end and out of its grid (style.css .tk-open): the way in on a phone.
  cards.push(`<button type="button" class="tk-open" data-toolkit="${classOf(s)}" title="Toolkit: Your abilities and your bar. Keys change between fights." data-tt-kind="Key T" aria-label="Toolkit"><span class="ico" ${icon('command')}></span></button>`);
  return cards.join('');
}
// The jack out (combat.mjs startLeave, run.mjs hooks.flee): a red key at the tray's end, wherever the typed command
// works. Not on a breach, the rooms playtest, or while a hunter has your trace. While you're going it calls it off.
export function fleeKey(s) {
  const e = s.encounter;
  if (active(s) && e.test) return `<button type="button" class="ability flee" data-command="test stop" title="${esc('Stop: leave the practice fight. Nothing it gave or took is kept.')}" data-tt-kind="Command">${keyFace('cancel', 'Stop')}</button>`;
  if (!active(s) || e.mode !== 'run' || !s.run || s.roomsPlay || (e.hunter && !s.run.rooms)) return '';
  if (e.leaving) return `<button type="button" class="ability flee stay" data-command="stay" title="${esc('Stay: call off the jack out and fight on.')}" data-tt-kind="Command">${keyFace('cancel', 'Stay')}</button>`;
  const n = CONFIG.jackOut.cycles;
  const held = heldWarm(s); // the Warm cache's held XP: a jack out pays it (floorplan.mjs jackOut), a disconnect loses it
  return `<button type="button" class="ability flee" data-command="jack out" data-confirm="Sure?" title="${esc(`Jack out: Leaves the fight in ${n} cycles. Until then, the virus keeps attacking and only shields, heals, delays and buffs fire. The server makes you wait as if you had lost. You keep your pack and the Warm cache, with its held XP and its Scavenge on banked credits.`)}" data-tt-kind="Command">${held ? `<template class="tt-more"><span class="rw" title="Warm cache XP held">${glyph('xp')}<b>${held}</b></span></template>` : ''}${keyFace('cancel', 'Jack out')}</button>`;
}
// The jack out's count on your row: a teal chip on the cycle you leave.
function leaveChip(s, c) {
  const e = s.encounter;
  if (!e?.leaving || e.leaving.done - e.cycle !== c) return '';
  return `<div class="intent leave" title="${esc(`Jacking out: you leave at the start of cycle ${e.leaving.done}, with your pack. Only defence fires until then. Jack out again to stay.`)}" data-tt-kind="Jack out"><span class="leave-ar" aria-hidden="true">↑</span><b>out</b></div>`;
}

// ---------- pages ----------

const btn = (cmd, label, primary = false) => `<button type="button" class="btn ${primary ? 'primary' : ''}" data-command="${esc(cmd)}">${esc(label)}</button>`;
const stat = (label, value) => `<div class="stat"><span>${esc(label)}</span><strong>${value}</strong></div>`;

function locationList(s) {
  return `<ul class="list">${s.locations.map((l) => {
    const taken = takenOf(l), total = takeable(l).length;
    return `<li><span><b style="color:var(--bright)">${esc(l.name)}</b> · ${levelTag(s, l.level || 1, `Lv ${l.level || 1}`)} · ${esc(FAMILIES[l.family].name)} ${l.depth > 1 ? `· layer ${l.depth}` : 'origin'} · ${taken >= total ? 'cleaned out' : taken ? `${taken} of ${total} files banked` : l.runs ? 'partly explored' : 'unexplored'}</span>${s.run ? '' : btn('connect ' + l.id, 'Connect', !l.runs)}</li>`;
  }).join('')}</ul>`;
}

// ---------- protocols (you) ----------
const rarityClass = (it) => `r-${shownRarity(it)}`;
const leadStat = (it) => Object.keys(it?.stats || {})[0] || 'protocol';
const itemTitle = (it) => [`${rarityName(it)} ${SLOTS[groupOf(it)]?.name || ''}${it.base && BASES[it.base] && !it.unique && it.rarity !== 'custom' ? '' : it.base && BASES[it.base] ? ` (${BASES[it.base].name})` : ''}`.trim(), it.unique && isNative(it.unique) && it.home?.name ? `Native to ${it.home.name}` : '', it.unique ? UNIQUES[it.unique]?.flavour : BASES[it.base]?.flavour].filter(Boolean).join('. ');
const itemName = (it) => `<b class="iname ${rarityClass(it)}" title="${esc(itemTitle(it))}">${glyph(leadStat(it), 'badge')}${esc(itemLabel(it))}</b>`;
// A unique's effect (or a found Zero-day's), under its stats.
const itemEffect = (it) => {
  const [head, ...rest] = fxText(it).split(' — ');
  return head ? `<small class="zd${it.rule ? ' rule' : ''}">${rest.length ? `<b>${esc(head)}</b> — ${esc(rest.join(' — '))}` : esc(head)}</small>` : '';
};
// A faction implicit (gear.mjs IMPLICITS): the faction's mark and its line, in its colour; the faction's name on hover.
const implicitRow = (it, tag = 'small') => (it?.implicit && FX[it.implicit] ? `<${tag} class="impl" style="--fc:${FX[it.implicit].color}" title="${esc(FX[it.implicit].name)}">${glyph('f-' + it.implicit)}<span><b>${esc(IMPLICITS[it.implicit].name)}</b> — ${esc(implicitText(it))}</span></${tag}>` : '');
const statsHtml = (it) => `<small>${Object.entries(it.stats).filter(([k]) => STATS[k]).map(([k, v]) => `<span class="${v < 0 ? 'neg' : ''}">${esc(statLine({ [k]: v }))}</span>`).join('')}</small>`;

// A native unique's home network, for its tooltip: a network you know that has it, else the one it came from.
export function nativeHome(s, it) {
  const who = homeOf(s, it.unique), h = who ? { name: nameOf(s, who), who } : it.home || homeName(s, it.unique);
  return `${h.name}${h.who ? ` (${whoLabel(h.who)})` : ''}`;
}
// The hover card for an item (app.js shows it): a protocol's glyph (protocol-glyphs.mjs), in its rarity colour, over its name, rarity, kind, level, stats one a line and effect.
export function itemTipMarkup(s, ref) {
  const f = null; // (filters were the other kind: gone with the firewall)
  const shelf = ref?.startsWith('p:') ? shelfOf(s, ref) : null; // a Shop's protocol: p:<hub>:<n> or p:<hub>:c-<id>
  const it = f || shelf?.it || stashItem(s, ref);
  if (!it) return '';
  const kind = f ? 'filter' : groupOf(it), r = it.rarity;
  const stats = invStats(it);
  const where = !f && loadedOn(s, it.id) ? `<span class="tag dim">on ${esc(ARCHETYPES[loadedOn(s, it.id)].name)}</span>` : '';
  const flavour = !f && (it.unique ? UNIQUES[it.unique]?.flavour : BASES[it.base]?.flavour);
  const vs = f || loadedOn(s, it.id) === classOf(s) ? '' : swapCompare(s, it);
  const home = !f && it.unique && isNative(it.unique) ? nativeHome(s, it) : null;
  return `<div class="ptip-card r-${f ? r : shownRarity(it)}">${f ? `<pre class="ptip-art" data-shape="${kind}" aria-hidden="true"></pre>` : `<span class="ptip-glyph">${glyphMarkup(it, 'tip')}</span>`}<div class="ptip-body"><b class="iname r-${f ? r : shownRarity(it)}">${esc(f ? f.name : itemLabel(it))}</b><small>${esc(f ? RARITIES[r]?.name || '' : rarityName(it))} ${esc(f ? 'filter' : SLOTS[kind]?.name || '')} · Lv ${it.level}</small>${where}${home ? `<span class="tag native" title="About ten times as likely on its home network as anywhere else">Native · ${esc(home)}</span>` : ''}<div class="ptip-stats">${stats}</div>${!f ? implicitRow(it) : ''}${!f && (it.zeroDay || it.unique || it.rule) ? itemEffect(it) : ''}${!f && it.unique && setOf(it.unique) ? setLines(s, it.unique) : ''}${flavour ? `<em>${esc(flavour)}</em>` : ''}${keptItem(it) ? '<small class="ptip-ans">Can’t be deconstructed.</small>' : ''}${vs}${shelf ? `<small class="ptip-ans">${esc(shelf.why)}</small>` : ''}</div></div>`;
}
// A Shop's protocol by its tooltip ref: p:<hub>:<n> on its shelf, p:<hub>:c-<id> a chase protocol as it comes out at
// your level (its preview: the dice are fixed, so its stats stay put while you look). { it }.
const shelfOf = (s, ref) => {
  const [, f, i] = ref.split(':');
  if (!FX[f]) return null;
  const shop = shopOf(s, f), x = i?.startsWith('c-') ? shop.chase.find((c) => c.id === i.slice(2)) : shop.shelf[+i];
  if (!x) return null;
  const why = x.sold ? 'Sold. New stock soon.' : x.locked ? `For ${FX[f].tiers[x.need]} and up.` : blockOf(s, x.price) || `${x.price} credits. You have ${s.server.credits}.`;
  return { it: x.it || chaseItem(s, f, x.id, seeded(7)), price: x.price, why };
};
// The name of an item's effect (its Zero-day's, the unique's own, its rule's), or ''.
const fxName = (x) => x && (x.zeroDay ? ZERO_DAYS[x.zeroDay].name : x.unique ? x.name : x.rule ? RULES[x.rule]?.name || '' : '');
// An item as it counts worn: a set piece beside a newer piece of its set is rebased onto it (sets.mjs rebaseLevel).
// out: the item it would replace, gone from the loadout. { L, stats, by: the set's name when that lifts it }
// The worn level's tooltip: what the rule does, then the answer.
const wornTip = (it, L) => `Worn as Lv ${L}\nCounts ${lasting(it) ? 'two thirds of the way' : 'halfway'} from its own level to yours while you wear it.\n▸ Its stats are level ${L}'s.`;
function asWorn(s, it, out = null) {
  const set = it?.unique && setOf(it.unique);
  const items = set ? loaded(s).filter((x) => x && x !== out && x.id !== it.id && x.id !== out?.id).concat(it) : [it];
  const R = rebaseLevel(items, it), L = Math.max(R, wornLevel(it, hackerLevel(s))); // caught up toward you (gear.mjs wornLevel)
  return { L, stats: rebasedStats(it, L), by: R > (it.level || 1) && R >= L ? set.name : null, caught: L > (it.level || 1) && !(R >= L && R > (it.level || 1)) };
}
// A set piece's read before you load it (the picked *Read*): the count it would make and the bonus that turns on, or
// null when it turns none on. { name, n, total, text }
export function setRead(s, it) {
  const set = it?.unique && setOf(it.unique);
  if (!set || loadedOn(s, it.id) === classOf(s)) return null;
  const kind = groupOf(it), same = SLOT_KINDS.slice(0, slotCount(s)).indexOf(kind), out = same >= 0 && freeSlot(s, kind) < 0 ? stashItem(s, rigOf(s)[same]) : null;
  const after = [...loaded(s).filter((x) => x !== out), it], row = activeSets(after).find((r) => r.id === set.id), was = activeSets(loaded(s)).find((r) => r.id === set.id);
  const n = row?.n || 0, fresh = (row?.open || []).filter((k) => !(was?.open || []).includes(k));
  return fresh.length ? { name: set.name, n, total: row.total, at: fresh.at(-1), text: SETS[set.id].bonuses[fresh.at(-1)].text } : null;
}
// What a load changed, as chips rising off its slot (the *Rack*): its two biggest gains, then the worst loss (a lost
// effect first). out: the piece it replaced.
export const shownRarityOf = (it) => shownRarity(it);
export const loadedItems = (s) => loaded(s);
export function seatChips(s, it, out) {
  const a = asWorn(s, it, out).stats, b = out ? asWorn(s, out).stats : {};
  const d = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => STATS[k]).map((k) => [k, (a[k] || 0) - (b[k] || 0)]).filter(([, x]) => Math.abs(x) > 1e-9).sort((x, y) => y[1] - x[1]);
  const ups = d.filter(([, x]) => x > 0).slice(0, 2).map(([k, x]) => [`+${fmtStat(k, x)} ${STATS[k].name}`, 'up']);
  const lost = fxName(out) && fxName(out) !== fxName(it) ? [`▼ ${fxName(out)}`, 'down'] : null, low = d.filter(([, x]) => x < 0).at(-1);
  return [...ups, ...(lost && !it.unique ? [lost] : low ? [[`−${fmtStat(low[0], -low[1])} ${STATS[low[0]].name}`, 'down']] : [])];
}
// Loading a stash protocol: what changes against what's in that slot now (▲ gains, ▼ losses), both as they'd count worn.
function swapCompare(s, it) {
  const kind = groupOf(it), same = SLOT_KINDS.slice(0, slotCount(s)).indexOf(kind);
  if (same < 0) return '';
  const out = freeSlot(s, kind) < 0 ? stashItem(s, rigOf(s)[same]) : null;
  const a = asWorn(s, it, out).stats, b = out ? asWorn(s, out).stats : {};
  const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => STATS[k]);
  const rows = keys.map((k) => [k, (a[k] || 0) - (b[k] || 0)]).filter(([, d]) => Math.abs(d) > 1e-9).sort((a, b) => b[1] - a[1])
    .map(([k, d]) => `<span class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '▲ +' : '▼ −'}${fmtStat(k, Math.abs(d))} ${esc(STATS[k].name)}</span>`);
  if (fxName(out) && fxName(out) !== fxName(it)) rows.push(`<span class="down">▼ ${esc(fxName(out))}</span>`);
  if (out?.implicit && out.implicit !== it.implicit) rows.push(`<span class="down">▼ ${esc(IMPLICITS[out.implicit]?.name || '')}</span>`); // its faction implicit
  { const r = setRead(s, it); if (r) rows.unshift(`<span class="set-up">▲ (${r.at}) Set: ${esc(r.text)}</span>`); } // the bonus it turns on (the *Read*)
  return `<div class="ptip-vs">${out ? `<small>vs ${esc(itemLabel(out))}</small>` : ''}${rows.length ? rows.join('') : '<span class="dim">no change</span>'}</div>`;
}

// The stash's filter, order and the board's pick (screen state only). sel: 'slot:<i>' (silkPick); sort: 'up' (the
// biggest gain first), 'level' or 'rarity'.
export const stashUi = { filter: 'all', sel: null, sort: 'up' };
// An item's stats, one a line.
const invStats = (it) => Object.entries(it.stats).filter(([k]) => STATS[k]).map(([k, v]) => `<span class="${v < 0 ? 'neg' : ''}"><b>${v < 0 ? '−' + fmtStat(k, -v) : '+' + fmtStat(k, v)}</b> ${esc(STATS[k].name)}</span>`).join('');
// An item's effect as a line: its Zero-day's, the unique's own or its rule's ('' for none).
const fxText = (it, L = null) => (it.zeroDay ? ZERO_DAYS[it.zeroDay].effect : it.unique || it.rule ? effectLine(it, L) : '');

// ---------- sets (sets.mjs) ----------
// What you have of each set: the pieces loaded, held in the stash, ever found (the Collection), and the active rows.
const setHave = (s) => { const on = loaded(s); return { worn: on.map((x) => x.unique).filter(Boolean), held: new Set((s.stash || []).map((x) => x.unique).filter(Boolean)), found: new Set(Object.keys(s.collection || {})), active: activeSets(on), sub: subOf(s) }; };
// A class set's subclass line, under its 4-piece bonus: lit once the bonus is on and the subclass is yours.
const subLines = (b) => (b.subs || []).map((x) => `<span class="sb sub${x.on ? ' on' : ''}" title="${esc(x.on ? 'On' : x.mine ? `Wear ${b.at} pieces` : `${SUBS[x.id]?.name || x.id} only`)}">${esc(SUBS[x.id]?.name || x.id)}: ${esc(x.text)}</span>`).join('');
const SET_PIECE_TIP = { worn: 'Loaded', held: 'In your stash', missing: 'Found once; not in your stash now', unknown: 'Not found yet' };
// A set under a piece, WoW's tooltip grammar: its name and count, its pieces (loaded and held lit, missing dim, ??? until
// found), then each bonus, lit once it's on; a class set's name carries its tier line. compact: one line of pieces, for
// a stash or slot row.
export function setLines(s, uniqueId, compact = false) {
  const set = setOf(uniqueId);
  if (!set) return '';
  const have = setHave(s), c = setCard(set.id, have), g = greenOf(uniqueId, have.worn);
  // The piece's green line (Diablo 2's): a second small stat, grey until this piece and another of its set are loaded.
  const green = g ? `<span class="sg${g.on ? ' on' : ''}" title="${esc(g.on ? 'On' : `Load it with another ${c.name} piece`)}">With ${g.at} pieces: ${esc(g.text)}</span>` : '';
  // An earned piece you lack (earned.mjs) keeps its name and line, its goal and count right-aligned (Cascade 4/6).
  const earned = (p) => p.state === 'unknown' && earnedOf(s, p.id);
  const pieces = c.pieces.map((p) => { const e = earned(p); return e ? `<span class="sp unknown earned" title="${esc(earnTip(s, p.id))}"><span>${esc(UNIQUES[p.id].name)}</span>${compact ? '' : `<small class="sp-goal">${esc(e.short)} ${e.n}/${e.of}</small>`}</span>` : `<span class="sp ${p.state}" title="${esc(SET_PIECE_TIP[p.state])}">${esc(p.name || '???')}</span>`; }).join('');
  const bonuses = c.bonuses.map((b) => `<span class="sb${b.on ? ' on' : ''}${b.blocked ? ' blocked' : ''}" title="${esc(b.blocked ? `Only one 4-piece bonus at a time: ${b.blocked} reached four first and keeps it.` : b.on ? 'On' : `Wear ${b.at} pieces`)}">(${b.at}) Set: ${esc(b.text)}${b.blocked ? ` <em>${esc(b.blocked)} holds it</em>` : ''}</span>${compact ? '' : subLines(b)}`).join('');
  const tier = tierLine(set.id);
  return `<span class="set-lines${compact ? ' compact' : ''}">${green}<b class="set-name">${esc(c.name)} (${c.n}/${c.total})</b>${tier && !compact ? `<small class="set-tier">${esc(tier)}</small>` : ''}<span class="set-pieces">${pieces}</span><span class="set-bonuses">${bonuses}</span></span>`;
}
// The Loadout's set bonuses: each set you wear two or more of, its open bonuses, and the 4-piece rule when it bites.
function setBonusCard(s) {
  const rows = activeSets(loaded(s)).filter((r) => r.open.length || r.blocked);
  if (!rows.length) return '';
  const sub = subOf(s); // a class set's 4-piece: your subclass's line under it
  const line = (r) => `<li><b class="set-name">${esc(r.name)} (${r.n}/${r.total})</b>${r.open.map((n) => `<span class="sb on">(${n}) Set: ${esc(SETS[r.id].bonuses[n].text)}</span>${Object.entries(SETS[r.id].bonuses[n].subs || {}).filter(([k]) => k === sub).map(([k, x]) => `<span class="sb sub on">${esc(SUBS[k]?.name || k)}: ${esc(x.text)}</span>`).join('')}`).join('')}${r.blocked ? `<span class="sb blocked" title="Only one 4-piece bonus at a time: the set that reached four first keeps it.">(4) Set: ${esc(SETS[r.id].bonuses[4].text)} <em>${esc(r.blocked.by)} holds it</em></span>` : ''}</li>`;
  return `<div class="set-bonus-card"><h3>Set bonuses</h3><ul>${rows.map(line).join('')}</ul></div>`;
}

// A character sheet for one side: every stat it can have, grouped, with totals (bases included).
function statSheet(s, side) {
  const total = (k) => {
    const v = gearStat(s, k, side);
    if (k === 'crit') return { v: critChance(s), text: `${critChance(s)}%`, base: true };
    if (k === 'critDamage') return { v, text: v ? `+50% +${v}` : '+50%', base: true }; // a crit's half again (CRIT.multiplier), and Crit Damage on top: no decimals
    if (k === 'signal') return { v, text: String(maxSignal(s)), base: true };
    if (k === 'integrity') return { v, text: String(s.server.max), base: true };
    return { v, text: (v ? '+' : '') + fmtStat(k, v) + (STATS[k].cap && v >= STATS[k].cap ? ' (max)' : '') };
  };
  const groups = Object.keys(GROUPS).map((g) => {
    const ks = sideStats(side).filter((k) => STATS[k].group === g);
    if (!ks.length) return '';
    const label = side === 'hacker' && g === 'survival' ? 'Defense · runs' : side === 'server' && g === 'survival' ? 'Defense · home' : GROUPS[g];
    // Every stat, zeros included (dimmed), so you can see what there is to find. Hover a row for what it does.
    const rows = ks.map((k) => [k, total(k)]);
    return `<div class="sheet-group"><h3>${esc(label)}</h3><dl>${rows.map(([k, t]) => `<div class="${t.v || t.base ? '' : 'zero'}" title="${esc(STATS[k].about)}"><dt>${glyph(k)}${esc(STATS[k].name)}</dt><dd>${esc(t.text)}</dd></div>`).join('')}</dl></div>`;
  }).join('');
  return `<div class="sheet">${groups}</div>`;
}

function protocolsParts(s) {
  const lvl = hackerLevel(s), busy = active(s) || !!s.run;
  const cls = ARCHETYPES[classOf(s)].name;
  const stash = s.stash || [], pick = silkPick(s);
  // The stash's order: the biggest gain against its slot first (Best), or the highest level, or the rarest.
  const byRarity = (a, b) => RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity) || b.level - a.level;
  const byLevel = (a, b) => b.level - a.level || RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity);
  const sort = stashUi.sort === 'level' ? byLevel : stashUi.sort === 'rarity' ? byRarity : (a, b) => upScore(s, b) - upScore(s, a) || byRarity(a, b);
  // The stash lists what isn't in your slots (loaded items live on the board above it).
  const spare = stash.filter((it) => loadedOn(s, it.id) !== classOf(s));
  const shown = spare.filter((it) => stashUi.filter === 'all' || groupOf(it) === stashUi.filter);
  const tiles = shown.sort(sort).map((it) => stashTile(s, it, pick, busy)).join('');
  const sorts = `<div class="inv-filters pg-sort" role="group" aria-label="Sort">${[['up', '▲ Best'], ['level', 'Lv'], ['rarity', 'Rarity']].map(([k, l]) => `<button type="button" data-stash-sort="${k}" aria-pressed="${(stashUi.sort || 'up') === k}">${esc(l)}</button>`).join('')}</div>`;
  const counts = Object.fromEntries(SLOT_KINDS.filter((k, i, a) => a.indexOf(k) === i).map((k) => [k, spare.filter((it) => groupOf(it) === k).length]));
  const filters = `<div class="inv-filters" role="group" aria-label="Show">${[['all', 'All', spare.length], ...Object.entries(counts).map(([k, c]) => [k, SLOTS[k]?.name || k, c])].map(([k, l, c]) => `<button type="button" data-stash-filter="${k}" aria-pressed="${stashUi.filter === k}" ${c || k === 'all' ? '' : 'disabled'}>${esc(l)} <span>${c}</span></button>`).join('')}</div>`;
  return { tiles, filters, sorts, shown, spare, stash, cls, lvl, busy, pick, counts };
}

// ---------- the protocol board (Loadout → Protocols) ----------
// The rig's board, silkscreened: the rig in the middle and its slots as labelled footprints, three a side (exploit,
// shell and script left; proxy and the two implants right), each traced to the rig. Protocols are software: a footprint
// is a place on the board with the protocol's glyph and name on it, never a part plugged in. Beside it the stash (a
// slot you pick lists every item of its kind, best first); under the board, the set bonuses and the stat sheet. An
// item's datasheet is a popover on a stash row or a filled slot (hover or focus; a tap on a phone, in the one sheet
// with its buttons), app.js.
const SLOT_REFS = ['U1', 'J1', 'SH1', 'U2', 'IC5', 'IC6']; // each slot's designator on the board
const BOARD_AT = [[0, 0], [1, 0], [0, 1], [0, 2], [1, 1], [1, 2]]; // each slot's side (0 left, 1 right) and row
const slotItem = (s, i) => (i < slotCount(s) && rigOf(s)[i] ? stashItem(s, rigOf(s)[i]) : null);
const opensAt = (i) => PROTOCOL_SLOTS.find((x) => x.slots > i)?.level;
// Where loading it goes: a free slot of its kind, else the first of its kind (a swap); -1 with none open yet.
const loadSlot = (s, it) => { const free = freeSlot(s, groupOf(it)); return free >= 0 ? free : SLOT_KINDS.slice(0, slotCount(s)).indexOf(groupOf(it)); };
// What loading it would replace (null for a free slot).
const loadOut = (s, it) => { const at = loadSlot(s, it); return at >= 0 && freeSlot(s, groupOf(it)) < 0 ? slotItem(s, at) : null; };
// Why it can't load now, or ''.
const loadBlock = (s, it, busy) => (busy ? 'At home only' : !meetsReq(s, it, hackerLevel(s)) ? `Requires Level ${reqLevel(it)}` : loadSlot(s, it) < 0 ? `No ${SLOTS[groupOf(it)]?.name || ''} slot yet`
  : (it.zeroDay && zeroDay(s, it.zeroDay)) || (it.unique && loaded(s).some((x) => x.unique === it.unique)) ? 'You already run this one' : '');
// How much loading it gains against what its slot runs now, in budget points: each stat's change over its STATS base
// (UP_WEIGHT: what doesn't fight with you counts less), and a rule, a unique's effect or a Zero-day as one rarity step
// (UP_FX of a good yellow at your level, gear.mjs goodYellow). A swap that loses an effect for none needs more than
// UP_LOSS of what it drops to count. One with no slot open yet sorts last.
// An upgrade (the amber ▲, on its stash row and the Loadout tab): a protocol you could load now (busy or not) that beats
// what its slot runs (upScore > 0), or fills an empty slot.
export const isUpgrade = (s, it) => loadedOn(s, it.id) !== classOf(s) && !loadBlock(s, it, false) && upScore(s, it) > 0;
export const upgradeCount = (s) => (s.stash || []).filter((it) => isUpgrade(s, it)).length;
const UP_WEIGHT = { scavenge: 0.25, stealth: 0.5, sync: 0.5, ram: 0.5 }, UP_FX = 0.2, UP_LOSS = 0.25;
const hasFx = (it) => !!(it && (it.rule || it.unique || it.zeroDay));
const upStats = (st) => Object.entries(st || {}).reduce((n, [k, v]) => n + (STATS[k] ? (v / STATS[k].base) * (UP_WEIGHT[k] ?? 1) : 0), 0);
export function upScore(s, it) {
  if (loadSlot(s, it) < 0) return -1e9;
  const out = loadOut(s, it), fx = UP_FX * goodYellow(hackerLevel(s), groupOf(it));
  const worth = (x, w) => upStats(w) + (hasFx(x) ? fx : 0);
  const was = out ? worth(out, asWorn(s, out).stats) : 0, n = worth(it, asWorn(s, it, out).stats) - was;
  return hasFx(out) && !hasFx(it) && n <= UP_LOSS * was ? Math.min(n, 0) : n;
}
// Load (or Swap, when its slot is full). long: the datasheet's, which names the slot.
function loadButton(s, it, busy, long = false) {
  const why = loadBlock(s, it, busy), at = loadSlot(s, it), swap = at >= 0 && freeSlot(s, groupOf(it)) < 0;
  const label = `${swap ? 'Swap' : 'Load'}${long && at >= 0 ? ` into ${SLOT_REFS[at]}` : ''}`;
  return `<button type="button" class="${long ? 'btn primary' : 'inv-btn'} load" data-command="load ${it.id}" ${why ? 'disabled' : ''} title="${esc(why || (swap ? `Swap it in for what ${SLOT_REFS[at]} runs now` : `Load it into ${SLOT_REFS[at]}`))}">${label}</button>`;
}
const scrapButton = (s, it, busy, long = false) => (loadedOn(s, it.id) || keptItem(it) ? '' : `<button type="button" class="${long ? 'btn' : 'inv-btn'}" data-command="deconstruct ${it.id}"${['custom', 'zeroday', 'indemnified'].includes(it.rarity) ? ' data-confirm="Sure? Deconstruct"' : ''} ${busy ? 'disabled' : ''} title="Deconstruct it for components, code and Exploits." aria-label="Deconstruct ${esc(it.name)}">${glyph('scrap')}${long ? ' Deconstruct' : ''}</button>`);

// The picked slot: { slot, chosen } (chosen: a slot you clicked, not the first one by default).
function silkPick(s) {
  const sel = stashUi.sel || 'slot:0';
  if (sel.startsWith('slot:')) { const i = Number(sel.slice(5)); return { slot: i >= 0 && i < SLOT_KINDS.length ? i : 0, chosen: !!stashUi.sel }; }
  const on = rigOf(s).indexOf(sel);
  return { slot: on >= 0 && on < slotCount(s) ? on : 0 };
}

// The board. Traces are drawn in percent of the board's inner box (style.css lays the columns out to match:
// footprints 36%, a 6% run, the rig 16%), and the picked slot's is live.
// A footprint: its glyph and, beside it on the same middle line, the name, a set piece's set and the slot's label.
function silkBoard(s, p) {
  const n = slotCount(s), { pick, busy } = p;
  const traces = [], fps = [];
  SLOT_KINDS.forEach((kind, i) => {
    const [side, row] = BOARD_AT[i], ref = SLOT_REFS[i], name = SLOTS[kind]?.name || kind, it = slotItem(s, i), locked = i >= n;
    const y = ((row + 0.5) * 100) / 3, py = 50 + (row - 1) * 11, [x0, x1, x2, x3] = side ? [64, 62, 59.5, 58] : [36, 38, 40.5, 42];
    traces.push(`<polyline points="${x0},${y.toFixed(2)} ${x1},${y.toFixed(2)} ${x2},${py} ${x3},${py}" class="silk-trace${locked ? ' off' : pick.slot === i ? ' live' : ''}" vector-effect="non-scaling-stroke"/>`);
    const label = `<span class="silk-ref"><i class="silk-led" aria-hidden="true"></i><b>${ref}</b>${esc(name)}</span>`;
    const state = `${pick.slot === i ? ' sel' : ''}${locked ? ' locked' : it ? ` ${rarityClass(it)}` : ' empty'}`;
    let body;
    if (locked) body = `<div class="silk-pick"><span class="silk-hole" aria-hidden="true"></span><span class="silk-text"><span class="silk-none">Lv ${opensAt(i)}</span>${label}</span></div>`;
    else {
      // A click picks the slot (and lists the stash's items of its kind, app.js); a filled one's datasheet pops up on it.
      const attrs = `data-silk-sel="slot:${i}" data-silk-kind="${kind}" aria-pressed="${pick.slot === i}" aria-label="${esc(`${ref} ${name}: ${it ? itemLabel(it) : 'empty'}`)}"`;
      // A set piece carries its set and count in set green (the datasheet has the rest); an empty slot, how many fit.
      const set = it?.unique && setOf(it.unique) ? setCard(setOf(it.unique).id, setHave(s)) : null, fits = p.counts[kind] || 0;
      const text = it ? `<b class="iname ${rarityClass(it)}">${esc(itemLabel(it))}</b>${set ? `<small class="silk-set">${esc(set.name)} (${set.n}/${set.total})</small>` : ''}`
        : `<span class="silk-none">Empty${fits ? ` <b class="silk-count" title="${fits} in the stash">${fits}</b>` : ''}</span>`;
      body = `<button type="button" class="silk-pick" ${attrs}>${it ? glyphMarkup(it, 'md') : '<span class="silk-hole" aria-hidden="true"></span>'}<span class="silk-text">${text}${label}</span></button>${it ? `<button type="button" class="inv-btn silk-out" data-command="unload ${it.id}" ${busy ? 'disabled' : ''} title="Unload" aria-label="Unload ${esc(it.name)}">×</button>` : ''}`;
    }
    fps.push(`<div class="silk-fp at-${side ? 'r' : 'l'}${row}${state}" data-kind="${kind}"${it && !locked ? ` data-pdetail="${esc(it.id)}"` : ''} style="--i:${i}">${body}</div>`);
  });
  return `<div class="silk-board"><svg class="silk-traces" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${traces.join('')}</svg>
    <div class="silk-rig"><i class="silk-pin1" aria-hidden="true"></i><b>${esc(s.profile?.handle || 'you')}</b><small>${esc(p.cls)} · ${p.lvl}</small></div>${fps.join('')}</div>`;
}

// A swap that takes a worn set piece out (the *Pips*): the set as the stash shows it, its pips with the piece that
// leaves hollow, the count it drops to, and its bonuses, the one that goes struck through.
export function setSwapLine(s, it, out) {
  const set = out?.unique && setOf(out.unique);
  if (!set || (it?.unique && setOf(it.unique)?.id === set.id)) return '';
  const c = setCard(set.id, setHave(s));
  if (!c || c.pieces.find((p) => p.id === out.unique)?.state !== 'worn') return '';
  const n = c.n - 1, pips = c.pieces.filter((p) => p.state === 'worn').map((p) => (p.id === out.unique ? `<i class="out" title="${esc(`${UNIQUES[p.id].name} leaves`)}"></i>` : '<i></i>')).join('');
  const rows = c.bonuses.filter((b) => b.on).map((b) => (n >= b.at ? `<span class="on">(${b.at}) Set: ${esc(b.text)}</span>` : `<span class="off"><s>(${b.at}) Set: ${esc(b.text)}</s></span>`)).join('');
  return `<div class="sl-b"><span class="sl-pips"><span class="nm">${esc(c.name)}</span><span class="pp">${pips}</span><span class="ct">${n}/${c.total}</span></span>${rows}</div>`;
}

// An item in full: its name, rarity, kind and level beside its glyph, then acts (the buttons), its stats one a line
// (against vs.out when it's set: ▲ ▼), its effect, its set, its flavour.
function itemSheet(s, it, vs = null, acts = '') {
  const where = loadedOn(s, it.id), home = it.unique && isNative(it.unique) ? nativeHome(s, it) : null, out = vs?.out;
  const flavour = it.unique ? UNIQUES[it.unique]?.flavour : BASES[it.base]?.flavour;
  const W = where === classOf(s) || vs ? asWorn(s, it, out) : { L: it.level, stats: it.stats || {}, by: null }, O = out ? asWorn(s, out).stats : {}; // as it counts worn (a rebased set piece)
  const keys = [...new Set([...Object.keys(W.stats), ...Object.keys(O)])].filter((k) => STATS[k]);
  const signed = (k, v) => (v < 0 ? '−' : '+') + fmtStat(k, Math.abs(v));
  const rows = keys.map((k) => {
    const v = W.stats[k] || 0, d = v - (O[k] || 0);
    return `<div class="${v < 0 ? 'neg' : v ? '' : 'zero'}"><dt>${glyph(k)}${esc(STATS[k].name)}</dt><dd>${v ? signed(k, v) : '—'}</dd>${vs ? `<dd class="silk-d ${d > 0 ? 'up' : d < 0 ? 'down' : ''}">${Math.abs(d) > 1e-9 ? `${d > 0 ? '▲' : '▼'} ${fmtStat(k, Math.abs(d))}` : ''}</dd>` : ''}</div>`;
  }).join('');
  const lost = fxName(out) && fxName(out) !== fxName(it) ? `<p class="silk-lost">▼ ${esc(fxName(out))}</p>` : '';
  const setGone = out ? setSwapLine(s, it, out) : '';
  const [fxHead, ...fxRest] = fxText(it, W.L).split(' — ');
  const effect = fxHead ? `<h4 class="silk-kicker">Effect</h4><p class="silk-fx">${fxRest.length ? `<b>${esc(fxHead)}</b> — ${esc(fxRest.join(' — '))}` : esc(fxHead)}</p>${coolRing(s, it) ? `<p class="silk-cool">${coolRing(s, it)}</p>` : ''}` : '';
  return `<div class="silk-head"><div class="silk-headtext"><h3 class="silk-title iname ${rarityClass(it)}">${esc(itemLabel(it))}</h3>
    <p class="silk-sub">${esc(rarityName(it))} · ${esc(SLOTS[groupOf(it)]?.name || '')} · Lv ${it.level}${W.by ? ` · <span class="silk-rebased" title="${esc(W.by)} is one codebase. Loaded beside a newer piece of it, this piece is rebased onto v${W.L}: it runs at that version and keeps its own roll.">rebased onto v${W.L}</span>` : ''}${W.caught ? ` · <span class="silk-rebased" title="${esc(wornTip(it, W.L))}">worn as Lv ${W.L}</span>` : ''}${!meetsReq(s, it, hackerLevel(s)) ? ` · <b class="silk-req">Requires Level ${reqLevel(it)}</b>` : ''}${where && where !== classOf(s) ? ` <span class="tag dim">on ${esc(ARCHETYPES[where].name)}</span>` : ''}${home ? ` <span class="tag native" title="About ten times as likely on its home network as anywhere else">Native · ${esc(home)}</span>` : ''}</p>${acts}</div><div class="silk-plate">${glyphMarkup(it, 'lg')}</div></div>
    <h4 class="silk-kicker">${vs ? (out ? `Stats · vs ${esc(itemLabel(out))}` : 'Stats') : 'Stats'}</h4><dl class="silk-stats${vs ? ' vs' : ''}">${rows}</dl>${implicitRow(it, 'p')}${lost}${setGone}${effect}${it.unique && setOf(it.unique) ? setLines(s, it.unique) : ''}${flavour ? `<em class="silk-flavour">${esc(flavour)}</em>` : ''}`;
}

// An item's datasheet, for its popover (app.js: beside a stash row or a filled slot on hover or focus; the one sheet
// on a phone): itemSheet against what its slot runs now (▲ ▼), then its buttons: Load or Swap and Deconstruct from the
// stash, Unload from the board. '' when it's gone.
export function protocolDetailMarkup(s, id) {
  const it = stashItem(s, id);
  if (!it) return '';
  const busy = active(s) || !!s.run, mine = loadedOn(s, it.id) === classOf(s);
  const acts = mine ? `<button type="button" class="btn" data-command="unload ${it.id}" ${busy ? 'disabled title="At home only"' : ''}>Unload</button>` : loadButton(s, it, busy, true) + scrapButton(s, it, busy, true);
  return `<div class="pg-detail ${rarityClass(it)}">${itemSheet(s, it, !mine && loadSlot(s, it) >= 0 ? { out: loadOut(s, it) } : null)}<div class="silk-acts pg-acts">${acts}</div></div>`;
}

// A stash item as a row, to scan down: its glyph, the name in its rarity colour, kind and level (and the class it's on
// elsewhere), and its three biggest stats as numbers with ▲ ▼ against what its slot runs now. A click (Enter) loads it;
// its datasheet pops up beside it. Load (or Swap) and Deconstruct on it. fit: the picked slot takes it.
// A unique's cooldown as a ring and its minutes (the picked *On the thing*), or armed. Static: redrawn with the page.
export function coolRing(s, it) {
  const c = fxCooldownOf(s, it);
  if (!c) return '';
  const r = 6, C = 2 * Math.PI * r, f = c.left ? 1 - c.left / c.total : 1, m = Math.ceil(c.left / 60000);
  const tip = `${UNIQUES[it.unique].name}\nCooldown · ${Math.round(c.total / 60000)} minutes\nOnce it fires, it rearms ${Math.round(c.total / 60000)} minutes later, real time.\n▸ ${c.left ? `Rearms in ${m} min.` : 'Armed.'}`;
  return `<span class="cool-ring${c.left ? '' : ' armed'}" title="${esc(tip)}"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="${r}" class="bg"/><circle cx="8" cy="8" r="${r}" class="fg" stroke-dasharray="${(C * f).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 8 8)"/></svg>${c.left ? `${m}m` : 'armed'}</span>`;
}
function stashTile(s, it, pick, busy) {
  const where = loadedOn(s, it.id), fit = pick.chosen && SLOT_KINDS[pick.slot] === groupOf(it);
  const out = loadOut(s, it), at = loadSlot(s, it), vs = at >= 0, why = loadBlock(s, it, busy);
  const top = Object.entries(it.stats).filter(([k]) => STATS[k]).sort(([a, x], [b, y]) => Math.abs(y) / STATS[b].base - Math.abs(x) / STATS[a].base).slice(0, 3);
  const stats = top.map(([k, v]) => {
    const d = v - (out?.stats?.[k] || 0);
    return `<span class="silk-st${v < 0 ? ' neg' : ''}">${glyph(k)}<b>${v < 0 ? '−' : '+'}${fmtStat(k, Math.abs(v))}</b><span class="sr-only"> ${esc(STATS[k].name)}</span>${vs && Math.abs(d) > 1e-9 ? `<i class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '▲' : '▼'}</i>` : ''}</span>`;
  }).join('');
  const go = why ? `aria-disabled="true" title="${esc(why)}"` : `data-command="load ${it.id}" aria-label="${esc(`${out ? 'Swap' : 'Load'} ${itemLabel(it)} into ${SLOT_REFS[at]}`)}"`;
  return `<li class="silk-tile ${rarityClass(it)}${fit ? ' fit' : ''}" data-kind="${groupOf(it)}" data-pdetail="${esc(it.id)}"><button type="button" class="silk-pick" ${go}>${glyphMarkup(it, 'sm')}<span class="silk-text"><b class="iname ${rarityClass(it)}">${isUpgrade(s, it) ? `<i class="silk-up" title="${esc(`Upgrade\nBetter than what ${out ? SLOT_REFS[at] : 'its slot'} runs now.`)}">▲</i> ` : ''}${esc(itemLabel(it))}${(() => { const r = setRead(s, it); return r ? `<i class="set-chip" title="${esc(`${r.name} (${r.n}/${r.total})\nSet bonus\nLoading it turns on the (${r.at}) bonus.`)}">▲ ${r.n}/${r.total}</i>` : ''; })()}${coolRing(s, it)}${where ? ` <span class="tag dim">on ${esc(ARCHETYPES[where].name)}</span>` : ''}</b><span class="silk-sts">${stats}</span></span><span class="pg-lv"><b>Lv ${it.level}</b><small>${esc(SLOTS[groupOf(it)]?.name || '')}</small></span></button><span class="inv-acts">${loadButton(s, it, busy)}${scrapButton(s, it, busy)}</span></li>`;
}

// Protocols you run, for the class in use (the Loadout's Protocols tab): the board, the stash, then the set bonuses
// and stat sheet. That is the order on a phone; style.css puts the stash beside the board on a wide screen.
export function protocolSlotsCard(s) {
  const p = protocolsParts(s);
  return `<section class="card silk-card"><h2>Protocols · ${esc(p.cls)} Lv ${p.lvl}</h2>${silkBoard(s, p)}</section>`;
}
export const protocolStatsCard = (s) => `<section class="card silk-statcard"><h2>Stats</h2>${setBonusCard(s)}${statSheet(s, 'hacker')}</section>`;
export function protocolStashCard(s) {
  const p = protocolsParts(s);
  return `<section class="card stash-card silk-stash"><h2>Stash · ${p.stash.length}/${STASH_CAP}${scrapAllButtons(s, p)}</h2>${overflowTray(s, p.busy)}${p.spare.length ? `<div class="pg-bar">${p.filters}${p.sorts}</div><ul class="silk-tiles">${p.tiles || '<li class="silk-none">none of these</li>'}</ul>` : `<p class="svc-line">${p.stash.length ? 'all loaded' : 'empty'}</p>`}</section>`;
}
// The stash's bulk scraps, each an icon and a count with the page's two-click confirm (data-confirm, app.js): every white
// no class runs, and every protocol that isn't ▲ (no unique or Zero-day, nothing a class runs, nothing above your level).
export const scrapAll = (s) => {
  const free = (s.stash || []).filter((it) => !loadedOn(s, it.id) && !keptItem(it));
  return { whites: free.filter((it) => it.rarity === 'stock'), notUp: free.filter((it) => !it.unique && !it.zeroDay && meetsReq(s, it, hackerLevel(s)) && !isUpgrade(s, it)) };
};
// What a Scrap all gives, as icon chips in its tooltip (combat.mjs scrapYield).
export function scrapYieldChips(list) {
  const y = scrapYield(list), rw = (g, v, tip) => `<span class="rw" title="${esc(tip)}">${glyph(g)}<b>${v}</b></span>`;
  return `<template class="tt-more">${rw('salvage', y.lo === y.hi ? `+${y.lo}` : `+${y.lo}–${y.hi}`, 'Components')}${Object.entries(y.code).map(([c, n]) => rw(c === 'any' ? 'materials' : c, `+${n}`, c === 'any' ? 'Code, a random kind' : MATERIALS[c].name)).join('')}${y.exploit ? rw('exploit', `+${y.exploit}`, 'Exploits') : ''}</template>`;
}
function scrapAllButtons(s, p) {
  const { whites, notUp } = scrapAll(s);
  const btn = (list, icon, tip, label) => `<button type="button" class="inv-btn scrap-all" data-command="deconstruct ${list.map((it) => it.id).join(' ')}" data-confirm="Scrap ${list.length}?" ${p.busy || !list.length ? 'disabled' : ''} title="${esc(list.length ? `${tip}\n▸ ${list.length} ${list.length === 1 ? 'protocol' : 'protocols'}.` : tip)}" aria-label="${esc(`${label}: ${list.length}`)}">${list.length ? scrapYieldChips(list) : ''}${glyph('scrap')}${icon}<b>${list.length}</b></button>`;
  return `<span class="scrap-alls">${btn(whites, '<i class="sa-white" aria-hidden="true"></i>', 'Scrap all whites\nDeconstructs every white in the stash that no class runs.', 'Scrap all whites')}${btn(notUp, '<i class="sa-noup" aria-hidden="true">△</i>', 'Scrap all not ▲\nDeconstructs every protocol that isn’t an upgrade.\nSpares uniques, Zero-days, what a class runs, and anything above your level.', 'Scrap all not upgrades')}</span>`;
}
// The overflow (combat.mjs addItem; the picked *Tray*): drops that found the stash full, over it, with their cells and
// Make room (two clicks: the oldest whites no class runs, as many as wait). Past OVERFLOW_CAP they're held in your pack.
const ofCells = (n) => `<span class="of-cells" aria-hidden="true">${Array.from({ length: OVERFLOW_CAP }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</span>`;
export const overflowKind = (s) => { const n = overflowHeld(s), held = Math.max(0, n - OVERFLOW_CAP); return `${Math.min(n, OVERFLOW_CAP)} of ${OVERFLOW_CAP}${held ? ` · ${held} held in your pack` : ''}`; };
export const overflowTip = 'Overflow: Drops that find your stash full wait here, oldest first. You can connect again once it is empty.\n▸ Make room in your stash: scrap or sell a protocol, or Make room.';
export function overflowTray(s, busy = active(s) || !!s.run) {
  const o = s.overflow || [];
  if (!o.length) return '';
  const n = Math.min(o.length, OVERFLOW_CAP), held = o.length - n, pick = makeRoomPick(s), k = pick.length;
  const roomTip = k ? `Make room: Scraps the ${k === 1 ? 'oldest white' : `${k} oldest whites`} no class runs: ${pick.map(itemLabel).join(', ')}.\n▸ Click twice.` : 'Make room: Every white is loaded. Deconstruct something else to make room.';
  const room = `<button type="button" class="inv-btn scrap-all of-room" data-command="makeroom" data-confirm="Scrap ${k}?" ${busy || !k ? 'disabled' : ''} data-tt-kind="${k} ${k === 1 ? 'white' : 'whites'}" title="${esc(roomTip)}" aria-label="Make room: scrap ${k}">${k ? scrapYieldChips(pick) : ''}${glyph('scrap')}<i class="sa-white" aria-hidden="true"></i><b>${k}</b></button>`;
  const tile = (it, i) => {
    const top = Object.entries(it.stats || {}).filter(([key]) => STATS[key]).sort(([a, x], [b, y]) => Math.abs(y) / STATS[b].base - Math.abs(x) / STATS[a].base).slice(0, 3);
    const tip = `${itemLabel(it)}: ${statLine(it.stats)}.\n▸ ${i < OVERFLOW_CAP ? 'It moves into your stash when a slot frees.' : 'Held in your pack: it moves in after the tray.'}`;
    return `<li class="silk-tile ${rarityClass(it)} of-tile${i < OVERFLOW_CAP ? '' : ' of-pack'}" title="${esc(tip)}" data-tt-kind="${esc(`${it.unique && setOf(it.unique) ? 'Set piece' : RARITIES[shownRarity(it)]?.name || 'Protocol'} · ${i < OVERFLOW_CAP ? 'in your overflow' : 'held in your pack'}`)}"><span class="silk-pick">${glyphMarkup(it, 'sm')}<span class="silk-text"><b class="iname ${rarityClass(it)}">${esc(itemLabel(it))}</b><span class="silk-sts">${top.map(([key, v]) => `<span class="silk-st${v < 0 ? ' neg' : ''}">${glyph(key)}<b>${v < 0 ? '−' : '+'}${fmtStat(key, Math.abs(v))}</b></span>`).join('')}</span></span><span class="pg-lv"><b>Lv ${it.level}</b><small>${esc(SLOTS[groupOf(it)]?.name || '')}</small></span></span></li>`;
  };
  return `<div class="of-tray"><div class="of-head"><span class="of-name" title="${esc(overflowTip)}" data-tt-kind="${esc(overflowKind(s))}">${glyph('tray')}<span>Overflow</span><span class="of-n">${n}/${OVERFLOW_CAP}</span>${ofCells(n)}${held ? `<span class="of-more">+${held}${glyph('pack')}</span>` : ''}</span>${room}</div><ul class="silk-tiles">${o.map(tile).join('')}</ul></div>`;
}
// The Banked card's last row while the overflow holds anything (app.js): its cells and count.
export const overflowRows = (s) => (overflowHeld(s) ? [{ label: 'Overflow', qty: `${Math.min(overflowHeld(s), OVERFLOW_CAP)}/${OVERFLOW_CAP}`, qtyHtml: `${ofCells(Math.min(overflowHeld(s), OVERFLOW_CAP))}${Math.min(overflowHeld(s), OVERFLOW_CAP)}/${OVERFLOW_CAP}`, kind: 'of', sub: `Stash ${(s.stash || []).length}/${STASH_CAP}${overflowHeld(s) > OVERFLOW_CAP ? ` · ${overflowHeld(s) - OVERFLOW_CAP} held in your pack` : ''}`, title: overflowTip, text: `Overflow ${Math.min(overflowHeld(s), OVERFLOW_CAP)}/${OVERFLOW_CAP}` }] : []);
export const protocolGearMarkup = (s) =>protocolSlotsCard(s) + protocolStashCard(s) + protocolStatsCard(s);
export const protocolsMarkup = (s) => `<div class="page-grid gear-page"><div style="display:grid;gap:12px;align-content:start">${protocolGearMarkup(s)}</div></div>`;

// ---------- costs ----------
// What something takes, as have/need chips: red when you're short. cost: { credits, code: { m: n }, salvage }.
export function needChips(s, cost) {
  const chip = (icon, have, need, name) => `<span class="need ${have >= need ? 'ok' : 'short'}" title="${esc(name)}: you have ${have}, it takes ${need}">${glyph(icon)}<b>${have}</b>/${need}</span>`;
  if (cost.salvage) out.push(chip('salvage', componentsOf(s), cost.salvage, 'Components'));
  return `<span class="needs">${out.join('')}</span>`;
}

// ---------- the server (services) ----------
export const fmtTime = (ms) => (ms >= 3600000 ? `${Math.floor(Math.ceil(ms / 60000) / 60)}h ${Math.ceil(ms / 60000) % 60}m` : ms >= 60000 ? `${Math.ceil(ms / 60000)} min` : `${Math.max(0, Math.ceil(ms / 1000))}s`);
// ---------- invasions ----------
export function invaderShort(s) {
  const inv = s.invasion;
  if (!inv) return '';
  return inv.state === 'travel' ? `${fmtLeft(inv.left)} out` : `at HOME · −${chipRate()}%/min`;
}
// One line on what the invader is doing, and whether you can intercept it.
export function invaderStatus(s) {
  const inv = s.invasion;
  if (!inv) return null;
  const why = fighting(s, inv) ? 'You are fighting it' : s.run ? 'Jack out of your run first' : active(s) ? 'Finish this fight first' : '';
  if (inv.state === 'travel') return { text: `${inv.name} reaches HOME in about ${fmtLeft(inv.left)}.`, can: !why, why };
  return { text: `${inv.name} chips ${chipRate()}% of your Integrity a minute until you intercept it.`, can: !why, why };
}
function jackInButton(st) {
  return `<button type="button" class="btn ${st.can ? 'primary' : ''}" data-command="intercept" ${st.can ? '' : 'disabled'} title="${esc(st.can ? 'Fight it now for a full kill and its bounty' : st.why)}">Intercept</button>`;
}
// An invasion's kind and quirk, as tags (what it does on hover).
function invTags(s, inv) {
  const kind = inv.kind && inv.kind !== 'raider' ? `<span class="tag ${inv.kind === 'champion' ? 'tag-crew' : 'warn'} inv-kind" title="${esc(tellOf(s, inv))}">${esc(labelOf(inv))}</span>` : '';
  const q = inv.quirk && QUIRKS[inv.quirk] ? `<span class="tag tag-strain" title="${esc(quirkLine(inv))}">${esc(QUIRKS[inv.quirk].name)}</span>` : ''; // what the quirk does to the invasion (its server's rule is about its rooms)
  return [kind, q].filter(Boolean).map((t) => ' ' + t).join(''); // a space before each, so they never butt up against the level
}
// Finish a timed build now (credit buyout): the price on the button, off if you can't pay.
// Slots as pips: filled for used, hollow for free, with an icon and the name on hover.
export function slotPips(icon, used, total, name) {
  return `<span class="slots" title="${esc(name)}: ${used} of ${total} in use">${glyph(icon)}${Array.from({ length: total }, (_, i) => `<i class="${i < used ? 'on' : ''}"></i>`).join('')}<small>${used}/${total}</small></span>`;
}
// The highest level a plain invasion from your network comes at, its server's grade and all.
export const threatTop = (s) => sendTop(s);
// A button's price, after its label: an icon and a number for each thing it takes.
const bcost = (c) => `<span class="bcost">${Object.entries(c).filter(([, n]) => n).map(([k, n]) => `<span title="${esc(k === 'credits' ? 'Credits' : MATERIALS[k]?.name || k)}">${glyph(k)}${n}</span>`).join('')}</span>`;
// What delivering will do to the giver's rivals and allies (factions.mjs rippleRep), before you take it: after a hairline,
// a smaller chip a faction in its colour; one that crosses a tier wears ▲ or ▼, the rule in its tip.
function rippleChips(s, g, d) {
  const F = FX[g];
  if (!F || !d) return '';
  const moves = [...(F.rivals || []).map((f) => [f, -Math.round(d * RIPPLE.rival), 'rival']), ...(F.allies || []).map((f) => [f, Math.round(d * RIPPLE.ally), 'ally'])].filter(([, n]) => n);
  if (!moves.length) return '';
  const tierAt = (r) => Math.max(0, REP_TIERS.findLastIndex((m) => r >= m));
  return `<i class="rw-sep"></i>${moves.map(([f, n, rel]) => {
    if (!metFaction(s, f)) return `<span class="rw rip unmet" title="${esc(`Unknown faction\n${F.short}’s ${rel}, not met yet.\n▸ Their rep moves once you meet them.`)}"><b>?</b></span>`; // a faction you haven't met: a grey ?, its rep untouched (factions.mjs changeRep)
    const a = rep(s, f), b = Math.max(1, Math.min(100, a + n)), cross = tierAt(a) !== tierAt(b), T = FX[f].tiers;
    const tip = `${FX[f].name}\n${F.short}’s ${rel}\n${cross ? `Rep ${a} → ${b}. ${n > 0 ? 'Up' : 'Down'} to ${T[tierAt(b)]}.` : `Rep ${a} → ${b}, ${T[tierAt(b)]}.`}\n▸ Work for a faction ${rel === 'rival' ? 'costs half its rep with each rival' : 'pays a quarter of its rep to each ally'}.`;
    return `<span class="rw rip${cross ? ' cross' : ''}" style="--fc:${FX[f].color}" title="${esc(tip)}">${glyph('f-' + f)}<b>${n > 0 ? '+' : '−'}${Math.abs(n)}</b>${cross ? `<i>${n > 0 ? '▲' : '▼'}</i>` : ''}</span>`;
  }).join('')}`;
}
// A contract's pay as icon chips: credits, XP, standing and rep, anything extra.
export function rewardChips(s, c) {
  const r = c.reward, chip = (ic, v, tip, cls = '') => `<span class="rw ${cls}" title="${esc(tip)}">${glyph(ic)}<b>${esc(String(v))}</b></span>`;
  return [r.credits && chip('credits', r.credits, 'Credits'),
    xpOf(s, c) && chip('xp', xpOf(s, c), 'XP'),
    r.standing && chip('f-halcyon', `${r.standing > 0 ? '+' : ''}${r.standing}`, 'Halcyon standing', r.standing < 0 ? 'neg' : ''),
    (r.rep != null || c.offBooks) && repOf(c) && chip('f-' + jobGiver(c), `+${repOf(c)}`, `${FACTIONS[jobGiver(c)].short} rep`) + rippleChips(s, jobGiver(c), repOf(c)), // the rep delivery pays (mail.mjs repOf): the giver's chip, then each faction it moves (the picked *Ripple chips*)
    r.relay && chip('relay', `×${r.relay}`, 'A relay'), (r.drop || r.daemon) && chip('item', '+1', 'A protocol, Tuned or better'), r.item && chip('item', '+1', 'A protocol'), r.pick && chip('item', '1 of 3', `Pick one of three ${RARITIES[r.pick]?.name || ''} protocols at your level.`, `pick r-${r.pick}`)].filter(Boolean).join('');
}
// How to trace an unknown server, shown rather than explained (docs/style-guide.md section 0): the way that is
// tracing it now on top, with pips for the kills or clears still needed; then every other way as an icon, a label and
// what it adds, shaded with a lock in its icon's place until you have it. The sentences live in the rows' tooltips.
function traceWays(s, h, via, kit) {
  const relay = !!h.pinged, route = `ping-${h.id}.trc`, banked = !!via?.state?.taken?.['/' + route], left = 100 - h.lead;
  const fam = FAMILIES[h.family]?.name || '?', at = viaName(s, h);
  // A way you don't have yet wears a lock in its icon's place, on a shaded row.
  const row = (ic, label, gain, tip, state = 'on') => `<li class="tw ${state}" title="${esc(tip)}">${glyph(state === 'off' ? 'lock' : ic)}<span>${esc(label)}</span><b>${esc(gain)}</b></li>`;
  const pips = (n) => (n > 0 ? `<span class="tw-pips" aria-label="${n} more">${'<i></i>'.repeat(Math.min(n, 10))}${n > 10 ? '<small>+</small>' : ''}</span>` : '');
  // The main way: SPRAWL-00's kills (the ? closest to being found goes first), or first clears of the server it hangs off.
  const zone = h.via === CONFIG.zone.id, per = zone ? leadOf(s, Math.min(hackerLevel(s), CONFIG.zone.maxLevel)) : HIDDEN.firstClear;
  const need = per > 0 ? Math.ceil(left / per) : 0;
  const tip = zone
    ? (per > 0 ? `Each kill in ${at} traces the unknown server closest to being found. About ${need} more will finish this one.` : `${at}'s viruses are too far below your level to trace it.`)
    : `The first clear of each room on ${at} traces the servers beside it. About ${need} more will finish this one. Mapping ${at} traces it the rest of the way.`;
  const main = `<div class="tw-main${per > 0 ? '' : ' dim'}" title="${esc(tip)}">${glyph('kill')}<span class="tw-what"><b>${esc(zone ? `Kills in ${at}` : `First clears on ${at}`)}</b>${pips(need)}</span><em>${per > 0 ? `+${per}%` : '—'}</em></div>`;
  const ways = [
    // Lit only while its invasion is on its way: until then there's nothing to beat.
    row('spike', 'Beat its invader', `+${HIDDEN.winLead}%`, `If it sends an invasion, jack in and win to trace it ${HIDDEN.winLead}%. If your wall stops the invasion, it traces it ${HIDDEN.blockLead}%.`, s.invasion?.hidden === h.id ? 'on' : 'off'),
    relay
      ? row(FAM_GLYPH[h.family] || 'kill', `Kill any ${fam}`, `+${HIDDEN.killLead}%`, `Your relay on ${at} hears every ${fam} you kill, at home or on a run.`)
      : row('relay', 'Relay', `+${HIDDEN.killLead}% · +${HIDDEN.routeLead}%`, `A relay on ${at} adds ${HIDDEN.killLead}% for each kill of its family and ${HIDDEN.routeLead}% for its route file.`, 'off'),
    relay && row('relay', route, banked ? 'Banked' : `+${HIDDEN.routeLead}%`, banked ? 'Banked.' : `Pull it from ${at} and bank it.`, banked ? 'done' : 'on'),
    row('injector', kit.injector ? `Trace injector ×${kit.injector}` : 'Trace injector', '+30%', kit.injector ? 'Use it below.' : 'Halcyon, Kestrel and LANTERN sell them.', kit.injector ? 'on' : 'off'),
  ].filter(Boolean).join('');
  return `${main}<ul class="trace-ways">${ways}</ul>`;
}
// The invasion's own card on the map: its name and tags, then rows (label | value) like HOME's card: where it's from,
// where it is (a bar on its road, the chip at HOME), its bounty and its daemon chance; Intercept under them.
// Your invasion streak (invasion.mjs STREAK, the picked *Streak row*): a row of its own under Bounty, a pip a stop, its
// share of the bounty; the rule in its tip. Nothing with no streak.
export function streakLine(s) {
  const n = Math.min(streakOf(s), STREAK.max), pct = Math.round((streakMult(s) - 1) * 100);
  if (!n) return '';
  const tip = `Streak\nInvasions\nEach invasion you stop in a row adds ${Math.round(STREAK.step * 100)}% to the next bounty, up to ${Math.round(STREAK.step * STREAK.max * 100)}%. One that leaves HOME unpaid ends it.\n▸ ${streakOf(s)} in a row: +${pct}%.`;
  return srvLine('medal', 'Streak', `<span class="stk-pips inv">${Array.from({ length: STREAK.max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`, `+${pct}%`, tip);
}
function invaderCard(s) {
  const inv = s.invasion;
  if (!inv) return '';
  const st = invaderStatus(s), home = inv.state !== 'travel', b = bountyOf(s, inv), name = MATERIALS[b.code]?.name || b.code;
  const pct = home ? 100 : (1 - inv.left / Math.max(1, inv.total)) * 100;
  const odds = b.capture ? 'sure' : `${Math.round(daemonChance(s, home ? 'you' : 'intercept') * 100)}%`;
  const tags = `${levelTag(s, inv.level)}${invTags(s, inv)}${inv.mutation ? ` <span class="tag tag-mut" title="${esc(MUTATIONS[inv.mutation].rule)}">${esc(MUTATIONS[inv.mutation].name)}</span>` : ''}${inv.strain && STRAINS[inv.strain] ? ` <span class="tag tag-strain" title="${esc(STRAINS[inv.strain].rule || '')}">${esc(STRAINS[inv.strain].name)}</span>` : ''}`;
  const where = home
    ? srvLine('kill', 'At HOME', `<span class="srv-bar hp low"><span style="width:${Math.round((100 * leavesIn(inv)) / LEAVE_MS)}%"></span></span>`, `−${chipRate()}<small>%/min</small>`, `It chips ${chipRate()}% of your max Integrity a minute. Left alone, it leaves in ${fmtLeft(leavesIn(inv))}, its bounty unpaid.`)
    : srvLine('clock', 'Arrives', `<span class="srv-bar inv-road"><span style="width:${Math.round(pct)}%"></span></span>`, fmtLeft(inv.left), 'Intercept it on its road for a better daemon chance.');
  return `<section class="card inv-card ${home ? 'breach' : 'travel'}"><h2>Invasion</h2><h1>${esc(inv.name)}</h1><p class="svc-line tagline">${tags}</p>
    ${srvLine('router', 'From', '', `<span class="inv-from">${esc(inv.fromName)}</span>`)}
    ${where}
    ${srvLine(b.code, 'Bounty', '', b.now >= b.max ? `${b.now}` : `${b.now}<small> → ${b.max}</small>`, `${name} for your kill: ${b.now} now, up to ${b.max} the longer it sits at HOME.`)}${streakLine(s)}
    ${srvLine('daemon', 'Daemon', '', odds, b.capture ? 'Your kill leaves a capture: a sure daemon, and a chance at a unique only invasions carry.' : `The chance your kill leaves a daemon (band ${daemonBand(inv.level)}, level ${inv.level}). Every stop without one raises it.`)}
    ${tellOf(s, inv) ? `<p class="inv-tell">${esc(tellOf(s, inv))}</p>` : ''}
    <div class="row acts">${jackInButton(st)}</div></section>`;
}
// Server architecture: picked at server level 20, a trade each way.
// ---------- networks (network.mjs) ----------
// A network's card: what you've learned about it by playing there (network.mjs intelOf). The families you've beaten
// as a bar, then its strain, boss, events and riches as ??? until you've found each, and its natives as ??? until named.
const NATIVE_SLOT = (id) => SLOTS[BASES[UNIQUES[id]?.base]?.slot]?.name || '';
export function networkCardMarkup(s, who = 'you', opts = {}) {
  const g = sigOf(s, who);
  if (!g) return '';
  // Only what you've learned by playing on it (network.mjs intelOf): nothing here is told.
  const n = intelOf(s, who), fought = Object.entries(n.fam).filter(([f]) => FAMILIES[f]).sort((a, b) => b[1] - a[1]); // saves from before this kept guards' too
  const total = fought.reduce((a, [, k]) => a + k, 0);
  const lean = fought.length
    ? `<div class="lean-bar">${fought.map(([f, k], i) => `<span class="lean-seg l${Math.min(i, 2)}" style="width:${Math.round((k / total) * 100)}%" title="${esc(FAMILIES[f].name)}: ${k} of the ${total} viruses you've beaten here">${glyph(codeOf(f))}${esc(FAMILIES[f].name)}</span>`).join('')}</div>`
    : '<p class="net-none">Nothing beaten here yet. What runs on it shows here as you fight.</p>';
  const unknown = '<span class="coll-q">???</span>';
  const lair = who === 'you' ? lairOf(s) : memberServers(s).find((l) => l.id === `${who}-lair`);
  const B = BOSSES[g.boss];
  const bossLine = lair ? `<button type="button" class="act" data-go="map:${who === 'you' ? '' : 'con='}${esc(lair.id)}" title="${esc(B.about)}">${glyph('kill')}${esc(B.name)}</button><small>${esc(lair.name)}</small>` : unknown;
  const events = who === 'you' ? g.events.filter((k) => knowsEvent(s, k)) : [];
  const rows = [
    ['Strain', knowsStrain(s, who) ? `<span class="tag" title="${esc(STRAINS[g.strain].rule)}">${esc(STRAINS[g.strain].name)}</span><small>turns up often</small>` : unknown],
    ['Boss', bossLine],
    ...(who === 'you' ? [['Events', events.length ? events.map((k) => `<span class="tag">${esc(EVENT_CARDS[k]?.name || k)}</span>`).join('') + '<small>come up often</small>' : unknown]] : []),
    ['Rich in', knowsRich(s, who) ? `<span class="tag">${glyph(g.code.rich)}${esc(MATERIALS[g.code.rich].short)}</span><span class="tag">${glyph(g.code.extra === 'salvage' ? 'salvage' : 'exploit')}${g.code.extra === 'salvage' ? 'Components' : 'Exploits'}</span>` : unknown],
  ].map(([k, v]) => `<div class="net-row"><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  const posts = postsOf(s);
  const natives = g.uniques.map((id) => {
    const u = UNIQUES[id], known = named(s, id), got = !!s.collection?.[id];
    const listen = known && posts && !got ? (s.listen === id ? '<span class="tag hot" title="Your Listening Posts make it likelier">listening</span>' : `<button type="button" class="act dim" data-run="listen ${esc(id)}" title="Listen for it">listen</button>`) : '';
    return known
      ? `<li class="net-native${got ? ' on' : ' heard'}" title="${esc(`${effectLine({ unique: id })} ${u.flavour || ''}`)}"><b class="iname r-zeroday">${esc(u.name)}</b><small>Lv ${u.level} · ${esc(NATIVE_SLOT(id))}${got ? ' · found' : ''}</small>${listen}</li>`
      : '<li class="net-native" title="Not seen or named yet"><span class="coll-q">???</span></li>';
  }).join('');
  const dark = who === 'you' ? eventsOf(s).filter((ev) => ev.card === 'darknet') : [];
  const darkRows = dark.map((ev) => darknetCard(s, ev)).join(''); // a darknet listing (event-cards.mjs)
  return `<section class="card net-card" data-net="${esc(who)}"><h2 title="A network's signature comes from its seed">Network · ${esc(whoLabel(who))}</h2><h1>${esc(g.name)}</h1>
    ${lean}<dl class="net-rows">${rows}</dl>
    <h3 class="net-sub">Native</h3><ul class="net-natives">${natives}</ul>${darkRows}${opts.extra || ''}</section>`;
}


export function logsMarkup(s) {
  return `<div class="page-grid"><section class="card"><h2>Logs</h2><ol class="fulllog">${s.logs.slice(-300).map((e) => `<li>c${e.cycle} · ${esc(e.message)}</li>`).join('')}</ol></section>
    <section class="card"><h2>Fight reports</h2><p>Balance telemetry for playtesting.</p>${s.reports.length ? `<details><summary>${s.reports.length} report(s)</summary><pre>${esc(JSON.stringify(s.reports.slice(-5), null, 1))}</pre></details>` : '<p>None yet.</p>'}</section></div>`;
}

export function lessonMarkup(t, lessons) {
  const lesson = lessons[t.index];
  const done = t.phase === 'complete';
  return `<section class="card lesson" id="lesson-card"><h2>Tutorial ${done ? '· complete' : `· ${t.index + 1} of ${lessons.length}`}</h2>
    <h1>${esc(done ? 'Done' : lesson.title)}</h1>
    <p>${esc(done ? t.result : t.phase === 'review' ? t.result : lesson.explain)}</p>
    ${!done && t.phase === 'ready' ? `<p class="expect">${esc(lesson.command)}</p>` : ''}
    ${t.error ? `<p style="color:var(--hot)">${esc(t.error)}</p>` : ''}
    <div class="row">${t.phase === 'review' ? '<button class="btn primary" data-tutorial="continue">Continue</button>' : ''}${done ? '<button class="btn primary" data-tutorial="finish">Back to Home</button><button class="btn" data-tutorial="replay">Replay</button>' : '<button class="btn" data-tutorial="exit">Leave tutorial</button>'}</div></section>`;
}

// ---------- the net ----------
// One column: header (where, Integrity, pack), then the terminal. Everything you
// act on is in the terminal or the buttons under the prompt.

const NET_CLASS = { 'net-scan': 'scan-li', 'net-cmd': 'you', 'net-err': 'warn', 'net-good': 'good', 'net-file': 'file', 'net-ls': 'ls', 'net-sweep': 'sweep-li', 'net-out': 'note', 'run-start': 'good', intrusion: 'bad', victory: 'good', crashed: 'bad', disconnected: 'bad', 'jacked-out': 'good', trap: 'bad', 'pack-hit': 'bad', lead: 'good', located: 'good', warning: 'warn' };

// Who's in a SPRAWL-00 folder (presence.mjs): a dot each, friends lit, a name on hover.
const peopleChips = (list = []) => (list.length ? `<span class="ls-people" title="${esc(list.map((x) => x.handle + (x.fighting ? ' (fighting)' : '')).join(', '))}">${list.slice(0, 3).map((x) => `<span class="who${x.crew ? ' crew' : x.friend ? ' friend' : x.member ? ' member' : ''}${x.fighting ? ' fighting' : ''}">${esc(x.handle)}</span>`).join('')}${list.length > 3 ? `<span class="who more">+${list.length - 3}</span>` : ''}</span>` : '');
function lsMarkup(e) {
  const pulls = e.entries.filter((x) => x.pull).length;
  return `${e.here?.length ? `<div class="ls-here">here ${peopleChips(e.here)}</div>` : ''}<div class="ls">${pulls >= 2 ? `<div class="ls-all"><button type="button" class="tok act" data-run="pull all" title="Every file here into your pack">pull all · ${pulls}</button></div>` : ''}${e.entries.map((x) => {
    const tags = x.tags.filter((t) => !(t === 'pull' && x.pull)).map((t) => t === 'crew' ? '<span class="tag tag-crew" title="Crew room: An elite built for a party. It is very hard to beat alone and drops better loot.">◆ CREW</span>' : `<span class="tag tag-${esc(t)} ${t === 'guarded' || t === 'virus' ? 'warn' : 'dim'}">${esc(t)}</span>`).join('');
    const name = x.kind === 'dir' ? (x.name === '..' ? '..' : x.name + '/') : x.name;
    const main = x.cmd.endsWith(' ') ? `data-prefill="${esc(x.cmd)}"` : `data-run="${esc(x.cmd)}"`;
    // Counts for a contract: a small marker, the contract(s) on hover.
    const job = x.jobs?.length ? `<span class="ls-job" title="${esc(x.jobs.join('\n'))}">${glyph('contract')}</span>` : '';
    return `<div class="ls-row${job ? ' wanted' : ''}"><span class="ls-kind">${x.kind === 'dir' ? 'd' : x.kind === 'virus' ? '!' : '-'}</span><button type="button" class="tok ${x.kind}" ${main} title="${esc(x.cmd.trim())}">${esc(name)}</button>${job}<span class="ls-size">${esc(x.size || '')}</span>${tags}${peopleChips(x.people)}${x.pull ? `<button type="button" class="tok act" data-run="${esc(x.pull)}">pull</button>` : ''}</div>`;
  }).join('')}</div>`;
}

// Log sweep: which lines you've lit up, and the filter. Screen-only state; the answer is a command.
export const sweepUi = { flags: new Map(), filter: 'all', key: '' };
const SWEEP_COLORS = 3;
function sweepMarkup(s, e, live) {
  const p = e.sweep;
  const loc = s.locations.find((l) => l.id === e.location);
  const solved = loc?.state?.sweep?.solved || p.solved;
  if (!live) return `<div class="sweep past">${esc(e.message)}${solved ? ` <span class="tag you">swept</span>` : ''}</div>`;
  return sweepBlock(p, { solved, tries: loc?.state?.sweep?.tries || 0, key: e.location });
}
// The sweep itself (its log, the filters, the suspects): the old runs' incident file, and a thread's process log on a
// temporary server (threads-view.mjs). solved: the answer once found; tries: wrong answers so far.
// act: a suspect button's attributes (a terminal room's board plays it); wrong: suspects already ruled out; label: the
// foot's word once it's over.
export function sweepBlock(p, { solved = null, tries = 0, key = '', act = (a) => `data-run="sweep ${esc(a)}"`, wrong = [], label = 'Swept' } = {}) {
  if (sweepUi.key !== key) { sweepUi.key = key; sweepUi.flags = new Map(); sweepUi.filter = 'all'; }
  const f = sweepUi.filter;
  const shown = p.rows.filter((x) => f === 'all' || x.kind === f);
  const grid = `style="grid-template-columns:${p.cols.map((c, i) => (i === p.cols.length - 1 ? 'minmax(0,1fr)' : Math.max(c.length, ...p.rows.map((x) => x.cells[i].length)) + 1 + 'ch')).join(' ')}"`;
  const cell = (v, i, tone) => `<span class="sw-c${i === p.toneCol && tone ? ' ' + tone : ''}">${esc(v)}</span>`;
  const row = (x) => {
    const c = x.flag && sweepUi.flags.has(x.flag) ? ` flag${sweepUi.flags.get(x.flag)}` : '';
    const body = x.cells.map((v, i) => cell(v, i, x.tone)).join('');
    return x.flag ? `<button type="button" class="sw-line${c}${x.tone === 'dim' ? ' dimmed' : ''}${solved && x.flag === solved ? ' won' : ''}" ${grid} data-sweep-flag="${esc(x.flag)}">${body}</button>` : `<div class="sw-line quiet" ${grid}>${body}</div>`;
  };
  const filt = (id, label) => `<button type="button" class="sw-filter${f === id ? ' on' : ''}" data-sweep-filter="${id}">${esc(label)}</button>`;
  const suspects = p.suspects.map((a) => (solved ? `<span class="sw-suspect${a === solved ? ' guilty' : ' cleared'}">${esc(a)}</span>` : wrong.includes(a) ? `<span class="sw-suspect cleared">${esc(a)}</span>` : `<button type="button" class="sw-suspect" ${act(a)}>${esc(a)}</button>`)).join('');
  return `<div class="sweep${solved ? ' solved' : ''}"><div class="sw-head"><b>${glyph('ids')}${esc(p.file)}</b><span class="sw-q">${esc(p.question)}</span><span class="sw-filters">${filt('all', 'All')}${filt('a', p.filters[0])}${filt('b', p.filters[1])}</span></div>${p.note ? `<div class="sw-note">${esc(p.note)}</div>` : ''}<div class="sw-cols sw-line" ${grid}>${p.cols.map((c) => `<span>${esc(c)}</span>`).join('')}</div><div class="sw-log">${shown.map(row).join('') || '<div class="sw-line quiet">nothing matches</div>'}</div><div class="sw-foot"><span class="sw-label">${solved ? esc(label) : 'Your answer'}</span>${suspects}${!solved && tries ? `<small class="sw-tries">${tries} wrong</small>` : ''}</div></div>`;
}

// "Did you mean …?": the guess as a button (a guess ending in a space prefills the prompt instead).
export const suggestButton = (e) => (e.suggest ? ` <button type="button" class="tok act suggest" data-prefill="${esc(e.suggest)}">${esc(e.suggest.trim())}</button>` : '');

export function netTranscript(s, limit = 80) {
  const runStart = s.logs.findLastIndex((e) => e.type === 'run-start');
  // One folder at a time: from the cd that brought you here, unless you asked for the history.
  const room = s.run && !s.run.history && s.run.roomFrom ? s.logs.findIndex((e) => e.id === s.run.roomFrom) : -1;
  const start = room > runStart ? room : runStart;
  const earlier = start > runStart ? '<li class="note earlier"><button type="button" class="tok act" data-run="history">earlier</button></li>' : '';
  // Warnings from a fight (typos, bad targets) belong to the fight: the terminal skips them.
  const lines = s.logs.slice(Math.max(0, start)).filter((e) => NET_CLASS[e.type] !== undefined && !(e.type === 'warning' && e.fight)).slice(-limit);
  const lastSweep = lines.findLastIndex((e) => e.type === 'net-sweep');
  return earlier + lines.map((e, i) => `<li class="${NET_CLASS[e.type]}">${e.type === 'net-ls' && e.entries ? lsMarkup(e) : e.type === 'net-sweep' && e.sweep ? sweepMarkup(s, e, i === lastSweep) : e.type === 'net-scan' && e.card ? scanMarkup(e) : esc(e.message) + suggestButton(e)}</li>`).join('');
}


export const signalLevel = (run) => (run.integrity / run.max <= 0.3 ? 'low' : run.integrity / run.max <= 0.6 ? 'mid' : 'ok');

// On a run, the Leads panel (toggled from the run's header): every trace in progress. A family's
// lead (kills of it), and each unknown server you can see (where it hangs off, its layer), with its
// percent; a contract's marker on the flagged ones. Click one to see it on the map.
function leadsPanel(s) {
  const fams = [];
  const nodes = shownHidden(s);
  const bar = (n) => `<span class="ld-bar"><span style="width:${Math.min(100, n)}%"></span></span><b class="ld-n">${Math.floor(n)}%</b>`;
  const famRows = fams.map(([f, n]) => `<li class="ld-row" data-go="map:lead-${esc(f)}" title="${esc(FAMILIES[f].name)} lead">${glyph(f)}<span class="ld-name">${esc(FAMILIES[f].name)}</span>${bar(n)}</li>`).join('');
  const nodeRows = nodes.map((n) => { const via = s.locations.find((l) => l.id === n.via); const flag = hiddenFlagged(s, n); return `<li class="ld-row${flag ? ' wanted' : ''}" data-go="map:${esc(n.id)}" title="Unknown ${n.pinged || n.seen ? esc(FAMILIES[n.family].name.toLowerCase()) + ' ' : ''}server past ${esc(viaName(s, n))}">${glyph('trace')}<span class="ld-name">? <small>${esc(viaName(s, n))} · F${n.depth}</small></span>${flag ? `<span class="ls-job">${glyph('contract')}</span>` : ''}${bar(n.lead)}</li>`; }).join('');
  // Faction hubs you haven't located (once the board is open): their trace, from their servers.
  const hubRows = (hubsOf(s).length ? FACTION_IDS.filter((f) => !hubFound(s, f)) : []).map((f) => `<li class="ld-row" style="--fc:${FX[f].color}" title="${esc(FX[f].hub.name)}">${fIcon(f)}<span class="ld-name">${esc(FX[f].short)} <small>hub</small></span>${bar(hubTraceOf(s, f))}</li>`).join('');
  return `<aside class="net-leads"><h3>${glyph('trace')}Leads</h3>${famRows || nodeRows || hubRows ? `${famRows ? `<ul class="ld-list">${famRows}</ul>` : ''}${nodeRows ? `<h4>Unknown servers</h4><ul class="ld-list">${nodeRows}</ul>` : ''}${hubRows ? `<h4>Faction hubs</h4><ul class="ld-list">${hubRows}</ul>` : ''}` : '<p class="quiet">none</p>'}</aside>`;
}

export function netMarkup(s, { leads = false } = {}) {
  if (!s.run) {
    return `<div class="page-grid"><section class="card"><h2>The net</h2><h1>Not connected</h1><div class="row">${btn('connect ' + CONFIG.zone.id, 'Connect to ' + CONFIG.zone.name, true)}</div>${s.locations.length ? locationList(s) : ''}</section></div>`;
  }
  const loc = currentLocation(s);
  const pct = (s.run.integrity / s.run.max) * 100;
  const level = signalLevel(s.run);
  return `<section class="panel net-one" data-pane="ssh ${esc(s.profile?.handle || 'rookie')}@${esc(loc.id)}">
    <header class="net-head">
      <div class="net-where"><b>${esc(loc.name)}${loc.depth > 1 ? ` <span class="tag">layer ${loc.depth}</span>` : ''}${QUIRKS[loc.quirk] ? ` <span class="tag tag-quirk" data-quirk="${loc.quirk}" title="${esc(QUIRKS[loc.quirk].rule)}">${esc(QUIRKS[loc.quirk].name)}</span>` : ''}</b><span>${esc(s.run.cwd)}</span></div>
      <div class="net-signal ${level}" title="Integrity: your health. Moving costs ${lifted(CONFIG.cdCost, hackerLevel(s))}. At 0 the visit is undone."><span class="lbl">Integrity</span><span class="sigbar"><span style="width:${pct}%"></span></span><strong>${s.run.integrity}</strong><small>/${s.run.max}</small></div>
      ${!loc.zone && !loc.rogue ? `<div class="net-trace${(s.run.trace || 0) >= 70 ? ' hot' : (s.run.trace || 0) < TRACE.clean ? ' low' : ''}${s.run.hunter ? ' hunted' : ''}" title="Trace: How loud this break-in has been. Moves, pulls, wrong passwords and fights raise it. Spoof lowers it. At 100, a hunter comes and you can't jack out until it's down. Under ${TRACE.clean}% with the vault open, the job is clean and pays 25% more credits."><span class="lbl">Trace</span><span class="sigbar"><span style="width:${s.run.trace || 0}%"></span></span><strong>${s.run.hunter ? 'HUNTED' : (s.run.trace || 0) + '%'}</strong></div>` : ''}
      <button type="button" class="net-pack" data-run="pack" title="What you're carrying (unbanked)">pack <b>${s.run.pack.length}</b></button>
      <button type="button" class="net-pack net-leads-btn" data-leads aria-pressed="${leads}" title="Leads">${glyph('trace')}leads</button>
    </header>
    <div class="net-body${leads ? ' with-leads' : ''}"><ol class="term" id="term">${netTranscript(s)}</ol>${leads ? leadsPanel(s) : ''}</div>
  </section>`;
}

export function netTrayMarkup(actions) {
  return `<div class="next"><span class="next-label">here:</span>${actions.map((a) => `<button type="button" class="nextbtn ${a.hot ? 'hot' : ''}" ${a.prefill ? `data-prefill="${esc(a.prefill)}"` : `data-run="${esc(a.cmd)}"`}>${esc(a.label)}${a.note ? `<small>${esc(a.note)}</small>` : ''}</button>`).join('')}<button type="button" class="nextbtn quiet" data-run="help">help</button></div>`;
}

// ---------- daemons ----------
// The Loadout's Daemons tab is daemons-view.mjs (the party, the bench, the roster and the panel).
import { daemonsMarkup, daemonUi } from './daemons-view.mjs';
export { daemonsMarkup, daemonUi };
// A daemon's glyph as a small icon (the Daemons tab draws sprites instead; daemon-sprites.mjs).
const DAEMON_GLYPH = { breakpoint: 'cut', nudge: 'hit', drain: 'leech', kindle: 'burn', airbag: 'shield', crowbar: 'scrap', flare: 'crit', wiretap: 'ids', capacitor: 'shield', backscatter: 'countermeasures', drill: 'spike', afterburn: 'burn', lookout: 'watchman', checkpoint: 'snapshot', leash: 'upload', sieve: 'scrubber', ricochet: 'echo', spite: 'claw', domino: 'kill', rod: 'stun', overseer: 'hit', reaper: 'kill', broadcast: 'uplink', void: 'stall', pendulum: 'sync', sledge: 'damage', hotspare: 'repair', lifeline: 'heal', tandem: 'mirror', guillotine: 'cut' };
export const daemonGlyph = (id, cls = 'badge') => glyph(DAEMON_GLYPH[id] || id, cls);

// ---------- mail: letters, the contract board and the Halcyon retainer ----------
// sel: 'l<id>' a letter, 'j<id>' a contract (taken or on the board).
const jobTag = (s, c) => (c.done ? ['Done', 'dim'] : contractReady(s, c) ? ['Ready', 'you'] : c.offBooks ? ['Off books', 'hot'] : c.story !== undefined ? ['LOWLIGHT', ''] : ['Active', '']);
const floorTag = (c) => `<span title="A floor job: floor ${c.chain}'s own chain">Floor ${c.chain}</span>`;
// A contract's icon, by its kind (the mail's contract card and the map's tracker).
const jobIcon = (c) => ({ kill: 'kill', strain: 'kill', bounty: 'bounty', takeover: 'takeover', materials: 'materials', item: 'item', side: 'f-' + c.faction, install: 'canary', defuse: 'lock', sweep: 'trace', exfil: 'upload', heist: 'stealth', puzzle: 'cipher', lair: 'bounty', boss: 'bounty', rooms: 'trace', map: 'trace' }[c.type] || 'item');
// Whose contract it is: its faction, Halcyon's board, or none for LOWLIGHT (the mail's rows and the map's tracker).
const jobFaction = (c) => c.faction || (c.story !== undefined || /LOWLIGHT/.test(c.from) ? null : 'halcyon');
// A contract's level (mail.mjs levelOf) as a tag in WoW colours before its name: Lv 12, or Lv 8+ for kills.
const jobLv = (s, c) => { const x = contractLevel(s, c); return x ? `<span class="mlvl">${levelTag(s, x.level, `Lv ${x.level}${x.plus ? '+' : ''}`)}</span>` : ''; };
const lvBare = (s, c, t) => (contractLevel(s, c)?.plus ? t.replace(/, Lv \d+\+$/, '') : t); // the tag says it, so the name doesn't
// A strain contract's streak (mail.mjs SLAYER, the picked *Streak row*): five pips, the fifth ×2 in amber; where the
// streak stands in this run of five.
export function streakRow(s) {
  const n = s.slayer?.streak || 0, at = n % SLAYER.every;
  const tip = `Strain streak\nContract\nEvery fifth strain contract delivered in a row pays double and rolls for the strain’s trophy.\n▸ ${n} in a row. Dropping one starts the count over.`;
  return `<div class="streak-row" title="${esc(tip)}"><span class="stk-k">Streak</span><span class="stk-pips">${Array.from({ length: SLAYER.every }, (_, i) => `<i class="${i < at ? 'on' : ''}${i === SLAYER.every - 1 ? ' x2' : ''}"></i>`).join('')}</span><b class="stk-x">×2</b></div>`;
}
function jobBox(s, c, now) {
  const isOffer = c.expiresAt != null;
  const pr = contractProgress(s, c), ok = contractReady(s, c);
  const full = heldCount(s) >= MAIL.take, place = placeOf(s, c);
  const acts = c.done ? '' : isOffer
    ? `<button type="button" class="btn primary" data-command="mail accept ${c.id}" ${full ? `disabled title="You hold ${MAIL.take} contracts. Deliver or drop one first."` : ''}>Take</button>${place ? `<button type="button" class="btn" data-go="${esc(place)}">${glyph('trace')}Show on map</button>` : ''}`
    : `<button type="button" class="btn primary" data-command="mail deliver ${c.id}" ${ok ? '' : 'disabled'}>Deliver</button>${place && !ok ? `<button type="button" class="btn" data-go="${esc(place)}">${glyph('trace')}Show on map</button>` : ''}${c.story === undefined && !c.chain ? `<button type="button" class="btn" data-command="mail drop ${c.id}"${c.type === 'strain' && s.slayer?.streak ? ` title="${esc(`Drop\nStrain contract\nYour streak of ${s.slayer.streak} starts over at 0.`)}">Drop <small class="drop-cost">streak ${s.slayer.streak} → 0</small>` : '>Drop'}</button>` : ''}`;
  return `<div class="contract${ok ? ' ready' : ''}${c.done ? ' done' : ''}${isOffer ? ' offer' : ''}">
    <div class="c-head"><b>${glyph(jobIcon(c), 'badge')}${c.done ? esc(contractTitle(s, c)) : jobLv(s, c) + esc(lvBare(s, c, contractTitle(s, c)))}</b>${c.offBooks ? '<span class="tag hot">Off the books</span>' : ''}${isOffer && c.type !== 'side' && !c.waits ? `<small class="c-exp">expires in ${fmtTime(c.expiresAt - now)}</small>` : isOffer && c.type === 'side' ? '<span class="tag you">your call</span>' : ''}</div>
    ${isOffer ? '' : `<div class="lvl-row"><span class="lvl-bar"><span style="width:${Math.round(pr.part * 100)}%"></span></span><small>${esc(pr.text)}</small></div>`}${c.type === 'strain' && !c.done ? streakRow(s) : ''}
    <div class="rw-chips" title="${c.done ? 'Paid' : 'Pays'}: ${esc(rewardLine(s, c))}">${rewardChips(s, c)}</div>
    ${acts ? `<div class="row">${acts}</div>` : ''}
  </div>`;
}
// wick's letter (the *Transmission*): dated, his bust beside his lines on the amber rule, signed with his key, like the
// quest window. His key is a fixed fingerprint of his handle.
const WICK_KEY = (() => { let h = 2166136261; for (const c of 'wick · LOWLIGHT') h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; const x = h.toString(16).toUpperCase().padStart(8, '0'); return `${x.slice(0, 4)}·${x.slice(4)}`; })();
const letterDate = (at) => { if (!at) return ''; const d = new Date(at); return `${d.getDate()} ${['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'][d.getMonth()]} · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
function wickLetter(item, body, at, job) {
  return `<section class="card mread mread-wick"><div class="ml-kick"><h2>${esc(item.from)}</h2>${at ? `<time>${esc(letterDate(at))}</time>` : ''}</div><h1>${esc(item.subject)}</h1>
    <div class="ml-tx">${portraitMarkup('wick', 'npc')}<div class="ml-lines">${body.filter(Boolean).map((l) => `<p>${esc(l)}</p>`).join('')}<p class="ml-sig"><small>Signed</small> <b>wick</b> <span>${WICK_KEY}</span></p></div></div>${job}</section>`;
}
export function mailMarkup(s, sel = null, now = Date.now()) {
  const letters = s.mail?.list || [], jobs = new Set((s.mail?.jobs || []).map((j) => j.id)), held = openContracts(s), board = [...mailOffers(s)].sort((a, b) => a.expiresAt - b.expiresAt);
  const pickSel = () => {
    if (sel?.[0] === 'l') { const l = letters.find((m) => m.id === Number(sel.slice(1))); if (l) return { letter: l }; }
    if (sel?.[0] === 'j') { const j = findJob(s, Number(sel.slice(1))); if (j) return { job: j }; }
    if (sel?.[0] === 't') { const t = threadById(s, sel); if (t) return { thread: t }; } // a thread (threads.mjs)
    const l = letters.find((m) => !m.read);
    if (l && l.job != null && jobs.has(l.job)) { const j = findJob(s, l.job); if (j) return { job: j }; } // shown as its contract
    if (l) return { letter: l };
    if (held[0]) return { job: held[0] };
    return letters[0] ? { letter: letters[0] } : {};
  };
  const open = pickSel();
  const isOpen = (k) => (open.letter && k === 'l' + open.letter.id) || (open.job && k === 'j' + open.job.id);
  // f: whose job it is, as a mark at the row's left edge. A letter or a LOWLIGHT job keeps the column empty, so rows line up.
  const row = (k, from, subject, tag, cls, extra = '', unreadRow = false, f = null, c = null) => `<li><button type="button" class="mrow has-f${unreadRow ? ' unread' : ''}${isOpen(k) ? ' open' : ''}" data-mail="${k}">${f && FX[f] ? fIcon(f, 'mrow-f') : /^wick\b/.test(from) ? `<span class="mrow-f mrow-wick" aria-hidden="true">${portraitMarkup('wick', 'npc', 'mrow-face')}</span>` : '<span class="mrow-f mrow-none" aria-hidden="true"></span>'}<span class="mfrom">${esc(/^wick\b/.test(from) && tag ? from.replace(/ · LOWLIGHT$/, '') : from)}</span><span class="msubj">${c && !c.done ? jobLv(s, c) + esc(lvBare(s, c, subject)) : esc(subject)}</span>${tag ? `<span class="tag ${cls}">${tag}</span>` : extra}</button></li>`;
  // A letter that came with a contract you took shows once: as that contract (Contracts or Completed).
  const taken = new Set((s.mail?.jobs || []).map((j) => j.id));
  const unreadJob = new Set(letters.filter((m) => m.job != null && taken.has(m.job) && !m.read).map((m) => m.job));
  const unreadLetters = letters.filter((m) => !m.read && !(m.job != null && taken.has(m.job))).length;
  const heldRows = held.filter((c) => !c.chain).map((c) => { const [t, cls] = jobTag(s, c); return row('j' + c.id, c.from, contractTitle(s, c), t, cls, '', unreadJob.has(c.id), jobFaction(c), c); }).join('');
  const boardRows = board.map((c) => row('j' + c.id, c.from, c.subject, c.offBooks ? '<span title="GLASSJAW work through Halcyon\'s board: pays 1.6× the credits, costs Halcyon standing">Off books</span>' : '', c.offBooks ? 'hot' : '', `<small class="mexp">${c.type === 'side' ? '<span title="A side offer: take this one or its rival. It never expires.">pick one</span>' : c.waits ? '<span title="A room contract: it waits until you take it.">waits</span>' : fmtTime(c.expiresAt - now)}</small>`, false, c.faction || 'halcyon', c)).join('');
  const letterRows = letters.filter((m) => m.job == null || !taken.has(m.job)).map((m) => row('l' + m.id, m.from, m.subject, '', '', '', !m.read)).join('');
  const done = doneContracts(s);
  const doneRows = done.map((c) => row('j' + c.id, c.from, contractTitle(s, c), c.chain ? floorTag(c) : c.story !== undefined ? '<span title="A job from LOWLIGHT, your crew: the storyline">LOWLIGHT</span>' : '', 'dim', '', false, jobFaction(c))).join('');
  // Your commission: its rep as four pips and the retainer it pays. A faction's chip shows once you've met it: found
  // its hub, or found one of its servers.
  const cf = commissionOf(s), met = hubsOf(s).length ? FACTION_IDS.filter((f) => f !== cf && (f === 'halcyon' || hubFound(s, f) || (s.locations || []).some((l) => l.faction === f))) : [];
  const head = `<div class="standing" style="--fc:${FX[cf].color}" title="${esc(`${FX[cf].name}\nYour commission\nPays your retainer, set by your rep with it. Switch commissions at any hub you've found.`)}">
      ${fIcon(cf)}<span class="st-name">${esc(FX[cf].name)}</span>${repPips(s, cf)}</div>
    <p class="svc-line ret-chips"><span class="ret-chip" title="${esc(`Retainer\nPay\n${FX[cf].name} pays you ${retainer(s)} credits each time, set by your rep with it.`)}">${glyph('credits')}<b>${retainer(s)}</b></span><span class="ret-chip" title="${esc('Next pay\nRetainer\nWhen the next one comes in.')}">${glyph('clock')}<b id="pay-left">${fmtTime(nextPayIn(s, now))}</b></span></p>
    ${met.length ? `<div class="reps">${met.map((f) => `<button type="button" class="rep-chip" style="--fc:${FX[f].color}" data-go="hub:${f}" title="${esc(repTip(s, f))}">${glyph('f-' + f)}${repPips(s, f, false)}</button>`).join('')}</div>` : ''}`;
  let reader = '<section class="card mread"><p class="quiet">No mail.</p></section>';
  const item = open.letter || open.job;
  if (open.thread) reader = threadReader(s, open.thread);
  else if (item) {
    const j = open.job || (open.letter.job != null ? findJob(s, open.letter.job) : null);
    const body = item.body?.length ? item.body : letters.find((m) => m.job === item.id)?.body || []; // a contract reads as its letter
    if (j?.chain && j === item) reader = arcReader(s, j, jobBox(s, j, now)); // a floor job: the chain's page (arcs-view.mjs)
    else if (/^wick\b/.test(item.from || '')) reader = wickLetter(item, body, letters.find((m) => m === item || m.job === item.id)?.at, j ? jobBox(s, j, now) : ''); // the *Transmission*
    else reader = `<section class="card mread"><h2>${esc(item.from)}</h2><h1>${esc(item.subject)}</h1><div class="mbody">${body.filter(Boolean).map((l) => `<p>${esc(l)}</p>`).join('')}</div>${j ? jobBox(s, j, now) : ''}</section>`;
  }
  return `<div class="page-grid mail-page"><section class="card inbox">${head}
    ${arcRows(s, open.job?.id ?? null, unreadJob)}
    <h2>Contracts · ${heldCount(s)}/${MAIL.take}</h2>${heldRows ? `<ul class="mlist">${heldRows}</ul>` : '<p class="quiet">None taken.</p>'}
    ${threadRows(s, open.thread?.id || null)}
    ${boardOpen(s) ? `<h2>Board · ${board.length}</h2>${boardRows ? `<ul class="mlist mboard">${boardRows}</ul>` : '<p class="quiet">Nothing on offer right now.</p>'}` : ''}
    ${letterRows ? `<h2>Letters${unreadLetters ? ` · ${unreadLetters} unread` : ''}</h2><ul class="mlist">${letterRows}</ul>` : ''}
    ${done.length ? `<h2 class="mdone-head">Completed · ${done.length}</h2><ul class="mlist mdone">${doneRows}</ul>` : ''}</section>${reader}</div>`;
}

// A follow-up's line (events.mjs chains): the chain mark, the event that caused it on hover (the sidebar's Needs you).
const chainMk = (c) => (c.chain ? `<i class="cchain" title="${esc(c.chain)}" role="img" aria-label="${esc(c.chain)}">${glyph('chain')}</i>` : '');

// ---------- people (presence.mjs): friends and who's online ----------
export function peopleMarkup(s, tab = 'friends', now = Date.now()) {
  const all = listed(s, now), crew = (s.crewSim || []).map((x) => x.name);
  const c = consortiumOf(s), inv = s.consortiumInvite;
  const row = (x) => `<li class="person${x.friend ? ' friend' : ''}${x.member ? ' member' : ''}"><span class="p-dot${x.place.fighting ? ' fighting' : ''}"></span><b class="p-handle" data-finger="${esc(x.handle)}" title="finger ${esc(x.handle)}">${esc(x.handle)}</b><small>${esc(ARCHETYPES[x.cls].name)} ${x.level}</small><span class="p-where">${esc(whereText(x.place))}</span>
    <span class="p-acts">${c && !x.member && c.founder !== x.handle ? `<button type="button" class="act" data-run="consortium invite ${esc(x.handle)}" title="Merge their server with the consortium">Invite to consortium</button>` : ''}${crew.includes(x.handle) ? `<span class="tag you">crew</span><button type="button" class="act dim" data-run="crew kick ${esc(x.handle)}">Remove from crew</button>` : ''}${x.friend || x.member ? `${x.friend ? `<button type="button" class="act dim" data-run="friend remove ${esc(x.handle)}">Remove</button>` : ''}` : ''}${x.friend ? '' : `<button type="button" class="act" data-run="friend add ${esc(x.handle)}">Add friend</button>`}</span></li>`;
  const offline = friends(s).filter((h) => !all.some((x) => x.handle === h));
  const memberOffline = (c?.members || []).filter((h) => !all.some((x) => x.handle === h));
  const invCard = inv && !c ? `<li class="con-head invite"><b>${esc(inv.from)} invites you to ${esc(inv.name)}</b><small>Merge your server with ${inv.members.length} others: reach their outposts and servers, keep everything of yours.</small><span class="p-acts"><button type="button" class="act" data-run="consortium accept">Merge</button><button type="button" class="act dim" data-run="consortium decline">Decline</button></span></li>` : '';
  // Your crew: who's in it (up to CREW.max), where they are, and the open slots.
  const crewTab = () => {
    const members = s.crewSim || [];
    const rows = members.map((x) => {
      const p = all.find((y) => y.handle === x.name), onRun = s.run?.crew?.[x.name];
      const where = onRun ? `with you on ${esc(s.run.loc === 'sprawl' ? 'SPRAWL-00' : s.run.loc)} · ${esc(onRun.cwd)}${onRun.link === 'you' ? ' · linked' : ''}` : p ? esc(whereText(p.place)) : 'waiting for your next run';
      return `<li class="person crewmate"><span class="p-dot${p || onRun ? '' : ' off'}"></span><b class="p-handle" data-finger="${esc(x.name)}" title="finger ${esc(x.name)}">${esc(x.name)}</b><small>${esc(ARCHETYPES[x.cls].name)}${p ? ` ${p.level}` : ''}</small><span class="p-where">${where}</span>
        <span class="p-acts"><button type="button" class="act dim" data-run="crew kick ${esc(x.name)}">Remove from crew</button></span></li>`;
    }).join('');
    const open = Math.max(0, 3 - members.length);
    const slots = Array.from({ length: open }, () => '<li class="person crew-slot"><span class="p-dot off"></span><b>Open slot</b><span class="p-where" title="Invite a friend or a consortium member who\'s online">—</span></li>').join('');
    return `<li class="con-head"><b title="They follow you on runs and join your fights there.">Your crew · ${members.length}/3</b>${members.length ? '<span class="p-acts"><button type="button" class="act dim" data-run="crew off">Disband</button></span>' : ''}</li>${rows}${slots}`;
  };
  const list = tab === 'friends'
    ? all.filter((x) => x.friend).map(row).join('') + offline.map((h) => `<li class="person off"><span class="p-dot off"></span><b>${esc(h)}</b><small>offline</small><span class="p-acts"><button type="button" class="act dim" data-run="friend remove ${esc(h)}">Remove</button></span></li>`).join('')
    : tab === 'crew'
    ? crewTab()
    : tab === 'consortium'
    ? (c ? `<li class="con-head"><b>${esc(c.name)}</b><small>${sizeOf(s)} servers merged${alertsOf(s).length ? ` · <b class="hot">${alertsOf(s).length} need${alertsOf(s).length === 1 ? 's' : ''} you</b>` : ''}</small><button type="button" class="btn primary small" data-go="consortium">Open the Consortium page</button></li>` + all.filter((x) => x.member).map(row).join('') + memberOffline.map((h) => `<li class="person off member"><span class="p-dot off"></span><b>${esc(h)}</b><small>away</small></li>`).join('') : invCard || '<li class="quiet">No consortium</li>')
    : invCard + all.map(row).join('');
  return `<div class="comms-head"><span>People${simOn(s) && !peopleOn(s, true) ? ' · simulated' : ''}</span><button type="button" class="act" data-people-close>Close</button></div>
    <div class="comms-filters" role="group" aria-label="Show">${[['friends', `Friends ${all.filter((x) => x.friend).length}/${friends(s).length}`], ['crew', `Crew ${(s.crewSim || []).length}/3`], ['consortium', c ? `Consortium ${all.filter((x) => x.member).length}/${c.members.length}` : inv ? 'Consortium •' : 'Consortium'], ['online', `Online ${all.length}`]].map(([k, l]) => `<button type="button" data-ptab="${k}" aria-pressed="${tab === k}">${esc(l)}</button>`).join('')}</div>
    <ul class="comms-list people-list">${list || `<li class="quiet">${!peopleOn(s) ? 'Nobody online. (online sim)' : tab === 'friends' ? 'No friends' : 'Nobody else is online.'}</li>`}</ul>`;
}

// ---------- the Consortium page (consortium.mjs) ----------
// Left: what needs someone now (a card each: what, how long, what it pays, one button), then the
// members. Right: the consortium and its size ladder, and how your server fares while away.
const ALARM = { raid: 'Invasion', siege: 'Invasion', roam: 'Invasion', crash: 'Crash', lockdown: 'Lockdown' };
function alarmCard(s, a, busy) {
  const pct = Math.max(0, Math.min(100, (a.left / a.total) * 100));
  const pays = a.bounty ? `${a.bounty.credits}c + ${a.bounty.code} ${esc(MATERIALS[codeOf(a.family)].name)}` : a.mine ? 'yours' : '';
  return `<article class="con-alarm k-${a.kind}${a.mine ? ' mine' : ''}">
    <div class="ca-top"><span class="ca-kind">${ALARM[a.kind]}${a.mine ? ' · yours' : ''}</span><span class="ca-time">${fmtTime(a.left)} left</span></div>
    <b class="ca-title">${esc(a.title)}</b>
    <p class="ca-detail">${esc(a.detail)}</p>
    <div class="ca-bar" title="Time left"><span style="width:${pct}%"></span></div>
    <div class="ca-foot"><span class="ca-meta">${levelTag(s, a.level)} ${esc(FAMILIES[a.family].name)}${pays ? ` · <b>${pays}</b>` : ''}</span><button type="button" class="btn primary" data-command="${esc(a.cmd)}" ${busy ? 'disabled title="Finish what you are doing first"' : ''}>${esc(a.label)}</button></div>
  </article>`;
}
// A member's network in a chip (the Consortium page): its name, lead family and native strain; the rest on hover.
const netChip = (s, h) => { const g = sigOf(s, h); if (!g) return ''; const known = [knowsStrain(s, h) && `${STRAINS[g.strain].name} turns up often`, g.uniques.some((id) => named(s, id)) && `Natives: ${g.uniques.filter((id) => named(s, id)).map((id) => UNIQUES[id].name).join(', ')}`].filter(Boolean); return `<button type="button" class="cm-net act dim" data-go="map:member-${esc(h)}" title="${esc(`${g.name}. ${known.length ? known.join('. ') + '.' : 'Play on it to learn what runs there.'}`)}">${glyph('router')}${esc(g.name)}</button>`; };
export function consortiumMarkup(s, now = Date.now()) {
  const c = consortiumOf(s), inv = s.consortiumInvite, busy = active(s) || !!s.run;
  if (!c) {
    const invite = inv ? `<section class="card alert"><h2>Invite · ${fmtTime(inv.left)} left</h2><h1>${esc(inv.name)}</h1>
      <p class="svc-line" title="Merge: Gives you access to their servers. You keep everything of yours.">${glyph('router')} ${esc(inv.from)} · ${inv.members.length + 1} members</p>
      <div class="row">${btn('consortium accept', 'Merge', true)}${btn('consortium decline', 'Decline')}</div></section>` : '';
    return `<div class="page-grid"><div class="con-col">${invite}<section class="card"><h2>Consortium</h2><h1 title="Merge servers with other hackers: reach each other's servers, and a bigger network pays everyone">None</h1>
      <div class="row"><button type="button" class="btn ${inv ? '' : 'primary'}" data-prefill="consortium create ">Found one</button></div></section></div></div>`;
  }
  const alerts = alertsOf(s), on = online(s, now), onSet = new Set(on.map((x) => x.handle));
  const crew = (s.crewSim || []).map((x) => x.name);
  const member = (h) => {
    const p = on.find((x) => x.handle === h) || { ...profileOf(h), place: null };
    const mine = serversOf(s, h), raid = c.raid?.member === h, down = rebooting(s, h);
    const state = raid ? '<span class="tag hot">invasion at the wall</span>' : down ? '<span class="tag warn">rebooting</span>' : onSet.has(h) ? '<span class="tag tag-con">online</span>' : '<span class="tag dim">away</span>';
    // One aligned row: who, class and level, servers, where they are, state, actions.
    const there = p.place?.loc ? `map:con=${p.place.loc}` : `map:member-${h}`;
    return `<li class="con-member${onSet.has(h) ? '' : ' off'}${crew.includes(h) ? ' crew' : ''}"><span class="cm-dot${onSet.has(h) ? ' on' : ''}"></span><span class="cm-name"><b>${esc(h)}</b>${crew.includes(h) ? `<span class="cm-crew" title="In your crew">${glyph('run')}</span>` : ''}${c.founder === h ? '<small title="Founder">★</small>' : ''}</span>
      <span class="cm-cls">${esc(ARCHETYPES[p.cls].name)} <b>${memberLevel(s, h)}</b></span>
      ${netChip(s, h)}
      <span class="cm-n" title="Servers">${glyph('node')}${mine.length}</span>
      <button type="button" class="cm-where act dim" data-go="${esc(there)}" title="Show on the map">${glyph('trace')}${p.place ? esc(whereText(p.place)) : 'home'}</button>
      <span class="cm-state">${state}</span>
      <span class="p-acts">${crew.includes(h) ? `<button type="button" class="act dim" data-run="crew kick ${esc(h)}">Remove from crew</button>` : ''}${c.founder === 'you' ? `<button type="button" class="act dim" data-run="consortium kick ${esc(h)}">Kick</button>` : ''}</span></li>`;
  };
  const size = sizeOf(s), have = conTiers(s).length;
  const ladder = CONSORTIUM.tiers.map((t) => `<li class="${size >= t.at ? 'on' : ''}"><span class="tier-at">${t.at}</span><b>${esc(t.name)}</b><small>${esc(t.rule)}</small></li>`).join('');
  return `<div class="page-grid con-page"><div class="con-col">
    <section class="card"><h2>Needs you${alerts.length ? ` · ${alerts.length}` : ''}</h2>
      ${alerts.length ? `<div class="con-alarms">${alerts.map((a) => alarmCard(s, a, busy)).join('')}</div>` : '<p class="quiet">All quiet on the trunk line.</p>'}</section>
    <section class="card"><h2>Members · ${c.members.filter((h) => onSet.has(h)).length} online of ${c.members.length}</h2>
      ${c.members.length ? `<ul class="con-members">${c.members.map(member).join('')}</ul>` : '<p class="quiet">Just you</p>'}</section>
  </div><div class="con-col">
    <section class="card"><h2>Consortium</h2><h1>${esc(c.name)}</h1>
      <p>${size} servers merged · founded by ${esc(c.founder)} · ${memberServers(s).length} servers on the network</p>
      <ol class="con-ladder">${ladder}</ol></section>
    ${networkCardMarkup(s, 'you')}
    <div class="row con-leave"><button type="button" class="btn small" data-command="consortium leave" data-confirm="Click again to leave">Leave</button></div>
  </div></div>`;
}

// ---------- the Halcyon store ----------
// Halcyon's Shop as a page of its own (the store page): the same window every hub has.
export const storeMarkup = (s) => `<div class="page-grid store-page"><section class="card hub-win">${shopMarkup(s, 'halcyon')}</section></div>`;

// ---------- loadout: the classes, then its tabs ----------
// `view` is the archetype being browsed (class/subclass on Skills and talents); the equipped one is s.loadout.archetype.
export const className = (id) => ARCHETYPES[id]?.name || id;
export const xpNeeded = (level) => xpToNext(level);

// ui: the Skills and talents page's own (skills-view.mjs): the item picked for its detail panel, and the phone's sheet.
export function loadoutMarkup(s, view, tab = 'skills', ui = {}) {
  const equippedArch = s.loadout?.archetype || 'breaker';
  const [vc] = String(view || '').split('/');
  const id = ARCHETYPES[vc] ? vc : equippedArch;
  const a = ARCHETYPES[id];
  const busy = active(s) || !!s.run; // classes change at home, between fights
  const free = subOf(s, id) ? freeTiers(s, id) + (capState(s, id) === 'open' ? 1 : 0) : 0; // with no subclass, its tiers wait for the tree

  // A left column like Achievements' categories: the classes (level, XP, a teal lamp on the one in use), and under the
  // one you're looking at, its sections as sub-folders. Looking at one you aren't playing, Use switches to it, at home
  // (and while trying classes out, your level comes with you).
  const xpBar = (k) => { const h = hackerOf(s, k), f = Math.max(0, Math.min(1, (h.xp || 0) / xpToNext(h.level))); return `<span class="arch-xp"><b style="width:${Math.round(f * 100)}%"></b></span>`; };
  const sections = `<nav class="ltabs" role="tablist" aria-label="Loadout">${[['skills', 'Skills and talents', free, `${free} ${free === 1 ? 'talent pick' : 'talent picks'} free.`], ['protocols', 'Protocols', newOn(s, 'loadout'), `${newOn(s, 'loadout')} new.`], ['daemons', 'Daemons', newOn(s, 'daemons'), `${newOn(s, 'daemons')} new.`], ['program', 'Programs']].map(([k, l, n, nTip]) => (k === 'program' && !routinesOpen(s) ? `<button type="button" role="tab" class="ltab-locked" data-ltab="${k}" aria-selected="${tab === k}" aria-disabled="true" title="${esc(ROUTINES_LOCKED)}">${esc(l)}</button>` : `<button type="button" role="tab"${newOn(s, k === 'protocols' ? 'loadout' : k) ? ' class="ltab-new"' : ''} data-ltab="${k}" aria-selected="${tab === k}">${esc(l)}${n ? (k === 'skills' ? `<span class="ltab-n" title="${esc(nTip)}">${n}</span>` : `<i class="mk-dot" title="${esc(nTip)}"></i>`) : ''}${k === 'skills' && newOn(s, 'skills') ? `<i class="mk-dot" title="${newOn(s, 'skills')} new."></i>` : ''}</button>`)).join('')}</nav>`; // a count as a chip (free talent picks, new items) beside the name // a tab with something new in it: teal, like the top bar's count
  // While classes are free to try (combat.mjs classTrial), an unplayed class shows the level Use would bring it.
  const trialTip = `Free to try: Until a class reaches level ${LOADOUT.trialUntil}, Use on a class you haven't played brings your level and XP. The class you leave goes back to level 1.`;
  const lvTab = (k) => { const c = trialCarry(s, k, equippedArch); return c ? `<span title="${esc(`${trialTip}\n▸ Use brings level ${c.level}.`)}">Lv ${c.level}</span>` : `<span${k === equippedArch && classTrial(s) ? ` title="${esc(trialTip)}"` : ''}>Lv ${hackerLevel(s, k)}</span>`; };
  const carry = trialCarry(s, id, equippedArch), useTip = `Use ${a.name}: Class switch.${carry ? `\n${trialTip}\n▸ You play it at level ${carry.level}.` : ''}`;
  const tabs = Object.entries(ARCHETYPES).map(([k, x]) => `<button type="button" class="arch${k === id ? ' on' : ''}" data-arch="${k}" aria-pressed="${k === id}" title="${esc(x.role.join(' · '))}"><b>${esc(x.name)}${k === equippedArch ? '<i class="arch-inuse" title="In use"></i>' : ''}</b>${lvTab(k)}${xpBar(k)}</button>${k === id ? sections : ''}`).join('')
    + (id === equippedArch ? '' : `<button type="button" class="btn small arch-use" data-command="archetype ${id}" ${busy ? 'disabled title="At home only"' : `title="${esc(useTip)}"`}>Use ${esc(a.name)}</button>`);

  return `<div class="loadout">
    <div class="lo-side"><nav class="arch-tabs" aria-label="Classes">${tabs}</nav></div>
    <div class="lo-main">${tab === 'daemons' ? daemonsMarkup(s) : tab === 'program' ? programMarkup(s) : tab === 'skills' ? skillsTabMarkup(s, view || id) : id === equippedArch ? `
    <div class="loadout-protocols silk">${protocolGearMarkup(s)}</div>` : `
    <div class="loadout-protocols one"><section class="card"><h2>Protocols</h2><p class="svc-line"><span class="tag dim" title="Protocols belong to the class in use">${esc(a.name)} only</span></p></section></div>`}</div>
    </div>`;
}

// ---------- the map ----------
// The *Wire*: an invasion's road from its server to HOME, drawn once as it sets out (dotted red ahead of the invader, a
// faint solid line behind it), and a red notch on HOME's halo where it will hit. The draw, HOME's flash as it lands and
// a chip's bite run once, timed from when they happened (a negative delay), so a redraw never plays them again.
const ago = (ms, run) => -(ms > run ? 99999 : Math.round(ms)); // an animation's delay: once it has run, a fixed one (the markup holds still and the map isn't redrawn)
function wireSvg(s, w) {
  const inv = s.invasion, L = Math.hypot(w.b.x - w.a.x, w.b.y - w.a.y), f1 = (v) => v.toFixed(1);
  const since = inv.state === 'travel' ? inv.total - inv.left : inv.total + (inv.homeFor || 0), at = (ms) => `animation-delay:${ago(ms, 700)}ms`;
  const done = L * w.p;
  return `<g class="wire" aria-hidden="true"><g transform="translate(${f1(w.a.x)} ${f1(w.a.y)}) rotate(${f1(w.ang)})"><g class="wire-draw" style="${at(since)}">`
    + (done > 0.5 ? `<line class="wire-done" x1="0" y1="0" x2="${f1(done)}" y2="0"/>` : '') + (done < L - 0.5 ? `<line class="wire-ahead" x1="${f1(done)}" y1="0" x2="${f1(L)}" y2="0"/>` : '')
    + `</g></g><path class="wire-notch" transform="translate(${f1(w.notch.x)} ${f1(w.notch.y)}) rotate(${f1(w.ang)})" d="M-6 -5 L1 0 L-6 5 Z"/></g>`;
}
function homeBars(s, y = 50) {
  // Under HOME on the map: the server's Integrity as a bar (teal, amber below 60%, red below 30%).
  // An invader's last chip (invasion.mjs inv.bite): a red bite at the bar's end, gone dark 1.6 s on.
  const srv = s.server, f = Math.max(0, Math.min(1, srv.integrity / srv.max)), hue = f <= 0.3 ? 'low' : f <= 0.6 ? 'mid' : '';
  const b = s.invasion?.bite, ago = b ? Date.now() - b.at : Infinity;
  const bite = ago < 1600 ? `<rect class="hb-bite" x="${(-28 + 56 * f).toFixed(1)}" y="-2" width="${Math.max(1.2, (56 * b.n) / srv.max).toFixed(1)}" height="4" style="animation-delay:${-Math.round(ago)}ms"/>` : '';
  return `<g transform="translate(0 ${Math.round(y * 10) / 10})"><g class="mbars"><g class="hb hp ${hue}"><title>Integrity ${srv.integrity}/${srv.max}</title><rect x="-28" y="-2" width="56" height="4" rx="1" class="hb-track"/><rect x="-28" y="-2" width="${(56 * f).toFixed(1)}" height="4" rx="1" class="hb-fill"/>${bite}</g></g></g>`;
}
// The network map is one floor at a time (floors.mjs, docs/servers.md 5): that floor's diagram, at its slots' places.
// Home sits above the stack, over the floor's entry (floor 1's is SPRAWL-00, the rest an up-link ▲), and every
// connection starts there. Servers you've located sit at their slots; a server linked to one you've found shows as ?;
// exits (▼) always show, through the fog. Hubs you've found stand on their floors. Labels go outward from the floor's
// middle.
const rad = (d) => (d * Math.PI) / 180;
const HOME_CLEAR = 120; // map units home keeps from any slot on its floor
const at = (angle, r) => ({ x: Math.round(Math.cos(rad(angle)) * r), y: Math.round(Math.sin(rad(angle)) * r), angle, r });

// The intrusion at your gate: the current one, or one parked while you fought an invader.
export function gateOf(s) {
  const e = s.encounter;
  if (e && e.mode !== 'run' && !e.invader && (e.phase === 'alert' || e.phase === 'active')) return e;
  return s.gate || null;
}
// The floor a map selection sits on (a server, a ?, an exit, a hub), or null (home, the threat rail's).
export function floorOfSel(s, sel) {
  if (!sel || sel === 'server' || sel === 'invader' || sel === 'intrusion') return null;
  if (sel === CONFIG.zone.id) return 1;
  if (floorOfSlot(sel)) return floorOfSlot(sel);
  if (sel.startsWith('hub-')) return FLOOR.hubs[sel.slice(4)] || null;
  const l = (s.locations || []).find((x) => x.id === sel);
  if (l) return l.slot ? l.depth || 1 : null;
  const tl = (s.threads?.servers || []).find((x) => x.id === sel); // a thread's temporary server (threads.mjs)
  if (tl) return tl.depth || 1;
  const h = (s.hidden || []).find((x) => x.id === sel);
  return h?.depth || null;
}
// The floor the map shows: the selection's, else the one asked for, else the one you last went to.
export const mapFloorOf = (s, sel, floor = null) => Math.min(floorsOf(s).reached, floorOfSel(s, sel) || floor || floorsOf(s).at || 1);
// A tall screen (the phone layout) turns a floor on its side: the entry at the top, the way down at the bottom.
let mapPortrait = false;
export const setMapPortrait = (on) => { const was = mapPortrait; mapPortrait = !!on; return was !== mapPortrait; };
export function mapLayout(s, floor = null, portrait = mapPortrait) {
  const F = floorsOf(s), n = Math.max(1, Math.min(F.reached, floor || F.at || 1)), g = graphOf(s, n);
  zoneSpawns(s);
  const nodes = [], links = [], byId = {}, idOf = {};
  const all = Object.values(g.nodes).map((x) => (portrait ? { ...x, x: x.y, y: x.x } : x)), cx = (Math.min(...all.map((x) => x.x)) + Math.max(...all.map((x) => x.x))) / 2, cy = (Math.min(...all.map((x) => x.y)) + Math.max(...all.map((x) => x.y))) / 2;
  const put = (node, slot) => { node.angle ??= Math.atan2(node.y - cy, node.x - cx) * 180 / Math.PI; nodes.push(node); byId[node.id] = node; if (slot) idOf[slot] = node.id; return node; };
  // Home, above the floor (the stack hangs under it), straight over the floor's entry and linked down to it: every
  // connection starts there. (An entry sits at the floor's edge or between its arms, so the line crosses nothing.) It
  // stands at the lowest spot over the entry that no slot on the floor crowds, found or not, so it never moves.
  const entry = all.find((x) => x.id === g.entry);
  let homeY = entry.y - 150;
  for (let k = 0; k < 40 && all.some((x) => x !== entry && Math.hypot(x.x - entry.x, x.y - homeY) < HOME_CLEAR); k++) homeY -= 10;
  const home = put({ id: 'server', kind: 'server', x: entry.x, y: homeY, angle: -90, r: 0 });
  if (n === 1) put({ id: CONFIG.zone.id, kind: 'zone', x: entry.x, y: entry.y }, g.entry);
  else put({ id: g.entry, kind: 'entry', floor: n, x: entry.x, y: entry.y }, g.entry);
  links.push({ from: 'server', to: idOf[g.entry], ghost: true });
  const e = gateOf(s);
  if (e) { put({ id: 'intrusion', kind: 'intrusion', x: home.x + 64, y: home.y + 34, angle: 0, virus: e.virus, fighting: e.phase === 'active' }); links.push({ from: 'server', to: 'intrusion', hot: true }); }
  if (postFound(s)) { put({ id: POST.id, kind: 'post', x: home.x - 64, y: home.y + 34, angle: 180 }); links.push({ from: 'server', to: POST.id, ghost: true }); } // the Listening Post (scanner-view.mjs), beside home once found
  // The floor's slots: located servers, ?s, exits, hubs you've found.
  const hubs = new Set(hubsOf(s).map((h) => h.faction));
  for (const x of all) {
    if (x.kind === 'entry') continue;
    // An exit stays off the map until a server beside it is found (or you've been below): no floor below shows at the start.
    if (x.kind === 'exit') { const open = exitOpen(s, x.id); if (open || x.to <= floorsOf(s).reached) put({ id: x.id, kind: 'exit', to: x.to, open, x: x.x, y: x.y }, x.id); continue; }
    if (x.kind === 'hub') { if (hubs.has(x.hub)) put({ id: 'hub-' + x.hub, kind: 'hub', hub: hubsOf(s).find((h) => h.faction === x.hub), x: x.x, y: x.y }, x.id); continue; }
    const l = locAt(s, x.id);
    if (l) { put({ id: l.id, kind: 'location', loc: l, x: x.x, y: x.y }, x.id); continue; }
    const h = hiddenAt(s, x.id);
    if (h) put({ id: h.id, kind: 'hidden', hidden: h, x: x.x, y: x.y }, x.id);
  }
  // A thread's temporary servers on this floor (threads.mjs): beside the server they grew from, a dashed link to it.
  for (const t of tempNodes(s, n)) { const node = put(portrait ? { ...t, x: t.y, y: t.x } : t); const host = byId[t.host]; if (host) links.push({ from: host.id, to: node.id, ghost: true, temp: true }); }
  // A quest site (sites.mjs): a rig's red dashed aim at the server its run passes; a rack's dashed link to its host.
  for (const t of siteNodes(s, n)) { const node = put(portrait ? { ...t, x: t.y, y: t.x } : t), aim = byId[t.target], host = byId[t.host]; if (aim && t.loc.site.state === 'up') links.push({ from: node.id, to: aim.id, aim: true }); if (host) links.push({ from: host.id, to: node.id, ghost: true, slink: true }); }
  // Links between what's drawn: solid between found places, a ghost line to a ? or an exit you can't take yet.
  for (const [a, b] of g.links) {
    const A = byId[idOf[a]], B = byId[idOf[b]];
    if (!A || !B) continue;
    const ghost = [A, B].some((x) => x.kind === 'hidden' || (x.kind === 'exit' && !x.open) || x.kind === 'hub');
    links.push({ from: A.id, to: B.id, ghost });
  }
  // A thread's file in transit between two servers here: on the way between them (threads.mjs).
  for (const t of transitNodes(s, byId, idOf, portrait ? { links: g.links } : g)) put(t);
  // The invader (the *Wire*): its road from its server to HOME's halo, red; it rides it, its time left on it, and docks on
  // the halo. From its server when it's on this floor, else up through the entry.
  const inv = s.invasion, src = inv && (byId[inv.from] || byId[idOf[g.entry]]);
  let road = null;
  if (src) {
    const dx = home.x - src.x, dy = home.y - src.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
    const under = -uy > Math.cos(Math.PI * 0.3), a = { x: src.x + ux * 22, y: src.y + uy * 22 }, b = { x: home.x - ux * (under ? 92 : 40), y: home.y - uy * (under ? 92 : 40) }; // from below, it docks clear of HOME's name, bar and number
    const p = inv.state === 'travel' ? Math.round((1 - inv.left / inv.total) * 50) / 50 : 1; // 2% steps
    road = { a, b, p, ang: Math.atan2(uy, ux) * 180 / Math.PI, notch: { x: home.x - ux * 27, y: home.y - uy * 27 } };
    nodes.push({ id: 'invader', kind: 'invader', inv, x: Math.round(a.x + (b.x - a.x) * p), y: Math.round(a.y + (b.y - a.y) * p) });
  }
  return { nodes, links, road, floor: n, slots: idOf }; // slots: the floor's slot → the node drawn on it (runners.mjs revealed agrees with it)
}

// The consortium's network: your home server in the middle, a trunk line out to each member's
// home server on a ring, and each member's servers branching off theirs (consortium.mjs).
const RM = 210, RS = 130;
export function consortiumLayout(s) {
  const c = consortiumOf(s);
  const nodes = [{ id: 'server', kind: 'server', ...at(0, 0) }], links = [];
  const n = Math.max(1, c.members.length), step = 360 / n, on = new Set(online(s).map((x) => x.handle));
  c.members.forEach((h, i) => {
    const angle = -90 + i * step;
    nodes.push({ id: 'member-' + h, kind: 'member', handle: h, online: on.has(h), ...at(angle, RM) });
    links.push({ from: 'server', to: 'member-' + h, trunk: true });
    const mine = serversOf(s, h), spread = Math.min(26, step / Math.max(1, mine.length));
    mine.forEach((l, k) => {
      nodes.push({ id: l.id, kind: 'location', loc: l, flip: k % 2 === 1, ...at(angle + (k - (mine.length - 1) / 2) * spread, RM + RS + (k % 2) * 60) }); // staggered, so close neighbours' labels don't collide
      links.push({ from: 'member-' + h, to: l.id });
    });
  });
  const trunk = memberServers(s).find((l) => l.trunk);
  if (trunk) { nodes.push({ id: trunk.id, kind: 'location', loc: trunk, ...at(-90 + step / 2, 105) }); links.push({ from: 'server', to: trunk.id, trunk: true }); }
  // The travelling virus, on its way between two outposts (yours sit at your home node here).
  const r = c.roamer, end = (id) => nodes.find((x) => x.id === id) || nodes[0];
  if (r) {
    const a = end(r.from), b = end(r.to), p = Math.round((1 - r.left / r.total) * 50) / 50;
    nodes.push({ id: 'roamer', kind: 'roamer', roamer: r, x: Math.round(a.x + (b.x - a.x) * p), y: Math.round(a.y + (b.y - a.y) * p), tx: b.x, ty: b.y });
    links.push({ from: 'roamer', to: b.id, ghost: true });
  }
  return { nodes, links };
}

// A tiny fill gauge for a map label (an outpost's stockpile): ▮▮▯▯.
const gauge = (n, of, cells = 4) => { const k = Math.max(0, Math.min(cells, Math.round((n / Math.max(1, of)) * cells))); return '▮'.repeat(k) + '▯'.repeat(cells - k); };

// A server's specials (specials.mjs): one filled amber tag each, its glyph (as text, never an emoji: U+FE0E) and name.
// The tooltip: the name, its kind, the rule, the upside and cost as icon chips (the cost red), the ▸ programs.
export function specialTags(l) {
  const chip = ([ic, v, tip], neg) => `<span class="rw${neg ? ' neg' : ''}" title="${esc(tip)}">${glyph(ic)}<b>${esc(v)}</b></span>`;
  return specialsOf(l).map((id) => { const x = SPECIALS[id]; return ` <span class="tag tag-special" data-special="${id}" title="${esc(`${x.name}: Server special.\n${x.rule}\n▸ ${x.answer}`)}"><template class="tt-more">${x.up.map((c) => chip(c)).join('')}${x.cost.map((c) => chip(c, true)).join('')}</template>${x.glyph}\uFE0E ${esc(x.name)}</span>`; }).join('');
}
// The card's tags: its level, then a small table, Server (kind, specials, quirk) beside Leaning (leanings.mjs).
function serverTags(s, l, tags) {
  const x = LEANINGS[leaningOf(l)];
  if (!x) return `<p class="tagline">${levelTag(s, l.level || 1)} ${tags}</p>`;
  return `<p class="tagline">${levelTag(s, l.level || 1)}</p><div class="srv-tags"><span class="hg-k">Server</span><span class="hg-k">Leaning</span><p class="tagline">${tags}</p><p class="tagline"><span class="tag tag-special tag-lean" data-leaning="${leaningOf(l)}" title="${esc(`${x.name}: Server leaning.\n${x.rule}\n▸ ${x.answer}`)}">${glyph(x.glyph)}${esc(x.name)}</span></p></div>`;
}
function nodeState(s, l) {
  const taken = takenOf(l), total = takeable(l).length;
  if (s.run?.loc === l.id) return 'here';
  if (taken >= total) return 'done';
  if (taken || l.runs) return 'partial';
  return 'new';
}

// How much a server asks of you right now, as classes for the map (filters dim the rest):
// f-threat (something attacking it), f-mine (yours, or your outpost), f-target (a contract, a fresh
// find, somewhere you haven't been), and minor (nothing to do there: finished, detached, a rogue
// you're not in, or yours and quiet): a minor server is a dim dot, its name on hover or zoom.
function mapTags(s, l, st, job) {
  const threat = !!eventsAt(s, l.id).length;
  const mine = !!l.takenOver;
  const fresh = !!(l.fresh && l.detached);
  const target = job || fresh || (st === 'new' && !l.rogue && !mine);
  const minor = st !== 'here' && !threat && !job && !fresh && (s.locations.includes(l) && !isLive(s, l) || l.rogue || st === 'done' || (mine && !programsOn(l).length));
  return `${threat ? ' f-threat' : ''}${mine ? ' f-mine' : ''}${target ? ' f-target' : ''}${minor ? ' minor' : ''}`;
}

// The map is a quiet network scope: hairline links, small nodes, range rings for the wall and
// each layer, labels set outward from home. Selection is a reticle, not a glow.
const CHART = 60; // the chart's cell, in map units
const reticle = (r) => { const k = 5, q = r + 4; return `<path class="mreticle" d="M${-q} ${-q + k}V${-q}H${-q + k}M${q - k} ${-q}H${q}V${-q + k}M${q} ${q - k}V${q}H${q - k}M${-q + k} ${q}H${-q}V${q - k}"/>`; };
// Where a node's name goes: outward from the floor's middle first, so labels keep off the links; the crowding pass in
// mapMarkup moves it to another side (spots) when that one would sit on a name or a node. It starts at the node's edge
// (r, in map units) and its gap and line spacing are in ems: text keeps its size on screen, so a label hugs its node at
// any zoom. Beside a node, the name and the line under it are centred on it.
let spots = {};
function sideOf(n) {
  const ang = n.angle ?? Math.atan2(n.y, n.x) * 180 / Math.PI;
  const c = Math.cos(ang * Math.PI / 180), si = Math.sin(ang * Math.PI / 180);
  return c > 0.4 ? 'r' : c < -0.4 ? 'l' : si > 0 ? 'b' : 't';
}
const LINES = { r: ['0.55em', '-0.3em', '0.65em', '1.1em', '0.35em'], l: ['-0.55em', '-0.3em', '-0.65em', '1.1em', '0.35em'], b: ['0', '1em', '0', '2.6em', '1em'], t: ['0', '-1.55em', '0', '-0.3em', '-0.3em'] };
// The name's and the line under it's attributes (one = a name with no line under it).
function labelAt(n, r, one = false) {
  const side = spots[n.id] || sideOf(n), [dx, dy, sdx, sdy, solo] = LINES[side];
  const at = `x="${side === 'r' ? r + 2 : side === 'l' ? -r - 2 : 0}" y="${side === 'b' ? r + 2 : side === 't' ? -r - 2 : 0}" text-anchor="${side === 'r' ? 'start' : side === 'l' ? 'end' : 'middle'}"`;
  return { name: `${at} dx="${dx}" dy="${one ? solo : dy}"`, sub: `${at} dx="${sdx}" dy="${sdy}"` };
}
// Its box in map units, as the crowding pass weighs it: w wide, two lines (z: screen pixels per map unit).
function labelBox(n, side, r, w, z) {
  const g = 6 / z;
  if (side === 'r') return [n.x + r + 2 + g, n.y - 14 / z, n.x + r + 2 + g + w, n.y + 14 / z];
  if (side === 'l') return [n.x - r - 2 - g - w, n.y - 14 / z, n.x - r - 2 - g, n.y + 14 / z];
  if (side === 'b') return [n.x - w / 2, n.y + r + 2, n.x + w / 2, n.y + r + 2 + 30 / z];
  return [n.x - w / 2, n.y - r - 2 - 29 / z, n.x + w / 2, n.y - r - 2 + 2 / z];
}
const label = (n, r, name, sub, cls = '') => { const p = labelAt(n, r, !sub); return `<text ${p.name} class="mlabel ${cls}">${esc(name)}</text>${sub ? `<text ${p.sub} class="msub">${esc(sub)}</text>` : ''}`; };
const clockOf = (ms) => { const sec = Math.ceil(ms / 1000); return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; }; // a countdown, m:ss
// A server's label: its name, the level beside it coloured by how hard it is for you (WoW colours), its specials'
// glyphs (each with its tooltip); under it whatever else (outpost, siege…). The name can hide.
const lvLabel = (s, n, r, name, level, depth, rest = '', cls = '', specials = []) => {
  const gap = level - hackerLevel(s);
  // A server you own needs no level (its colour says it's yours).
  const lv = level != null ? `<tspan class="mlv ${conClass(gap)}">lv ${level}</tspan>` : '';
  const sp = specials.map((id, i) => { const x = SPECIALS[id]; return `<tspan class="mspecial" dx="${i ? '0.25em' : lv ? '0.5em' : 0}" title="${esc(`${x.name}: Server special.\n${x.rule}\n▸ ${x.answer}`)}">${x.glyph}\uFE0E</tspan>`; }).join('');
  const p = labelAt(n, r, !rest);
  return `<text ${p.name} class="mlabel ${cls}">${esc(name)}${lv ? `<tspan dx="0.5em">${lv}</tspan>` : ''}${sp}</text>${rest ? `<text ${p.sub} class="msub">${esc(rest)}</text>` : ''}`;
};
// A server on the map: its kind's glyph (floorplan.mjs KINDS), so a Mailhub reads as one before its name, with the
// kind's rule as its tooltip; a bar under it filling as you clear it; a ring round one you haven't been into, with a
// pulse going out from it.
// SV_R: the ring's radius, and where the server's label starts.
const SV_R = 16;
const KIND_GLYPH = { Mailhub: 'letter', Relay: 'relay', Mirror: 'mirror', Archive: 'storage', Lab: 'flask', Router: 'router', Honeypot: 'honeypot', Cold: 'cold' };
function serverIcon(l, st) {
  const kind = KIND_OF[l.template] || 'Relay', taken = takenOf(l), total = takeable(l).length, share = total ? Math.min(1, taken / total) : 0;
  return `<circle r="11" class="sv-plate"/>${st === 'new' ? `<circle r="${SV_R}" class="sv-ring"/><circle r="${SV_R}" class="ring"/>` : ''}<g class="sv-kind" title="${esc(layoutRule(l))}" transform="translate(-9 -10) scale(1.125)"><rect width="16" height="16" class="sv-hit"/>${GLYPHS[KIND_GLYPH[kind]]}</g><rect class="sv-track" x="-8" y="11" width="16" height="2"/>${share ? `<rect class="sv-lit" x="-8" y="11" width="${(16 * share).toFixed(1)}" height="2"/>` : ''}${warmCarrySvg(l)}`;
}
// The kept Warm cache under a server's node (view.mjs warmCarryChip's ladder, drawn in the map's SVG): its rungs and ×n.
function warmCarrySvg(l) {
  const n = Math.min(WARM_MAX, l?.floorplan?.warmCarry || 0);
  if (!n) return '';
  const rungs = Array.from({ length: WARM_MAX }, (_, i) => { const h = 3 + Math.round((i * 5) / (WARM_MAX - 1)); return `<rect x="${-14 + i * 2.4}" y="${24 - h}" width="1.6" height="${h}"${i < n ? ' class="on"' : ''}/>`; }).join('');
  return `<g class="sv-warm"><title>${esc(`Warm cache\nVisit bonus\nDeadman's Switch kept ${n} ${n === 1 ? 'stack' : 'stacks'} from your last visit. Your next visit here starts with them: +${n * 10}% XP and +${n * 5} Scavenge.\n▸ A disconnect on that visit loses them.`)}</title>${rungs}<text x="11" y="24">×${n}</text></g>`;
}
// A thin progress arc around a node (share 0–1).
const arc = (r, share, cls) => { const c = 2 * Math.PI * r; return `<circle r="${r}" class="marc-bg ${cls}"/><circle r="${r}" class="marc ${cls}" stroke-dasharray="${(c * Math.min(1, share)).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90)"/>`; };

// The threat rail, down the left of the map: everything coming for you or under way, soonest first,
// each with its timer as a bar. Click one to select it on the map.
export function threatsOf(s, now = Date.now()) {
  const out = [], add = (x) => out.push(x);
  const inv = s.invasion;
  if (inv) add(inv.state === 'travel'
    ? { cls: 'warn', icon: 'kill', name: inv.name, where: `${inv.kind && inv.kind !== 'raider' ? labelOf(inv).toLowerCase() : 'invasion'} · HOME`, tag: `lv ${inv.level}`, left: inv.left, total: inv.total, sel: 'invader', verb: 'arrives' }
    : (() => { const b = bountyOf(s, inv); return { cls: 'hot', icon: 'kill', name: inv.name, where: 'at HOME', tag: `lv ${inv.level}`, left: leavesIn(inv), total: LEAVE_MS, sel: 'invader', verb: 'leaves', // its leave clock, its bounty in the tooltip
      tip: `${inv.name}: Invader at HOME.\nIt chips your Integrity while it sits there, and its bounty grows until you stop it. Left alone, it leaves unpaid.\n▸ It leaves in ${fmtTime(leavesIn(inv))}.`,
      more: b ? `<span class="rw" title="${esc(`Bounty: ${MATERIALS[b.code]?.name || b.code}`)}">${glyph(b.code)}<b>${b.now}</b></span>` : '' }; })());
  else if (threatTop(s) && s.net?.next > 0) add({ cls: 'dim', icon: 'clock', name: 'Next invasion', where: 'HOME', left: s.net.next, total: CONFIG.invasion.everyMs[1], sel: 'server' });
  for (const ev of eventsOf(s)) { const c = EVENT_CARDS[ev.card], l = s.locations.find((x) => x.id === ev.loc); add({ cls: 'drop', icon: EVENT_ICON[ev.card] || 'signal', left: ev.left, total: c.ms, sel: l ? l.id : 'server', verb: c.fight ? 'leaves' : 'ends', ...railOf(s, ev, l) }); }
  for (const row of siteRows(s)) add(row); // a Settlement run's clock (sites.mjs)
  const sc = s.net?.scouted, scFrom = sc && s.locations.find((l) => l.id === sc.from);
  if (sc) { const row = out.find((x) => x.name === 'Next invasion'); if (row) Object.assign(row, { name: scFrom ? `Next: ${INV_KINDS[sc.kind].name}` : 'Next invasion', tag: `−${sc.levels} lv`, where: scFrom ? `from ${scFrom.name}` : row.where }); }
  const rank = { hot: 0, warn: 1, drop: 2, dim: 3 };
  return out.sort((a, b) => rank[a.cls] - rank[b.cls] || (a.left ?? 0) - (b.left ?? 0));
}
// An event's row on the rail (events.mjs), in the cards' terms: a short name, a tag, where. The icon is its card's.
function railOf(s, ev, l) {
  const where = l?.name || 'the net', lv = `lv ${ev.level}`;
  if (ev.card === 'feud') return { name: ev.sides.map((f) => `${FX[f].short} ${Math.round(feudShare(ev, f) * 100)}%`).join(' · '), where, verb: 'ends' };
  if (ev.card === 'hunt') return { name: ev.name, tag: lv, where: `${where} · ×${HUNT.mult[ev.hop]}`, left: hopLeft(ev), total: HUNT.hopMs };
  if (ev.card === 'shock') return { name: `${ev.mult > 1 ? '▲' : '▼'} ${WARES[ev.ware].name.replace(/ code$/, '')} ×${ev.mult}`, where: `${FX[ev.hub].short} market`, sel: 'hub-' + ev.hub };
  if (ev.card === 'outbreak') return { name: `${FAMILIES[ev.family]?.name || ''} ×2`, where: 'code drops' };
  if (ev.card === 'darknet') return { name: UNIQUES[ev.unique]?.name || '?', where: `${ev.credits}c · ${ev.net}`, verb: 'closes' };
  if (ev.card === 'spotter') return { name: ev.name, tag: lv, where: 'your wall' };
  if (ev.card === 'call') return { name: `${FX[ev.owner].short} · Defend`, tag: lv, where };
  return { name: ev.name, tag: lv, where };
}
// An earned piece's count as cells (earned.mjs): one a count, past eight one for two; set green for a set piece, amber
// for a unique. The Ledger's hint and a pinned row draw it.
export const earnCells = (p) => { const [lit, all] = cellsOf(p.n, p.of); return `<span class="ecells ${p.set ? 'set' : 'uniq'}" aria-hidden="true">${'<i class="on"></i>'.repeat(lit)}${'<i></i>'.repeat(Math.max(0, all - lit))}</span>`; };
// An earned piece's tooltip, WoW's grammar: its name, its kind, then the answer (the count left), muted.
export function earnTip(s, id) {
  const u = UNIQUES[id], p = earnedOf(s, id), set = setOf(id), slot = SLOTS[BASES[u.base]?.slot]?.name || '';
  const kind = set ? `${slot} from the ${set.name} set` : `Unique ${slot.toLowerCase()}`;
  return `${u.name}: ${kind}, level ${u.level}.${p.got ? '' : `\n▸ ${p.open ? '' : `From level ${p.from}: `}${p.todo}.`}`;
}
// The map's Goals (goals.mjs, three rows: your pins, then the goals nearest done): a tracker row each, in the Ledger's
// wording. An earned piece: set green's edge for a set piece, amber's for a unique, its set's name (or Feat) over its
// name, its cells and its goal with n/N. An achievement: its name, its rule with n/N. A click opens its Ledger entry or
// its achievement; on hover, its pin pins or unpins it and an auto row's × dismisses it. A click on the header folds the
// section to its count (s.goals.shut).
// A goal's tracker row (the map's Goals, the finish card's Next): a click opens its Ledger entry or its achievement.
function goalButton(s, g) {
  if (g.kind === 'piece') {
    const u = UNIQUES[g.id], p = earnedOf(s, g.id), over = setOf(g.id)?.name || (u.sources?.[0]?.floor ? 'Floor feat' : 'Feat');
    return `<button type="button" class="ct-row pin-row${p.set ? ' set' : ''}" data-go="${esc(logGo(homeOfUnique(g.id)))}" title="${esc(earnTip(s, g.id))}">${glyph(SLOT_GLYPH[BASES[u.base]?.slot] || 'item')}<span class="ct-txt"><small class="ct-for">${esc(over)}</small><b>${esc(u.name)}</b></span><span class="ct-prog">${earnCells(p)}<small class="pin-goal">${esc(p.text)} ${p.n}/${p.of}</small></span></button>`;
  }
  return `<button type="button" class="ct-row pin-row" data-go="achieve:${esc(g.id)}" title="${esc(`${g.name}\nAchievement\n${g.what}${g.reward ? `\n${g.reward}` : ''}`)}">${glyph('medal')}<span class="ct-txt"><small class="ct-for">Achievement</small><b>${esc(g.name)}</b></span><span class="ct-prog"><small class="pin-goal">${esc(g.what)} <b>${g.n}/${g.of}</b></small></span></button>`;
}
// The finish card (finish.mjs) over the map: what finished, what it paid as icons, and the goal nearest done next.
export function finishMarkup(s) {
  const f = finishOf(s);
  if (!f) return '';
  const next = goalsOf(s)[0];
  const pays = f.pays.length ? `<p class="fin-pays">${f.pays.map(([g, n, tip]) => `<span class="fin-pay" title="${esc(tip || STATS[g]?.name || ({ credits: 'Credits', xp: 'XP' })[g] || g)}">${glyph(g)}+${n.toLocaleString('en-US')}</span>`).join('')}</p>` : '';
  return `<section class="pz-card fin-card" id="fin-card" role="dialog" aria-label="${esc(`${FINISH[f.kind]}: ${f.name}`)}">
    <header class="pz-head"><p class="pz-kick">${esc(FINISH[f.kind])}</p><h1>${esc(f.name)}</h1></header>${pays}
    ${next ? `<div class="fin-next"><p class="pz-kick">Next</p>${goalButton(s, next)}</div>` : ''}
    <div class="jr-acts"><button type="button" class="btn primary" data-fin-done>Continue <kbd>Enter</kbd></button></div></section>`;
}
function goalsTracker(s) {
  const gs = goalsOf(s);
  if (!gs.length) return '';
  const shut = !!s.goals?.shut;
  const row = (g) => {
    const pin = `<span class="goal-acts"><button type="button" class="goal-pin${g.pinned ? ' on' : ''}" data-goal-pin="${esc(g.key)}" title="${esc(g.pinned ? 'Unpin' : 'Pin')}" aria-label="${esc(`${g.pinned ? 'Unpin' : 'Pin'} ${g.name}`)}" aria-pressed="${g.pinned}">${glyph('pin')}</button>${g.pinned ? '' : `<button type="button" class="goal-x" data-goal-x="${esc(g.key)}" title="Dismiss" aria-label="${esc(`Dismiss ${g.name}`)}">×</button>`}</span>`;
    return `<div class="goal-row">${pin}${goalButton(s, g)}</div>`;
  };
  return `<section class="ctrack pins goals${shut ? ' shut' : ''}" aria-label="Goals"><h3 class="ct-head goals-head" data-goals-fold role="button" tabindex="0" aria-expanded="${!shut}"><span class="goals-caret" aria-hidden="true">${shut ? '▸' : '▾'}</span>${glyph('target')}Goals<small>${gs.length}</small></h3>${shut ? '' : gs.map(row).join('')}</section>`;
}
const SLOT_GLYPH = { exploit: 'exploit', proxy: 'relay', shell: 'module', script: 'cipher', implant: 'injector' };
// The map's left column: the threat rail, then the Path and the contract tracker under it (the selected server's contract
// lit), then the Goals (goals.mjs), then the ping log (pings.mjs). The Runners are on the map itself (a phone still lists them
// in the sheet: mapRail).
// Each bucket folds on its head (s.mapFold: bucket → true when folded; app.js data-map-fold): Timers, the Path,
// Contracts (Goals keeps its own fold).
const mapFolded = (s, k) => !!s.mapFold?.[k];
const foldAttrs = (s, k) => ` data-map-fold="${k}" role="button" tabindex="0" aria-expanded="${!mapFolded(s, k)}"`;
const foldCaret = (s, k) => `<span class="goals-caret" aria-hidden="true">${mapFolded(s, k) ? '▸' : '▾'}</span>`;
function timersBucket(s) {
  const rail = threatRail(s);
  if (!rail) return '';
  const n = threatsOf(s).length + (hotStrain(s) ? 1 : 0);
  return `<section class="ctrack bucket timers${mapFolded(s, 'timers') ? ' shut' : ''}" aria-label="Timers"><h3 class="ct-head fold-head"${foldAttrs(s, 'timers')}>${foldCaret(s, 'timers')}${glyph('clock')}Timers<small>${n}</small></h3>${mapFolded(s, 'timers') ? '' : rail}</section>`;
}
function mapLeft(s, sel) {
  const col = timersBucket(s) + pathTracker(s, sel, true) + contractTracker(s, sel, null, pathJobId(s), true) + goalsTracker(s) + pingsMarkup(s);
  return col ? `<div class="map-lcol">${col}</div>` : '';
}
// A server's map (floorplan-view.mjs): the contract tracker in its top-left corner.
export const serverTracker = (s, here) => contractTracker(s, null, here);
// A phone's map (docs/phone-plan.md P3): the rail and the tracker fold into a row of chips under the floors, a red
// count with the soonest timer, an amber count of contracts under way, a green ✓ for the ones to turn in. A tap opens
// its list in the sheet (app.js data-phone; mapRail). A chip at zero is left out.
export function mapChips(s, pick = null) {
  const th = threatsOf(s), jobs = trackedJobs(s), ready = jobs.filter((j) => j.ready).length, open = jobs.length - ready, rr = runnerRail(s, pick);
  const soon = th.filter((x) => x.left != null).sort((a, b) => a.left - b.left)[0];
  const chips = [
    hotChip(s),
    th.length ? `<button type="button" class="ph-chip hot" data-phone="threats" aria-label="${th.length} threat${th.length > 1 ? 's' : ''} and timers">${glyph('kill')}<b>${th.length}</b>${soon ? `<small data-chip-t>${fmtTime(soon.left)}</small>` : ''}</button>` : '',
    open || (rr && !ready) ? `<button type="button" class="ph-chip job" data-phone="jobs" aria-label="${open} contract${open === 1 ? '' : 's'} under way">${glyph('contract')}${open ? `<b>${open}</b><small>contract${open === 1 ? '' : 's'}</small>` : '<small>Runners</small>'}</button>` : '',
    ready ? `<button type="button" class="ph-chip ok" data-phone="jobs" aria-label="${ready} contract${ready === 1 ? '' : 's'} ready to turn in"><b>✓ ${ready}</b><small>ready</small></button>` : '',
    goalsOf(s).length ? `<button type="button" class="ph-chip pin" data-phone="pins" aria-label="${goalsOf(s).length} goal${goalsOf(s).length > 1 ? 's' : ''}">${glyph('target')}<b>${goalsOf(s).length}</b><small>goal${goalsOf(s).length > 1 ? 's' : ''}</small></button>` : '',
  ].join('');
  return chips ? `<div class="ph-chips" role="group" aria-label="Threats and contracts">${chips}</div>` : '';
}
// A chip's list, for the sheet: the threat rail, or the contract tracker with the Runners under it.
export const mapRail = (s, which, sel = null, runner = null) => (which === 'threats' ? threatRail(s) : which === 'pins' ? goalsTracker(s) : pathTracker(s, sel) + contractTracker(s, sel, null, pathJobId(s)) + runnerRail(s, runner));
// The hot strain (combat.mjs HOT, the picked *On the rail*): a timer row of its own, in amber (a reward), over the map's
// threats and over a server's Contracts; a phone gets it as a chip. Redrawn with the rail; nothing ticks of its own.
// Its tip, short: what it pays, on what, and for how long (the row shows the rest).
const hotTip = (st, left) => `${st.name} · hot\nIts kills: +50% XP and lead\n▸ ${fmtTime(left)} left.`;
export function hotRail(s, now = Date.now()) {
  const id = hotStrain(s, now), st = id && STRAINS[id];
  if (!st) return '';
  const left = s.hot.until - now, tip = hotTip(st, left);
  return `<aside class="threat-rail hs-rail" aria-label="Hot strain"><button type="button" class="tr-row hs" title="${esc(tip)}">${glyph('burn')}<span class="tr-txt"><b>${esc(st.name)} <small>hot</small></b><small>${glyph('xp')} +50%</small></span><span class="tr-t">${fmtTime(left)}</span><span class="tr-bar"><i style="width:${Math.max(0, Math.min(100, (left / HOT.everyMs) * 100)).toFixed(0)}%"></i></span></button></aside>`;
}
const hotChip = (s, now = Date.now()) => { const id = hotStrain(s, now), st = id && STRAINS[id]; return st ? `<button type="button" class="ph-chip hs" title="${esc(hotTip(st, s.hot.until - now))}">${glyph('burn')}<b>${esc(st.name)}</b><small>${fmtTime(s.hot.until - now)}</small></button>` : ''; };
function threatRail(s) {
  const list = threatsOf(s), hs = hotRail(s);
  if (!list.length) return hs;
  return hs + `<aside class="threat-rail" aria-label="Threats and timers">${list.map((x) => { const pct = x.pct != null ? x.pct : x.total ? Math.max(0, Math.min(1, 1 - (x.left || 0) / x.total)) : 1; return `<button type="button" class="tr-row ${x.cls}" data-select="${esc(x.sel)}"${x.tip ? ` title="${esc(x.tip)}"` : ''}>${x.more ? `<template class="tt-more">${x.more}</template>` : ''}${glyph(x.icon)}<span class="tr-txt"><b>${esc(x.name)}${x.tag ? ` <small>${esc(x.tag)}</small>` : ''}</b><small>${esc(x.where)}</small></span><span class="tr-t">${x.left != null ? fmtTime(x.left) : x.pct != null ? `${Math.round(x.pct * 100)}%` : ''}</span><span class="tr-bar"><i style="width:${(pct * 100).toFixed(0)}%"></i></span></button>`; }).join('')}</aside>`;
}

// The contract tracker (WoW's objective tracker): the contracts you hold and haven't delivered, each with whose it is
// over its name, and how far along: its few words ("3/5 viruses killed"), a long count as a bar and n/N.
// Click one to centre the map on its server and select it (app.js data-locate), or for Mail when it has no server; a
// done one turns in at a click (mail deliver).
export function trackedJobs(s) {
  return openContracts(s).map((c) => {
    const pr = contractProgress(s, c), ok = contractReady(s, c), place = placeOf(s, c);
    // The tooltip: its name, kind and progress in a sentence ("15 of 18 rooms cleared."), its pay as icon chips, the answer.
    const said = pr.of && /^Rooms /.test(pr.text) ? `${pr.n} of ${pr.of} rooms cleared` : pr.text.replace(/^(\d+)\/(\d+)/, '$1 of $2');
    const sentence = (x) => (x ? x[0].toUpperCase() + x.slice(1) + (/[.!?]$/.test(x) ? '' : '.') : '');
    const tip = `${contractTitle(s, c)}: Contract for ${c.from}. ${ok ? 'Done.' : sentence(said)}\n▸ ${ok ? 'Turn it in.' : place ? 'Show it on the map.' : 'Open it in Mail.'}`;
    return { id: c.id, icon: jobIcon(c), name: contractTitle(s, c), from: c.from, faction: jobFaction(c), ready: ok, text: pr.text, part: Math.max(0, Math.min(1, pr.part || 0)), n: pr.n, of: pr.of, locate: place && !ok ? place.slice(4) : null, go: place || ok ? null : `mail:j${c.id}`, command: ok ? `mail deliver ${c.id}` : null, tip, pay: rewardChips(s, c) };
  });
}
// A tracker row's inside (the map's tracker, and a server's strip tip), lean: its name, a count on the same line (n/N,
// past 10 a bar too), or else its few words under it on one line. Whose it is goes in the tooltip.
const ctCount = (j) => (j.of ? null : /^(\d+\/\d+)\b/.exec(j.text || '')?.[1]);
const ctProg = (j) => j.ready ? `<span class="ct-turn">Turn in</span>`
  : j.of && j.of > 10 ? `<span class="ct-bar"><i style="width:${(j.part * 100).toFixed(0)}%"></i></span><small class="ct-n">${j.n}/${j.of}</small>`
  : j.of || ctCount(j) ? `<small class="ct-n">${j.of ? `${j.n}/${j.of}` : ctCount(j)}</small>`
  : `<small class="ct-n ct-say">${esc(j.text)}</small>`;
// One line on the map: a row with no count leaves its few words to the tooltip. A tooltip's rows keep them under the name.
const ctInner = (j, words = false) => { const p = ctProg(j), say = p.includes('ct-say'); return `${glyph(j.icon)}<span class="ct-txt"><b>${esc(j.name)}</b></span>${say && !words ? '' : `<span class="ct-prog${say ? '' : ' ct-side'}">${p}</span>`}`; };
// The rows for a tooltip (floorplan-view.mjs: the strip's Contracts), one per contract, as the tracker draws them.
export const contractTipRows = (list) => list.map((j) => `<span class="ct-row tt-ct${j.ready ? ' ready' : ''}">${ctInner(j, true)}</span>`).join('');
// On a server (floorplan-view.mjs, `here` its contracts' ids): the same rows, its own lit; only a done one clicks (to turn in).
function contractTracker(s, sel = null, here = null, skip = null, folds = false) {
  const list = trackedJobs(s).filter((j) => j.id !== skip); // skip: the Path's job, drawn over it on the map
  if (!list.length) return '';
  const rows = list.map((j) => {
    const on = here ? here.includes(j.id) : j.locate && j.locate === sel, act = j.command ? `data-command="${esc(j.command)}"` : here ? '' : j.locate ? `data-locate="${esc(j.locate)}"` : `data-go="${esc(j.go)}"`;
    const tip = here && !j.ready ? j.tip.replace(/\n▸.*$/, '') : j.tip, tag = act ? 'button type="button"' : 'div';
    return `<${tag} class="ct-row${j.ready ? ' ready' : ''}${on ? ' on' : ''}${act ? '' : ' still'}" ${act} title="${esc(tip)}">${j.pay ? `<template class="tt-more">${j.pay}</template>` : ''}${ctInner(j)}</${tag.split(' ')[0]}>`;
  }).join('');
  // The kicker counts the board's slots in use, as Mail's Contracts does (story and floor jobs take none: its tip).
  const h = heldCount(s), slots = `${h} of ${MAIL.take} contract slots in use${list.length > h ? `; story and floor jobs don’t take a slot` : ''}.`;
  const shut = folds && mapFolded(s, 'contracts');
  return `<section class="ctrack${shut ? ' shut' : ''}" aria-label="Contracts"><h3 class="ct-head${folds ? ' fold-head' : ''}" title="${esc(slots)}"${folds ? foldAttrs(s, 'contracts') : ''}>${folds ? foldCaret(s, 'contracts') : ''}${glyph('contract')}Contracts<small>${h}/${MAIL.take}</small></h3>${shut ? '' : rows}</section>`;
}

// The Path (arcs.mjs pathOf): the one thing the story wants next, over Contracts. Its head is the floor's flag (Mail's
// floor-job mark; hollow for a floor not reached) and the chain's name; under it the steps done (✓, as objectives) and
// the one you're on (▸), which clicks like its tracker row (locate, turn in, or Mail). Steps ahead stay hidden.
const pathJobId = (s) => pathOf(s)?.job?.id ?? null;
function pathTracker(s, sel = null, folds = false) {
  const p = pathOf(s);
  if (!p) return '';
  const j = p.job ? trackedJobs(s).find((x) => x.id === p.job.id) : null;
  const flag = `<span class="path-flag${p.down ? ' ahead' : ''}" title="${esc(`Floor ${p.floor}, ${floorName(p.floor)}.`)}">${p.floor}</span>`;
  const line = (inner) => `<span class="path-mark">▸</span><span class="path-t">${inner[0]}</span>${inner[1] ? `<span class="path-n">${inner[1]}</span>` : ''}`;
  let now;
  if (j) {
    const act = j.command ? `data-command="${esc(j.command)}"` : j.locate ? `data-locate="${esc(j.locate)}"` : `data-go="${esc(j.go)}"`;
    const n = j.ready ? 'Turn in' : j.of ? `${j.n}/${j.of}` : ctCount(j);
    now = `<button type="button" class="path-now${j.ready ? ' ready' : ''}${j.locate && j.locate === sel ? ' path-sel' : ''}" ${act} title="${esc(j.tip)}">${j.pay ? `<template class="tt-more">${j.pay}</template>` : ''}${line([esc(j.name), n])}</button>`;
  } else if (p.lv) {
    now = `<div class="path-now wait" title="${esc(`Reach level ${p.lv}: ${p.title}. Its next letter comes at level ${p.lv}.`)}">${line([`Reach level ${p.lv}`, `Lv ${p.lv}`])}</div>`;
  } else {
    const tip = p.exit ? `Find the way down: ${p.title}. Its exit ▼ hangs off a server you've found.\n▸ Show it on the map.` : `Find the way down: ${p.title}. Its exit ▼ hangs off a server on this floor.\n▸ Trace servers to find it.`;
    now = `<${p.exit ? `button type="button" data-locate="${esc(p.exit)}"` : 'div'} class="path-now${p.exit && p.exit === sel ? ' path-sel' : ''}" title="${esc(tip)}">${line(['Find the way down'])}</${p.exit ? 'button' : 'div'}>`;
  }
  const done = p.done.map((t) => `<li class="done"><span class="path-mark">✓</span><span class="path-t">${esc(t)}</span></li>`).join('');
  const shut = folds && mapFolded(s, 'path');
  return `<section class="ctrack path${shut ? ' shut' : ''}" aria-label="Path"><h3 class="ct-head${folds ? ' fold-head' : ''}"${folds ? foldAttrs(s, 'path') : ''}>${folds ? foldCaret(s, 'path') : ''}${flag}<span class="path-name">${esc(p.title)}</span></h3>${shut ? '' : `<ol class="path-steps">${done}<li>${now}</li></ol>`}</section>`;
}

// Traffic on the net: files moving between servers, as dots along the links. Your market orders
// and payloads run home ↔ hub; the hubs trade among themselves along the backbone that joins them.
// The markup only says where each dot runs and when (a route and its clock); mapmotion.mjs moves them, so
// the map doesn't redraw to animate. A hub-to-hub dot carries both hubs' colours, one shown a lap.
// Hostile or offline hubs carry no backbone traffic.
// A file is a page with a folded corner; a payload is a spiked virus. The arrow ahead of it turns
// with the route (mapmotion.mjs), so you can read which way it's going.
const PKT_ICON = {
  you: '<path class="pk-icon" d="M-4 -5.5 H2 L4.5 -3 V5.5 H-4.5 V-5.5 Z M2 -5.5 V-3 H4.5"/>',
  pay: '<path class="pk-icon" d="M0 -6.5 L1.6 -2.6 L5.6 -3.2 L3 0 L5.6 3.2 L1.6 2.6 L0 6.5 L-1.6 2.6 L-5.6 3.2 L-3 0 L-5.6 -3.2 L-1.6 -2.6 Z"/>',
};
const hash = (str) => [...str].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
export function trafficMarkup(s, nodes) {
  const hubs = nodes.filter((n) => n.kind === 'hub'), home = nodes.find((n) => n.id === 'server');
  const byF = Object.fromEntries(hubs.map((n) => [n.hub.faction, n]));
  const routes = [], dots = [];
  // The backbone: a curve between each found hub on this floor and the next along.
  const live = hubs.slice().sort((a, b) => a.x - b.x); // the hubs on this floor, left to right
  if (live.length >= 2) {
    live.forEach((a, i) => {
      const b = live[(i + 1) % live.length];
      if (i === live.length - 1) return; // a chain, not a circle
      const id = `bb-${a.hub.faction}-${b.hub.faction}`, bow = Math.max(40, Math.hypot(b.x - a.x, b.y - a.y) * 0.25); // a curve between two hubs on the floor
      routes.push(`<path class="mbone" data-rid="${id}" d="M${a.x} ${a.y} Q${Math.round((a.x + b.x) / 2)} ${Math.round(Math.min(a.y, b.y) - bow)} ${b.x} ${b.y}"/>`);
      const h = hash(id), period = 26000 + (h % 5) * 5000;
      const fa = FX[a.hub.faction].color, fb = FX[b.hub.faction].color;
      // What actually moves: each ware goes from the hub where it's cheap to the one that pays more
      // for it, the biggest gaps first. Each lap carries the next of them (app.js picks by lap).
      const ships = WARE_IDS.map((w) => { const pa = priceOf(s, a.hub.faction, w), pb = priceOf(s, b.hub.faction, w); return { w, back: pa > pb ? 1 : 0, gap: Math.max(pa, pb) / Math.max(0.01, Math.min(pa, pb)), lo: Math.round(Math.min(pa, pb)), hi: Math.round(Math.max(pa, pb)) }; }).sort((x, y) => y.gap - x.gap).slice(0, 3);
      dots.push(`<g class="mpkt amb" data-route="${id}" data-period="${period}" data-phase="${(h % 997) / 997}" data-ca="${fa}" data-cb="${fb}" data-fa="${a.hub.faction}" data-fb="${b.hub.faction}" data-ships="${esc(JSON.stringify(ships))}"><circle r="12" class="pk-hit"/>${['a', 'b'].map((k) => `<g class="pk-${k}" style="color:${k === 'a' ? fa : fb}"><g class="pk-file">${PKT_ICON.you}</g><path class="pk-dir" d="M13 0 L8 -4 L9.5 0 L8 4 Z"/></g>`).join('')}</g>`);
    });
  }
  // Yours: market orders in flight, home ↔ the hub. Outgoing runs out, incoming runs home.
  const mine = (f, id, t0, t1, out, cls, tip) => {
    const n = byF[f]; if (!n || !home) return;
    if (!routes.some((r) => r.includes(`data-rid="hr-${f}"`))) routes.push(`<path class="mroute" data-rid="hr-${f}" d="M${home.x} ${home.y} L${n.x} ${n.y}"/>`);
    dots.push(`<g class="mpkt ${cls}" data-route="hr-${f}" data-t0="${t0}" data-t1="${t1}"${out ? '' : ' data-rev="1"'} data-tip="${esc(JSON.stringify(tip))}"><circle r="14" class="pk-hit"/><g transform="scale(1.5)">${PKT_ICON[cls]}</g><path class="pk-dir" d="M20 0 L12 -6 L14.5 0 L12 6 Z"/></g>`);
  };
  for (const x of transfersOf(s)) {
    const sell = x.side === 'sell';
    mine(x.f, x.id, x.sentAt, x.landsAt, sell, 'you', { mine: 1, icon: x.side === 'good' ? 'crate' : x.w, what: x.side === 'good' ? x.name : WARES[x.w].name, n: x.side === 'good' ? 1 : x.n, from: sell ? 'You' : FX[x.f].short, to: sell ? FX[x.f].short : 'You', credits: sell ? x.credits : -x.credits, lands: x.landsAt });
  }
  return routes.length ? `<g class="mtraffic">${routes.join('')}${dots.join('')}</g>` : '';
}

// The hover card for a file moving on the map: what it is, how many, where from and to, and for
// hub-to-hub traffic the price gap it's chasing. t: { icon, what, n, from, to, credits?, lands?, lo?, hi? }.
export function packetTipMarkup(t, now = Date.now()) {
  const ware = WARES[t.icon] ? t.icon : null, file = t.pay ? `${(t.what || '').toLowerCase().replace(/\W+/g, '_')}.bin` : `${ware || 'goods'}${t.n > 1 ? '_x' + t.n : ''}.dat`;
  return `<div class="pkt-card${t.pay ? ' pkt-pay' : ''}"><div class="pkt-top">${glyph(t.icon || 'item', 'badge')}<span><b>${esc(t.what)}${t.n > 1 ? ` <small>×${t.n}</small>` : ''}</b><code>${esc(file)}</code></span></div>
    <div class="pkt-route"><span>${esc(t.from)}</span><i>→</i><span>${esc(t.to)}</span></div>
    ${t.lo != null ? `<div class="pkt-row" title="Price a unit: where it's cheap → where it pays">${glyph('credits')}<b>${t.lo}</b><i>→</i><b class="up">${t.hi}</b><small>▲${Math.round((t.hi / Math.max(1, t.lo) - 1) * 100)}%</small></div>` : ''}
    ${t.credits ? `<div class="pkt-row">${glyph('credits')}<b class="${t.credits > 0 ? 'up' : ''}">${t.credits > 0 ? '+' : '−'}${Math.abs(t.credits)}</b></div>` : ''}
    ${t.lands ? `<div class="pkt-row">${glyph('clock')}<b>${fmtTime(Math.max(0, t.lands - now))}</b></div>` : ''}</div>`;
}

// Screen pixels per map unit (app.js sets it from the drawn map): label sizes in map units follow it.
let mapScale = 1;
export const setMapScale = (z) => { const was = mapScale; mapScale = z; return Math.abs(was - z) / was > 0.08; };
// Map filters: any mix of mine · targets · threats (none = everything). Old callers pass one string.
const MAP_FILTERS = [['mine', 'Mine', 'f-mine'], ['targets', 'Targets', 'f-target'], ['threats', 'Threats', 'f-threat']];
const filterList = (f) => (Array.isArray(f) ? f : !f || f === 'all' ? [] : [f]).filter((k) => MAP_FILTERS.some(([x]) => x === k));
export function mapMarkup(s, sel = 'server', view = 'mine', { side = true, pop = false, filter = 'all', list = false, sort = 'status', pickOpen = false, build = null, floor = null, runner = null, runnerMode = 'runner', runnerPreset = 'rotation', runnersAt = null, railShut = false, phone = false } = {}) {
  const none = !sel; // nothing selected (you clicked away): no reticle, and the side card shows your server
  sel ||= 'server';
  filter = filterList(filter);
  // A member's server (or home) shows on the consortium's map, whichever view was asked for.
  const con = !!consortiumOf(s) && (view === 'consortium' || sel === 'roamer' || sel.startsWith('member-') || memberServers(s).some((l) => l.id === sel));
  const fl = con ? null : mapFloorOf(s, sel, floor);
  const { nodes, links, road } = con ? consortiumLayout(s) : mapLayout(s, fl);
  const find = (id) => nodes.find((n) => n.id === id);
  if (!find(sel)) sel = 'server';
  // A steady scale: the scope is at least this big, so a young network isn't blown up huge.
  const xs = nodes.map((n) => n.x), ys = nodes.map((n) => n.y);
  const mx = con ? 190 : 140, my = con ? 56 : 60; // the consortium's outer ring carries long labels; a floor keeps home clear of the threat rail at its top left
  const minX = Math.min(...xs, -250) - mx, maxX = Math.max(...xs, 250) + mx, minY = Math.min(...ys, -240) - my - (con ? 0 : 60), maxY = Math.max(...ys, con ? 240 : 0) + my + 4;
  const rings = con ? [{ r: RM, t: 'trunk', cls: 'trunk' }] : [];
  // A ring's name sits on the ring, near the top right, but clear of every server on the map.
  // A server takes its marker plus the name to its right; the gap is measured between the two boxes.
  const room = (x, y) => Math.min(...nodes.map((n) => Math.hypot(Math.max(x - n.x - 130, 0, n.x - 14 - x - 64), Math.max(y - 12 - n.y - 22, 0, n.y - 14 - y - 2))));
  const ringAt = (r) => {
    let best = null;
    for (let i = 0; i < 90; i++) {
      const d = 44 + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 4; // fan out from 44°
      const x = Math.round(r * Math.cos(d * Math.PI / 180)) + 4, y = -Math.round(r * Math.sin(d * Math.PI / 180)) - 4, k = room(x, y);
      if (k >= 6) return [x, y];
      if (!best || k > best[2]) best = [x, y, k];
    }
    return best;
  };
  const scope = con ? `<g class="mscope">${rings.map((g) => { const [x, y] = ringAt(g.r); return `<circle r="${g.r}" class="mring-range ${g.cls || ''}"/><text text-anchor="start" x="${x}" y="${y}" class="mring-label">${g.t}</text>`; }).join('')}
    <line x1="${minX}" y1="0" x2="${maxX}" y2="0" class="maxis"/><line x1="0" y1="${minY}" x2="0" y2="${maxY}" class="maxis"/></g>` : '';
  const lines = links.map((k) => {
    const a2 = find(k.from), b2 = find(k.to);
    const flow = k.hot || k.trunk ? flowSvg([a2, b2], `mlink ${k.hot ? 'hot' : 'trunk'}`, k.hot ? 8 : 10, { id: 'm' }) : ''; // its dashes, flowing (flowfx.mjs)
    return `<line x1="${a2.x}" y1="${a2.y}" x2="${b2.x}" y2="${b2.y}" class="mlink ${k.hot ? 'hot' : ''} ${k.ghost ? 'ghost' : ''} ${k.trunk ? 'trunk' : ''} ${k.temp ? 'tlink' : ''}${k.aim ? ' saim' : ''}${k.slink ? ' slink' : ''}${flow ? ' flowed' : ''}"/>${flow}`;
  }).join('');
  // Labels that would overlap: the more important one keeps its label, the other's comes back on
  // hover, selection or zoom. Importance: selected, under threat, a contract or fresh find, an
  // outpost or where you are, then the rest (quiet servers have no label to begin with).
  // The Path's flag (arcs.mjs pathOf): its floor's number on the server its step points at, over the nodes; clicks pass
  // through to the server. A step on another floor, or a floor down, flags that floor in the lift instead (floorLift).
  const path = con ? null : pathOf(s), pathAt = path && find(path.job ? trackedJobs(s).find((j) => j.id === path.job.id)?.locate : path.exit);
  const crowded = new Set(), avoid = []; // avoid: every node's mark and every name shown, which runners keep off (runners-view.mjs)
  {
    const z = mapScale || 1, CH = (11 * 0.62 + 1) / z, H = 30 / z, boxes = []; // text keeps its on-screen size: its width in map units grows as the map shrinks
    const rank = (n) => { if (n.id === sel) return 0; const tags = mapTags(s, n.loc, nodeState(s, n.loc), openContracts(s).some((c) => c.loc === n.loc.id)); return tags.includes('minor') ? 9 : tags.includes('f-threat') ? 1 : tags.includes('f-target') && !tags.includes(' f-mine') ? 3 : n.loc.outpost?.h || s.run?.loc === n.loc.id ? 2 : 4; };
    // Every labelled node takes part, not only servers: a lead, an unknown server or a swarm's label can sit on a server's name too.
    const OTHER = { invader: 1, roamer: 1, intrusion: 1, fleet: 1, zone: 2, member: 2, exit: 2, entry: 3, hub: 3, post: 3, hidden: 5 };
    const SUB = { zone: 24, hub: 15, post: 16, fleet: 12, invader: 14, roamer: 14, member: 12 }; // the line under the name, where it's the longer one
    const nameOf = (n) => n.loc?.name || n.inv?.name || n.roamer?.name || n.virus?.name || (n.hub ? FX[n.hub.faction]?.short : '') || (n.fleet ? `Swarm ×${n.fleet.ships}` : '') || n.handle || (n.kind === 'exit' || n.kind === 'entry' ? 'Floor 8' : n.kind === 'zone' ? CONFIG.zone.name : n.kind === 'post' ? POST.name : '');
    const cands = nodes.filter((n) => (n.kind === 'location' && n.loc) || OTHER[n.kind]).map((n) => ({ n, r: n.kind === 'location' ? rank(n) : n.id === sel ? 0 : OTHER[n.kind] })).filter((c) => c.r < 9).sort((a, b) => a.r - b.r);
    { const h = find('server'); boxes.push([h.x - 5 * CH, h.y + 26 / z, h.x + 5 * CH, h.y + 26 / z + H]); } // HOME's label, under the server
    if (pathAt) boxes.push([pathAt.x + 7, pathAt.y - 26, pathAt.x + 24, pathAt.y - 6]); // the Path's flag: no name under it
    // Every node's mark is in the way too: a name never sits on another server, an exit or a ?.
    const marks = nodes.filter((n) => n.kind !== 'transit').map((n) => { const r = n.kind === 'location' ? SV_R : 13; return { id: n.id, b: [n.x - r, n.y - r, n.x + r, n.y + r] }; });
    const meets = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]; const pad = 4 / z; // two names keep a little apart
    spots = {};
    for (const { n } of cands) {
      const w = Math.max(nameOf(n).length + (n.kind === 'location' ? 7 : 0), 10, (SUB[n.kind] || 0) * 0.86) * CH, first = sideOf(n);
      // Its outward side first, then the others: right, left, under, over.
      const fit = [first, ...['r', 'l', 'b', 't'].filter((x) => x !== first)].map((side) => ({ side, box: labelBox(n, side, n.kind === 'location' && !n.loc.rogue ? SV_R : 12, w, z) })).find(({ box }) => !(n.id !== sel && (box[0] < minX || box[2] > maxX)) // a name the scope's edge would cut in half (a narrow screen) waits too
        && !boxes.some((b) => meets(box, [b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad])) && !marks.some((m) => m.id !== n.id && meets(box, m.b)));
      if (fit) { spots[n.id] = fit.side; boxes.push(fit.box); } else { delete spots[n.id]; crowded.add(n.id); }
    }
    avoid.push(...boxes, ...marks.map((m) => m.b));
  }
  // A bounty hunt's quarry (events.mjs): a dashed line and an arrow from where it sits to where it hops next.
  const trails = eventsOf(s).filter((ev) => ev.card === 'hunt' && ev.next).map((ev) => {
    const a = find(ev.loc), b = find(ev.next);
    if (!a || !b) return '';
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / d, uy = (b.y - a.y) / d, tx = b.x - ux * 16, ty = b.y - uy * 16, r = (v) => v.toFixed(1);
    return `<g class="mhunt"><title>${esc(`${ev.name} hops to ${b.loc?.name || 'its next server'} in ${fmtLeft(hopLeft(ev))}`)}</title>${flowSvg([{ x: a.x + ux * 14, y: a.y + uy * 14 }, { x: tx, y: ty }], 'mhunt-line', 8, { id: 'm' })}<path d="M${r(tx)} ${r(ty)} L${r(tx - ux * 7 - uy * 4)} ${r(ty - uy * 7 + ux * 4)} L${r(tx - ux * 7 + uy * 4)} ${r(ty - uy * 7 - ux * 4)} Z"/></g>`;
  }).join('');
  const thMarks = serverMarks(s); // the servers a thread marks (threads.mjs)
  const flagged = pathAt ? `<g class="mpath" transform="translate(${pathAt.x} ${pathAt.y})" aria-hidden="true"><path d="M8 -7V-25"/><rect x="8" y="-25" width="15" height="12" rx="1"/><text x="15.5" y="-16" text-anchor="middle">${path.floor}</text></g>` : '';
  const draw = nodes.map((n) => {
    const on = !none && n.id === sel ? ' selected' : '';
    const pick = on ? reticle(n.kind === 'server' ? 13 : n.kind === 'location' && !n.loc.rogue ? SV_R : 9) : '';
    if (n.kind === 'server') {
      const srv = s.server;
      const homeEv = eventsOf(s).find((ev) => EVENT_CARDS[ev.card].home) || null; // a spotter at your wall (events.mjs): the antenna
      return `<g class="mnode server${on}${homeEv ? ' drop' : ''}" data-select="server" tabindex="0" role="button" transform="translate(${n.x} ${n.y})" aria-label="Your server"><circle r="26" class="mhit"/><circle r="24" class="halo"/><g class="srv-glyph" transform="translate(-14 -14) scale(1.75)">${GLYPHS.integrity}</g>${s.invasion && s.invasion.state !== 'travel' && (s.invasion.homeFor || 0) < 1000 ? `<circle r="24" class="homeflash" style="animation-delay:${-Math.round(s.invasion.homeFor || 0)}ms"/>` : ''}${homeEv ? antenna(homeEv, 22, 24) : ''}${pick}<text y="38" class="mlabel home" text-anchor="middle">HOME</text>${homeBars(s, 38 + 12 / (mapScale || 1))}<text y="38" dy="2.75em" class="msub" text-anchor="middle">${srv.integrity}/${srv.max}</text></g>`;
    }
    if (n.kind === 'zone') {
      const live = liveSpawns(s), here = s.run?.loc === CONFIG.zone.id;
      return `<g class="mnode zone${here ? ' here' : ''}${on}${crowded.has(n.id) ? ' crowded' : ''}" data-select="${CONFIG.zone.id}" tabindex="0" role="button" transform="translate(${n.x} ${n.y})" aria-label="${CONFIG.zone.name}, rogue server"><circle r="18" class="mhit"/><path class="mhex" d="M0 -9 L8 -4.5 L8 4.5 L0 9 L-8 4.5 L-8 -4.5 Z"/>${live ? `<circle r="2.5" class="zdot"/>` : ''}${pick}${label(n, 10, CONFIG.zone.name, here ? 'you are here' : 'rogue server')}</g>`;
    }
    if (n.kind === 'roamer') {
      const r = n.roamer, ang = Math.atan2(n.ty - n.y, n.tx - n.x) * 180 / Math.PI;
      return `<g class="mnode invader travel f-threat${on}${crowded.has(n.id) ? ' crowded' : ''}" data-select="roamer" tabindex="0" role="button" transform="translate(${n.x} ${n.y})" aria-label="Invasion on the trunk line: ${esc(r.name)}"><circle r="18" class="mhit"/><circle r="13" class="vring"/><path class="vbody" d="M0 -9.5 L2.3 -3.8 L8.1 -4.6 L4.3 0 L8.1 4.6 L2.3 3.8 L0 9.5 L-2.3 3.8 L-8.1 4.6 L-4.3 0 L-8.1 -4.6 L-2.3 -3.8 Z"/><circle r="2.6" class="vcore"/>${pick}${label({ ...n, angle: undefined }, 7, r.name, `lv ${r.level} · hop ${r.hop} · ${fmtLeft(r.left)}`, 'hot')}</g>`;
    }
    if (n.kind === 'member') {
      const raid = consortiumOf(s).raid?.member === n.handle, down = rebooting(s, n.handle);
      const sieges = raid ? 1 : 0;
      return `<g class="mnode member${n.online ? ' online' : ''}${sieges ? ' besieged' : ''}${raid ? ' raided' : ''}${down ? ' down' : ''}${on}${crowded.has(n.id) ? ' crowded' : ''}" data-select="${esc(n.id)}" tabindex="0" role="button" transform="translate(${n.x} ${n.y})" aria-label="${esc(n.handle)}'s home server"><circle r="18" class="mhit"/><rect x="-7" y="-7" width="14" height="14" rx="2"/>${n.online ? '<circle r="2.5" class="zdot"/>' : ''}${pick}${label(n, 10, n.handle, `${nameOf(s, n.handle) || `lv ${memberLevel(s, n.handle)}`} · ${knowsStrain(s, n.handle) ? STRAINS[sigOf(s, n.handle).strain].name : `${serversOf(s, n.handle).length} servers`}${raid ? ' · invasion at the wall' : down ? ' · crashed' : sieges ? ' · invasion' : ''}`)}</g>`;
    }
    if (n.kind === 'intrusion') {
      return `<g class="mnode intrusion f-threat${on}${crowded.has(n.id) ? ' crowded' : ''}" data-select="intrusion" tabindex="0" role="button" transform="translate(${n.x} ${n.y})" aria-label="Intrusion ${esc(n.virus.name)}"><circle r="18" class="mhit"/><circle r="8" class="pulse"/><path d="M0 -6 L6 0 L0 6 L-6 0 Z"/>${pick}${label(n, 8, n.virus.name, n.fighting ? 'fighting' : `lv ${n.virus.level} · at the gate`, 'hot')}</g>`;
    }
    if (n.kind === 'invader') {
      const inv = n.inv, kind = inv.kind && inv.kind !== 'raider' ? labelOf(inv).toLowerCase() : 'invasion', travel = inv.state === 'travel';
      const docked = travel ? '' : `<circle r="13" class="burst" style="animation-delay:${ago(inv.homeFor || 0, 2200)}ms"/>`; // it rings twice as it lands, then holds still
      const eta = travel ? `<text class="eta" y="-16" text-anchor="middle">${fmtLeft(inv.left)}</text>` : '';
      return `<g class="mnode invader ${inv.state} f-threat${on}${crowded.has(n.id) ? ' crowded' : ''}" data-select="invader" tabindex="0" role="button" transform="translate(${n.x} ${n.y})" aria-label="Invasion: ${esc(inv.name)}"><circle r="18" class="mhit"/>${docked}<path class="vbody" d="M0 -9.5 L2.3 -3.8 L8.1 -4.6 L4.3 0 L8.1 4.6 L2.3 3.8 L0 9.5 L-2.3 3.8 L-8.1 4.6 L-4.3 0 L-8.1 -4.6 L-2.3 -3.8 Z"/><circle r="2.6" class="vcore"/>${eta}${pick}${label({ ...n, angle: undefined }, 7, inv.name, travel ? kind : `${kind} · at HOME`, travel ? '' : 'hot')}</g>`;
    }
    if (n.kind === 'post') return postNodeSvg(s, n, on + (crowded.has(n.id) ? ' crowded' : ''), pick + label(n, 14, POST.name, postNodeSub(s)));
    if (n.kind === 'hub') {
      const f = n.hub.faction, F = FX[f], t = repTier(s, f);
      return `<g class="mnode hub${on}${crowded.has(n.id) ? ' crowded' : ''}" style="--fc:${F.color}" data-select="${esc(n.id)}" tabindex="0" role="button" transform="translate(${n.x} ${n.y})" aria-label="${esc(F.name)} hub"><circle r="18" class="mhit"/><path d="M0 -13 L13 0 L0 13 L-13 0 Z" class="hub-frame"/><g class="hub-mark" transform="translate(-8 -8)">${GLYPHS['f-' + f]}</g>${shockSvg(s, f)}${pick}${label(n, 14, F.short, `hub · ${t.name}`, '')}</g>`;
    }
    if (n.kind === 'exit' || n.kind === 'entry') {
      // ▼ the way down (lit through the fog), ▲ the way back up. Its band in WoW colours: what waits there for you.
      const to = n.kind === 'exit' ? n.to : n.floor - 1, [lo, hi] = bandOf(to), L = hackerLevel(s), been = to <= floorsOf(s).reached;
      const band = `<tspan class="mlv ${conClass(lo - L)}">lv ${lo}</tspan><tspan class="mlv ${conClass(hi - L)}">–${hi}</tspan>`;
      const p = labelAt(n, 12), shape = n.kind === 'exit' ? 'M-9 -6 L9 -6 L0 9 Z' : 'M0 -9 L9 6 L-9 6 Z';
      return `<g class="mnode ${n.kind}${n.open || been ? ' open' : ''}${been ? ' been' : ''}${on}${crowded.has(n.id) ? ' crowded' : ''}" data-select="${esc(n.id)}" tabindex="0" role="button" transform="translate(${n.x} ${n.y})" aria-label="${n.kind === 'exit' ? 'Exit to' : 'Up to'} floor ${to}"><circle r="18" class="mhit"/><circle r="14" class="exit-glow"/><path d="${shape}" class="exit-mark"/>${pick}<text ${p.name} class="mlabel">Floor ${to}</text><text ${p.sub} class="msub">${band}</text></g>`;
    }
    if (n.kind === 'site') return siteNodeSvg(s, n, on + (crowded.has(n.id) ? ' crowded' : '') + (s.run?.loc === n.id ? ' here' : ''), (nn, r, name, sub, cls) => (pick || '') + label(nn, r, name, sub, cls));
    if (n.kind === 'temp') return tempNodeSvg(s, n, on + (crowded.has(n.id) ? ' crowded' : '') + (s.run?.loc === n.id ? ' here' : ''), (nn, r, name, sub, cls) => (pick || '') + label(nn, r, name, sub, cls));
    if (n.kind === 'transit') return transitSvg(n, s.settings?.motion !== false);
    if (n.kind === 'hidden') {
      const h = n.hidden, flag = hiddenFlagged(s, h);
      return `<g class="mnode hidden f-target${flag ? ' job' : ''}${on}${crowded.has(n.id) ? ' crowded' : ''}" data-select="${h.id}" tabindex="0" role="button" transform="translate(${n.x} ${n.y})" aria-label="Unknown server"><circle r="18" class="mhit"/>${arc(8, h.lead / 100, 'lead')}<text class="qmark" text-anchor="middle" y="4">?</text>${h.pinged && h.family ? `<text class="mfam" text-anchor="middle" y="24">${esc(h.family)}</text>` : ''}${pick}${label(n, 9, flag ? 'Flagged' : h.lead ? `${h.lead}%` : '', flag && h.lead ? `${h.lead}%` : '', 'dim')}</g>`;
    }
    const l = n.loc, st = nodeState(s, l);
    const job = openContracts(s).some((c) => c.loc === l.id);
    const progs = programsOn(l).length;
    const off = offlineLeft(l.floorplan); // Mapped and every room down: rebooting, no connection (floorplan.mjs)
    const rest = off ? `offline · ${clockOf(off)}` : st === 'here' ? 'here' : job ? 'contract' : progs ? `${progs} ${progs === 1 ? 'program' : 'programs'}` : l.takenOver ? '' : st === 'done' ? 'clean' : '';
    const op = progs ? ' outpost' : '';
    if (l.rogue) {
      const live = Object.values(l.spawns || {}).filter((x) => x.alive).length;
      return `<g class="mnode rogue${mapTags(s, l, st, job)}${crowded.has(n.id) ? ' crowded' : ''}${st === 'here' ? ' here' : ''}${s.locations.includes(l) && !isLive(s, l) ? ' detached' : ''}${on}" data-select="${esc(l.id)}" tabindex="0" role="button" transform="translate(${n.x} ${n.y})" aria-label="${esc(l.name)}, rogue server"><circle r="18" class="mhit"/><path d="M0 -10 L9 -5 L9 5 L0 10 L-9 5 L-9 -5 Z"/><path d="M-4 -3 L4 3 M4 -3 L-4 3" class="rx"/>${pick}${lvLabel(s, n, 12, l.name, l.level || 1, l.depth || 1, l.occupied ? `rebooting · ${live}` : `${l.lair && BOSSES[l.lair] ? BOSSES[l.lair].name : ROGUE.kinds[l.rogue.kind].name.toLowerCase()}${st === 'here' ? ' · here' : live ? ` · ${live} hostile` : ''}`)}</g>`;
    }
    return `<g ${l.faction ? `style="--fc:${FX[l.faction].color}" ` : ''}class="mnode loc ${st}${off ? ' offline' : ''}${mapTags(s, l, st, job)}${crowded.has(n.id) ? ' crowded' : ''}${l.faction ? ' fowned' : ''}${l.takenOver ? ' owned' : ''}${s.locations.includes(l) && !isLive(s, l) ? ' detached' : ''}${op}${job ? ' job' : ''}${eventsAt(s, l.id).length ? ' drop' : ''}${on}" data-select="${esc(l.id)}" tabindex="0" role="button" transform="translate(${n.x} ${n.y})" aria-label="${esc(`${l.name}, ${layoutName(l)}`)}"><circle r="18" class="mhit"/>${serverIcon(l, st)}${rotMark(l)}${l.faction ? `<g class="fmark" transform="translate(9 -17) scale(0.62)">${GLYPHS['f-' + l.faction]}</g>` : ''}${dropMark(s, l)}${blipSvg(s, l)}${serverMarkSvg(s, l.id, thMarks)}${pick}${lvLabel(s, n, SV_R, l.name, l.takenOver ? null : l.level || 1, l.depth || 1, rest, '', specialsOf(l))}</g>`;
  }).join('');
  const hoverNames = s.settings?.mapNames !== 'on'; // names on hover unless you turn them on (Aa)
  // The ground is a chart (the *Chart*): a faint crosshair every CHART units, hairlines between, drawn in the map so it
  // pans and zooms with it; it runs well past the scope, for a wide screen's sides. A small map (a phone's) takes cells
  // twice the size, so they stay about 40px on screen.
  const W = maxX - minX, Hh = maxY - minY, C = CHART * ((mapScale || 1) < 0.5 ? 2 : 1), c2 = C / 2;
  const chart = `<defs><pattern id="mchart" width="${C}" height="${C}" patternUnits="userSpaceOnUse"><path class="mchart-line" d="M0 ${c2}H${C}M${c2} 0V${C}"/><path class="mchart-tick" d="M${c2 - 4} ${c2}H${c2 + 4}M${c2} ${c2 - 4}V${c2 + 4}"/></pattern></defs><rect class="mchart" x="${minX - 2 * W}" y="${minY - 2 * Hh}" width="${5 * W}" height="${5 * Hh}" fill="url(#mchart)"/>`;
  const svg = `<svg class="map-svg${hoverNames ? ' names-hover' : ''}${filter.length ? ' mf' + filter.map((k) => ' mf-' + k).join('') : ''}" viewBox="${minX} ${minY} ${maxX - minX} ${maxY - minY}" data-vb="${minX} ${minY} ${maxX - minX} ${maxY - minY}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${con ? 'Map of your consortium' : `Floor ${fl}, ${esc(floorName(fl))}`}">${chart}${scope}${lines}${road ? wireSvg(s, road) : ''}${con ? '' : trafficMarkup(s, nodes)}${con ? '' : trails}${draw}${flagged}${con ? '' : runnersMap(s, fl, runner, mapPortrait, runnersAt, avoid) + runnerMark(s, runner, fl, mapPortrait, avoid, mapScale || 1)}</svg>`;
  // Top corner: which map, and the map's own controls (names on hover, zoom back out).
  const tabs = `<div class="map-tools"><div class="map-left">${consortiumOf(s) ? `<div class="map-tabs comms-filters" role="group" aria-label="Show"><button type="button" data-mapview="mine" aria-pressed="${!con}">Your network</button><button type="button" data-mapview="consortium" aria-pressed="${con}">${esc(consortiumOf(s).name)}</button></div>` : ''}<div class="map-ctl comms-filters map-mode" role="group" aria-label="View"><button type="button" data-maplist="0" aria-pressed="${!list}">Map</button><button type="button" data-maplist="1" aria-pressed="${list}">List</button></div><details class="map-pick${filter.length ? ' on' : ''}"${pickOpen ? ' open' : ''}><summary data-mapfilter-toggle aria-label="Show">${filter.length ? filter.map((k) => MAP_FILTERS.find(([x]) => x === k)[1]).join(' + ') : 'All'}</summary><div class="map-pick-menu">${MAP_FILTERS.map(([k, l]) => `<label><input type="checkbox" data-mapfilter-check="${k}"${filter.includes(k) ? ' checked' : ''}><span>${l}</span></label>`).join('')}${filter.length ? '<button type="button" data-mapfilter-clear>Show all</button>' : ''}</div></details></div><div class="map-right"><div class="map-ctl comms-filters"><button type="button" data-run="map names ${hoverNames ? 'on' : 'hover'}" aria-pressed="${!hoverNames}" title="${hoverNames ? 'Names show on hover. Click to always show them.' : 'Show names only on hover'}">Aa</button><button type="button" data-locate="__sel" title="Zoom to the selected one">${glyph('trace')}</button><button type="button" data-map-zoom="reset" title="Zoom back out (double-click the map too). Scroll to zoom, drag to pan.">⤢</button></div></div></div>`;
  // pop: the selected node's card, popped up beside the node (app.js places it once the map is drawn).
  const card = pop ? `<div class="map-pop" id="map-pop" data-keep="${esc(sel || '')}" style="visibility:hidden"><button type="button" class="btn small map-pop-x" data-map-pop-close title="Close">×</button>${mapSide(s, sel, find(sel))}</div>` : '';
  // List mode (MOO2's planets list): every server as a row, sortable, the filters apply; the
  // selected one's card sits beside the list.
  // A phone (docs/phone-plan.md P3): the floors as a segmented row, the rail and the tracker as chips under it; the
  // selected one's card is the sheet's (app.js lifts #map-pop into it), in List mode too.
  if (list && !con) return `<div class="map-page map-list-page"><section class="panel map-canvas map-list">${tabs}${serverList(s, sel, filter, sort)}${phone ? card : ''}</section>${phone ? '' : `<aside class="map-side">${mapSide(s, sel, find(sel))}</aside>`}</div>`;
  return `<div class="map-page${side ? '' : ' no-side'}"><section class="panel map-canvas">${tabs}${con ? '' : phone ? floorLift(s, fl, path, !!pathAt) + mapChips(s, runner) : mapLeft(s, none ? null : sel, runner, railShut)}${con || phone ? '' : floorLift(s, fl, path, !!pathAt)}${svg}${card}${runner && !con ? runnerCard(s, runner, { mode: runnerMode, preset: runnerPreset }) : ''}${runnersAt && !runner && !con ? runnersList(s, fl, runnersAt) : ''}</section>${side ? `<aside class="map-side">${mapSide(s, sel, find(sel))}</aside>` : ''}</div>`;
}
// The floor panel, a lift's buttons down the side of the map: the floors you've reached lit (the one on the map marked),
// the next one dim with its band, the rest dark. A teal pip on the floor you're connected to.
function floorLift(s, n, path = null, onMap = false) {
  const F = floorsOf(s), L = hackerLevel(s), here = s.run ? (s.run.loc === CONFIG.zone.id ? 1 : s.locations.find((l) => l.id === s.run.loc)?.depth || null) : null;
  const rows = FLOORS.map((f, i) => {
    const k = i + 1, [lo, hi] = f.band, later = k > lastFloor(), open = k <= F.reached && !later, next = k === F.reached + 1 && !later; // later: past the demo's last floor (demo.mjs), dark, the first marked Full game
    const band = open || next ? `<small><b class="${conClass(lo - L)}">${lo}</b>–<b class="${conClass(hi - L)}">${hi}</b></small>` : '';
    const A = open ? AUTHORS[holderOf(s, k)] : null; // its holder (floors.mjs): a stripe in its colour
    const held = A ? `\nHeld by ${A.name}: it writes most of the servers here, with ${AUTHOR_FAMILIES[A.id].map(familyName).join(', ').replace(/, ([^,]*)$/, ' and $1')}.\n${A.style}` : '';
    const pf = path && !onMap && path.floor === k && (path.down || k !== n) ? `<span class="path-flag${path.down ? ' ahead' : ''}" aria-hidden="true">${k}</span>` : ''; // the Path's step is here
    return `<button type="button" class="fl-btn ${open ? 'open' : next ? 'next' : 'dark'}${later ? ' later' : ''}${k === n ? ' on' : ''}${A ? ' held' : ''}"${A ? ` style="--hc:${A.colour}"` : ''} ${open ? `data-floor="${k}" title="${esc(`${f.name}\nFloor ${k}, levels ${lo}–${hi}.${held}${waypointOf(s, k) ? `\nWaypoint: ${waypointOf(s, k).name}.` : ''}`)}"` : 'disabled'} aria-label="Floor ${k}"><b class="fl-n">${k}</b><span class="fl-name">${open ? esc(f.name) : next ? '???' : later && k === lastFloor() + 1 ? 'Full game' : ''}</span>${band}${here === k ? '<i class="fl-you" title="You are here"></i>' : ''}${pf}</button>`;
  });
  return `<nav class="floor-lift" aria-label="Floors">${rows.join('')}</nav>`;
}
const LIST_COLS = [['name', 'Server'], ['family', 'Family'], ['level', 'Lv'], ['layer', 'Floor'], ['explored', 'Explored'], ['status', 'Status']];
function serverList(s, sel, filter, sort) {
  const [key, dir] = sort.startsWith('-') ? [sort.slice(1), -1] : [sort, 1];
  const sends = new Set(sendersOf(s));
  const rows = (s.locations || []).map((l) => {
    const st = nodeState(s, l), job = openContracts(s).some((c) => c.loc === l.id), tags = mapTags(s, l, st, job);
    const taken = takenOf(l), total = takeable(l).length || 1, progs = programsOn(l);
    const chips = [
      st === 'here' ? '<span class="tag you">here</span>' : '',
      job ? `<span class="ls-job" title="A contract">${glyph('contract')}</span>` : '',
      l.fresh && l.detached ? '<span class="tag">found</span>' : l.detached ? '<span class="tag dim">detached</span>' : '',
      progs.length ? `<span class="tag" title="Programs: ${esc(progs.map((id) => PROGRAMS[id]?.name || id).join(', '))}">${glyph('module')}${progs.length}</span>` : '', l.takenOver ? '<span class="tag dim">yours</span>' : '',
      l.rogue ? `<span class="tag dim">${esc(ROGUE.kinds[l.rogue.kind].name.toLowerCase())}</span>` : '',
      sends.has(l) ? wallMark(s, l) : '',
    ].join('');
    const rank = tags.includes('f-threat') ? 0 : st === 'here' ? 1 : job || (l.fresh && l.detached) ? 2 : progs.length ? 3 : tags.includes('minor') ? 5 : 4;
    return { l, tags, chips, rank, explored: taken / total, taken, total };
  }).filter((r) => !filter.length || filter.some((k) => r.tags.includes(MAP_FILTERS.find(([x]) => x === k)[2])));
  const val = { name: (r) => r.l.name, family: (r) => r.l.family, level: (r) => r.l.level || 1, layer: (r) => r.l.depth || 1, explored: (r) => r.explored, status: (r) => r.rank };
  rows.sort((a, b) => { const x = val[key](a), y = val[key](b); return (x < y ? -1 : x > y ? 1 : a.l.name < b.l.name ? -1 : 1) * dir; });
  const head = LIST_COLS.map(([k, label]) => `<button type="button" class="sl-h${k === key ? ' on' : ''}" data-msort="${k === key && dir === 1 ? '-' + k : k}">${label}${k === key ? (dir === 1 ? ' ▴' : ' ▾') : ''}</button>`).join('');
  const body = rows.map((r) => { const l = r.l, gap = (l.level || 1) - hackerLevel(s); return `<button type="button" class="sl-row${l.id === sel ? ' on' : ''}${r.tags.includes('minor') ? ' minor' : ''}" data-select="${esc(l.id)}">
      <span class="sl-name">${l.faction ? fIcon(l.faction) : ''}<b>${esc(l.name)}</b></span>
      <span class="sl-fam">${glyph(l.family)}${esc(FAMILIES[l.family]?.name || '')}</span>
      <span class="sl-lv ${conClass(gap)}">${l.level || 1}</span>
      <span class="sl-num">${l.depth || 1}</span>
      <span class="sl-exp"><span class="ld-bar"><span style="width:${Math.round(r.explored * 100)}%"></span></span><small>${r.taken}/${r.total}</small></span>
      <span class="sl-status">${r.chips}${locBtn(l.id)}</span></button>`; }).join('');
  return `<div class="server-list"><div class="sl-head">${head}</div><div class="sl-body">${body || '<p class="quiet">None.</p>'}${listHubs(s, sel, filter)}${listLeads(s, sel, filter)}</div></div>`;
}
// A server that sends invasions: a red mark, what it sends on hover.
function wallMark(s, l) {
  const g = senderGrade(l);
  const tip = `Sends invasions\n${FAMILIES[l.family]?.name || 'Viruses'} at level ${l.level || 1}${g > 1 ? `, v${g}` : ''}.`;
  return `<span class="sl-wall hot" title="${esc(tip)}">${glyph('kill')}</span>`;
}
// Locate: back to the map, centred and zoomed on it (app.js).
const locBtn = (id) => `<span class="sl-loc" role="button" tabindex="0" data-locate="${esc(id)}" title="Show it on the map">${glyph('trace')}</span>`;
// The hubs you've found, as rows: the faction, its level, how it stands with you.
function listHubs(s, sel, filter) {
  const hubs = filter.length ? [] : hubsOf(s);
  if (!hubs.length) return '';
  return `<h4 class="sl-sec">Hubs</h4>${hubs.map((h) => { const f = h.faction, chips = '';
    return `<button type="button" class="sl-row${h.id === sel ? ' on' : ''}" data-select="${esc(h.id)}"><span class="sl-name">${fIcon(f)}<b>${esc(h.name)}</b></span><span class="sl-fam">${esc(FX[f].short)}</span><span class="sl-lv">${h.level}</span><span class="sl-num">—</span><span class="sl-exp"><small>${esc(repTier(s, f).name)}</small></span><span class="sl-status">${chips}${locBtn(h.id)}</span></button>`; }).join('')}`;
}
// Traces in progress: the unknown servers along your floors' links.
function listLeads(s, sel, filter) {
  if (filter.length && !filter.includes('targets')) return '';
  const rows = shownHidden(s).map((n) => ({ id: n.id, name: `? past ${viaName(s, n)}`, fam: n.pinged || n.seen ? n.family : null, pct: n.lead, depth: String(n.depth), flag: hiddenFlagged(s, n) }));
  if (!rows.length) return '';
  return `<h4 class="sl-sec">Unknown servers</h4>${rows.map((r) => `<button type="button" class="sl-row${r.id === sel ? ' on' : ''}" data-select="${esc(r.id)}"><span class="sl-name">${glyph('trace')}<b>${esc(r.name)}</b></span><span class="sl-fam">${r.fam ? glyph(r.fam) + esc(FAMILIES[r.fam]?.name || '') : '?'}</span><span class="sl-lv">—</span><span class="sl-num">${r.depth}</span><span class="sl-exp"><span class="ld-bar"><span style="width:${Math.min(100, r.pct)}%"></span></span><small>${Math.floor(r.pct)}%</small></span><span class="sl-status">${r.flag ? `<span class="ls-job" title="A contract">${glyph('contract')}</span>` : ''}${locBtn(r.id)}</span></button>`).join('')}`;
}
// The map's selection card on its own (the sidebar carries it when it's on).
export function mapSelection(s, sel = 'server', view = 'mine') {
  const con = !!consortiumOf(s) && (view === 'consortium' || sel === 'roamer' || sel.startsWith('member-') || memberServers(s).some((l) => l.id === sel));
  const { nodes } = con ? consortiumLayout(s) : mapLayout(s);
  const node = nodes.find((n) => n.id === sel) || nodes.find((n) => n.id === 'server');
  return mapSide(s, node?.id || 'server', node);
}

// What reaching a server level adds, in words: "a daemon slot"… Your server's level is
// your highest class level, so these come with a level-up (levelup-view.mjs lists them).
export function serverGains(lvl) {
  const out = [];
  if (SERVER.daemonSlotsAt.includes(lvl)) out.push('a daemon slot');
  return out;
}
const andList = (xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}` : xs[0] || '');
// The next server level that adds something, and what.
export function serverNext(lvl) {
  for (let l = lvl + 1; l <= SERVER.maxLevel; l++) { const g = serverGains(l); if (g.length) return `Lv ${l}: ${andList(g)}`; }
  return '';
}

// An event on a server (events.mjs): a mark on the map node, and what's happening on its card.
// Root access (root.mjs): five pips, the perks on hover; and the process a log rotation brought in.
// The Root pips (root.mjs) and their tooltip, WoW's grammar: Root N, its kind line, the rule, then Root 2-5 as a ladder
// (reached teal, the next bright, the rest muted) and the answer: how many more clears to the next.
const rootPips = (l) => {
  const r = rootOf(l), p = rootProgress(l);
  const ladder = Array.from({ length: ROOT.max - 1 }, (_, i) => i + 2).map((n) => `<span class="rt-step${n <= r ? ' on' : n === r + 1 ? ' next' : ''}"><i>${n <= r ? '■' : '□'} ${n}</i>${esc(ROOT_RULES[n])}</span>`).join('');
  const tip = `Root ${r}: Clearing respawned fight rooms on this server raises its Root.${p ? `\n▸ Clear ${p.need - p.have} more for Root ${r + 1}.` : ''}`;
  return `<span class="root-pips" title="${esc(tip)}" data-tt-kind="Held server · ${r} of ${ROOT.max}"><template class="tt-more">${ladder}</template>${'■'.repeat(r)}<i>${'□'.repeat(ROOT.max - r)}</i></span>`;
};
const rotMark = (l) => { const p = procOf(l); return p ? `<g class="rotmark${p.rare ? ' rare' : ''}" transform="translate(-13 -12)"><title>${esc(`${p.rare ? 'Rare virus' : 'Log rotation'}: ${p.name} lv ${p.level} in ${p.room}`)}</title><text>${p.rare ? '★' : '↻'}</text></g>` : ''; };
const hm = (ms) => (ms >= 3600000 ? `${Math.floor(ms / 3600000)}h ${Math.floor((ms % 3600000) / 60000)}m` : fmtLeft(ms));
const rotLine = (s, l) => {
  if (!rootOf(l) || l.floorplan) return ''; // a server on rooms doesn't rotate: its rooms respawn
  const p = procOf(l), next = l.root?.nextAt, now = Date.now();
  if (p) return `<p class="svc-line"><span class="tag ${p.rare ? 'hot' : 'you'}">${p.rare ? '★' : '↻'} ${esc(p.name)}</span> ${levelTag(s, p.level, `Lv ${p.level}`)} · ${esc(p.room)}${p.until ? ` · ${hm(p.until - now)}` : ''}</p>`;
  return next ? `<p class="svc-line dim" title="Its logs rotate every ${ROOT.rotateMs / 3600000} hours: a fresh virus, and a new cache">↻ ${hm(Math.max(0, next - now))}</p>` : '';
};
// A world event's mark (the *Ring*): its antenna in amber, drawn in once and then still, and two amber rings the server
// throws once as it lands. Timed from when it landed (a negative delay), so a redraw never plays them again.
const evRing = (ev, r = 16) => { const age = Math.max(0, (EVENT_CARDS[ev.card]?.ms || 0) - (ev.left || 0)); return age > 3000 ? '' : `<circle class="ev-ring" r="${r}" style="animation-delay:${-age}ms"/><circle class="ev-ring" r="${r}" style="animation-delay:${380 - age}ms"/>`; };
export const antenna = (ev, at = 12, r = 16) => `${ev ? evRing(ev, r) : ''}<g class="dropmark" transform="translate(${at} ${-at}) scale(1.4)"><g class="dm-in" style="animation-delay:${ev ? 120 + ago(Math.max(0, (EVENT_CARDS[ev.card]?.ms || 0) - (ev.left || 0)), 700) : -99999}ms"><path d="M0 4 L0 -3 M-3 -5 Q0 -8 3 -5 M-5 -7 Q0 -12 5 -7"/></g></g>`;
const dropMark = (s, l) => { const evs = eventsAt(s, l.id), fd = evs.find((e) => e.card === 'feud'); return evs.length ? `${antenna(evs[evs.length - 1])}${fd ? feudMark(fd) : ''}` : ''; };
// A feud's tug-of-war under the antenna: its bar in the two factions' colours.
const feudMark = (ev) => { const [a, b] = ev.sides, w = 18, x = (w * feudShare(ev, a)).toFixed(1); return `<g class="feudmark" transform="translate(3 -33)"><title>${esc(ev.sides.map((f) => `${FX[f].short} ${Math.round(feudShare(ev, f) * 100)}%`).join(', '))}</title><rect width="${x}" height="3" style="fill:${FX[a].color}"/><rect x="${x}" width="${(w - x).toFixed(1)}" height="3" style="fill:${FX[b].color}"/></g>`; };
// An event on this server (events.mjs): its card (event-cards.mjs); a leaked key as a tile until its vault is open.
function dropLine(s, l) {
  if (!l) return '';
  return (leakShown(l) ? leakCard(s, l) : '') + eventsAt(s, l.id).map((ev) => eventCard(s, ev)).join('');
}
const leakShown = (l) => l.leaked && l.passwordKnown && !l.takenOver && !(l.floorplan?.graph.vaults[0] && l.floorplan.opened?.[l.floorplan.graph.vaults[0]]);
// Your server's card: the spotter at your wall and the net-wide cards (an outbreak, a darknet listing), then what a
// killed spotter told you about the next invasion.
function homeEvents(s) {
  return eventsOf(s).filter((ev) => EVENT_CARDS[ev.card].home || (!ev.loc && !ev.hub)).map((ev) => eventCard(s, ev)).join('') + (s.net?.scouted && !s.invasion ? toldCard(s) : '');
}
// A market shock at a hub (events.mjs), or a price flicker (a blip): ▲ (it pays more: sell) or ▼ (it's cheap: buy), the ware, the minutes left.
function shockTag(s, f) {
  const ev = shockOf(s, f) || flickerOf(s, f) || tipShock(s, f);
  return ev ? `<span class="tag shock ${ev.mult > 1 ? 'up' : 'down'}" title="${esc(ev.title || `${eventText(s, ev)} ${eventMinutes(ev)} min left.`)}">${ev.mult > 1 ? '▲' : '▼'}${glyph(GLYPH_OF_GOOD[ev.ware])}×${ev.mult}</span>` : '';
}
// A pirate's tip you logged on the scanner (scanner.mjs), shown like a market shock.
function tipShock(s, f) {
  const x = tipOf(s, f);
  return x && { mult: x.mult, ware: x.ware, title: `Pirate tip: ${FX[f].short} ${x.mult > 1 ? 'pays' : 'charges'} ${Math.round(x.mult * 100)}% of the usual for ${WARES[x.ware].name}. ${Math.max(1, Math.ceil((x.until - (hooks.now?.() ?? Date.now())) / 60000))} min left.` };
}
// The ticker's strongest card at a hub (ticker.mjs), shown like a shock: everything it moves is a crate.
function tickerShock(s, f) {
  const c = tickerAt(s, f)[0];
  return c && { mult: c.mult, ware: c.ware === '*' ? 'crate' : c.ware, title: tickerTip(c) };
}
function shockSvg(s, f) {
  const ev = shockOf(s, f) || tickerShock(s, f) || flickerOf(s, f) || tipShock(s, f);
  // Sized for the screen, not the map (--z, like the labels): it sits above the hub's mark at any zoom.
  return ev ? `<g class="hub-shock ${ev.mult > 1 ? 'up' : 'down'}" transform="translate(10 -14)"><title>${esc(ev.title || `${eventText(s, ev)} ${eventMinutes(ev)} min left.`)}</title><g class="hs-in"><rect x="0" y="-15" width="${32 + 6.2 * String(ev.mult).length}" height="15" rx="2"/><text x="4" y="-4">${ev.mult > 1 ? '▲' : '▼'}</text><g class="hs-ware" transform="translate(14 -13.5) scale(0.75)">${GLYPHS[GLYPH_OF_GOOD[ev.ware]]}</g><text x="28" y="-4">×${ev.mult}</text></g></g>` : '';
}

// The consortium (consortium.mjs) on a server card: whose it is, or shared ground.
function consortiumLine(s, l) {
  const c = consortiumOf(s);
  if (!c) return '';
  if (l.trunk) return `<p class="svc-line"><span class="tag tag-con">${esc(c.name)}</span> trunk server: the consortium's own</p>`;
  if (l.member) {
    return `<p class="svc-line"><span class="tag tag-con">${esc(l.member)}'s</span> shared ground</p>`;
  }
  return isGround(s, l) ? `<p class="svc-line"><span class="tag tag-con">${esc(c.name)}</span> shared with the consortium</p>` : '';
}

// The disconnects on a server since your last clean jack out (loc.deaths), each a little more on its reconnect wait
// (combat.mjs relockWait): a small mark beside its Connect.
export const deathMark = (n) => (n > 0 ? `<span class="tag hot death-mark" title="${esc(`Disconnects: +${CONFIG.deathWait.each / 1000} s to the reconnect for each on this run, up to ${CONFIG.deathWait.cap / 60000} min.`)}">☠ ${n}</span>` : '');
// The rogue server's card: the main thing to do, so it also leads the server card.
function zoneCard(s) {
  const here = s.run?.loc === CONFIG.zone.id, sig = signalNow(s), max = maxSignal(s), need = Math.ceil(max * CONFIG.zone.minSignal);
  const why = active(s) ? 'Finish the fight first' : s.run ? 'Jack out first' : relockLeft(s.zone) ? `Reconnect in ${relockLeft(s.zone)}s` : sig < need ? `Needs ${need} Integrity` : '';
  return `<section class="card zone-card"><h2>Rogue server</h2><h1>${CONFIG.zone.name}</h1>
    <div class="stats">${stat('Hostiles', `${liveSpawns(s)}/${zoneRooms().length}`)}${stat('Levels', `<b class="${hackerLevel(s) > CONFIG.zone.maxLevel + 4 ? 'con-gray' : hackerLevel(s) > CONFIG.zone.maxLevel ? 'con-orange' : 'con-yellow'}" title="${hackerLevel(s) > CONFIG.zone.maxLevel ? 'You\'re outgrowing it: its kills pay less every level' : 'Its viruses keep up with you to this level'}">Lv 1–${CONFIG.zone.maxLevel}</b>`)}</div>
    <div class="row">${here ? btn('net', 'Back to the run', true) : `<button type="button" class="btn primary" data-command="connect ${CONFIG.zone.id}" ${why ? `disabled title="${esc(why)}"` : ''}>Connect</button>`}${why && !here ? `<small class="svc-line">${esc(why)}</small>` : ''}${here ? '' : deathMark(s.zone?.deaths)}</div></section>`;
}
// The server card's lines: icon and name, then what it is (a bar or pips), then its number.
const srvLine = (icon, name, body, value, tip = '') => `<div class="srv-line"${tip ? ` title="${esc(tip)}"` : ''}><span class="srv-k">${glyph(icon)}${esc(name)}</span><span class="srv-v">${body}</span><b class="srv-n">${value}</b></div>`;
// The services, left to right: what runs (icon and version), then what's installing.
// An exit's card (▼): the floor below, its band in WoW colours against your level, its name ??? until you've been. Go
// down once a server it hangs off is located; a floor you've reached is a click away.
// An entry's card (▲, floors 2 and down): this floor and its waypoint (its landing server: Start here connects you
// there from home), then the floor above, Go up.
const bandLine = (s, n) => { const [lo, hi] = bandOf(n), L = hackerLevel(s); return `<b class="${conClass(lo - L)}">Lv ${lo}</b> – <b class="${conClass(hi - L)}">${hi}</b>`; };
function floorCard(s, node) {
  if (node.kind === 'entry') {
    const n = node.floor, wp = waypointOf(s, n), why = active(s) ? 'Finish the fight first' : s.run ? 'Jack out first' : '';
    return `<section class="card floor-card"><h2>Entry · floor ${n}</h2><h1>${esc(floorName(n))}</h1><p class="tagline">${bandLine(s, n)}</p>
      ${wp ? `<div class="fl-row"><span class="fl-k">Waypoint</span><b class="fl-v">${esc(wp.name)}</b><button type="button" class="btn primary small" data-command="connect ${esc(wp.id)}" ${why ? `disabled title="${esc(why)}"` : ''}>Start here</button></div>` : ''}
      <div class="fl-row"><span class="fl-k">▲ Floor ${n - 1}</span><span class="fl-v">${esc(floorName(n - 1))} · ${bandLine(s, n - 1)}</span><button type="button" class="btn small" data-floor="${n - 1}">Go up</button></div></section>`;
  }
  const to = node.to, been = to <= floorsOf(s).reached;
  const go = to > lastFloor() ? `<button type="button" class="btn primary" disabled title="${esc(`The full game\nFloor ${to} and below\nThe demo ends on floor ${to - 1}.`)}">The full game</button>` // the demo's last floor (demo.mjs)
    : been ? `<button type="button" class="btn primary" data-floor="${to}">Go down</button>`
    : `<button type="button" class="btn primary" data-command="descend" ${node.open && !active(s) ? '' : `disabled title="${active(s) ? 'Finish the fight first' : 'Locate a server it hangs off'}"`}>Go down</button>`;
  return `<section class="card floor-card"><h2>Exit · floor ${to - 1}</h2><h1>Floor ${to}${been ? ` · ${esc(floorName(to))}` : ''}</h1><p class="tagline">${bandLine(s, to)}</p><div class="row">${go}</div></section>`;
}
// Who owns a traced server: its mark (the sentence is the tooltip). Taking it is no hit with anyone: its receipt's stamp
// is the choice (receipts.mjs).
function ownerLine(f) {
  const F = FX[f], tip = `${F.short}\nOwner\nBeat its Resident and the server is yours, with its vault's receipt to stamp.`;
  return `<p class="svc-line fline" style="--fc:${F.color}" title="${esc(tip)}">${fIcon(f)}<b>${esc(F.short)}</b></p>`;
}
// HOME's ring (the old Server page's): sixteen blocks round the core, Integrity the inner ring with its number; an
// amber arc where an invasion presses while it's at HOME, and while one is on its way a red marker coming down its road
// with the time left. The road and the arc are at the top, where invasions come in.
const RC = 116, RB0 = 76, RB1 = 98, RTOP = 48; // the centre, the blocks' inner and outer radii, the road's length above the ring
const rf1 = (n) => Math.round(n * 10) / 10;
const RP = (r, a) => [RC + r * Math.sin((a * Math.PI) / 180), RC - r * Math.cos((a * Math.PI) / 180)];
const rBand = (r0, r1, a0, a1) => { const [x1, y1] = RP(r1, a0), [x2, y2] = RP(r1, a1), [x3, y3] = RP(r0, a1), [x4, y4] = RP(r0, a0); return `M${rf1(x1)} ${rf1(y1)}A${r1} ${r1} 0 0 1 ${rf1(x2)} ${rf1(y2)}L${rf1(x3)} ${rf1(y3)}A${r0} ${r0} 0 0 0 ${rf1(x4)} ${rf1(y4)}Z`; };
const rArc = (r, a0, a1) => { const [x1, y1] = RP(r, a0), [x2, y2] = RP(r, a1); return `M${rf1(x1)} ${rf1(y1)}A${r} ${r} 0 0 1 ${rf1(x2)} ${rf1(y2)}`; };
const RING_BLOCKS = Array.from({ length: 16 }, (_, i) => { const seg = 22.5, a0 = i * seg - seg / 2 + 1.6, a1 = (i + 1) * seg - seg / 2 - 1.6; return `<path class="blk" d="${rBand(RB0, RB1, a0, a1)}"/>`; }).join('');
export function homeRing(s) {
  const max = s.server.max, hp = Math.max(0, s.server.integrity), share = hp / Math.max(1, max), tone = share < 0.3 ? 'hot' : share < 0.6 ? 'warn' : '';
  const inv = s.invasion, atHome = inv && inv.state !== 'travel', onRoad = inv && inv.state === 'travel';
  const arc = atHome ? `<path class="press" d="${rArc(RB1 + 7, -40, 40)}"><title>${esc(`${inv.name} at HOME`)}</title></path>` : '';
  let road = '';
  if (onRoad) {
    const gone = Math.max(0, Math.min(1, 1 - inv.left / Math.max(1, inv.total))), y = rf1(-RTOP + 8 + (RTOP + RC - RB1 - 24) * gone);
    road = `<g class="road-g"><title>${esc(`${inv.name}: at HOME in ${fmtLeft(inv.left)}`)}</title>${flowSvg([{ x: RC, y: -RTOP }, { x: RC, y: RC - RB1 - 8 }], 'road', 8, { id: 'hr' })}`
      + `<rect class="mark" x="${RC - 6}" y="${y - 6}" width="12" height="12" transform="rotate(45 ${RC} ${y})"/><text class="eta" x="${RC + 14}" y="${rf1(y + 7)}">${fmtLeft(inv.left)}</text></g>`;
  }
  const r = 63, c = 2 * Math.PI * r;
  return `<div class="home-ring"><svg class="hsv-ring" viewBox="0 ${-RTOP} ${RC * 2} ${RC * 2 + RTOP}" role="img" aria-label="${esc(`Integrity ${hp} of ${max}${inv ? `; ${inv.name} ${onRoad ? 'on its way' : 'at HOME'}` : ''}`)}">
    <circle class="shell" cx="${RC}" cy="${RC}" r="${RB1 + 10}"/>${road}<g class="blocks">${RING_BLOCKS}</g>${arc}
    <g class="core"><title>${esc(`Integrity ${hp}/${max}. Your health. It regenerates slowly at home.`)}</title><circle class="pit" cx="${RC}" cy="${RC}" r="57"/><circle class="track" cx="${RC}" cy="${RC}" r="${r}"/>
      <circle class="integ ${tone}" cx="${RC}" cy="${RC}" r="${r}" stroke-dasharray="${rf1(c * share)} ${rf1(c)}" transform="rotate(-90 ${RC} ${RC})"/>
      <text class="num ${tone}" x="${RC}" y="${RC + 10}" text-anchor="middle">${hp}</text><text class="of" x="${RC}" y="${RC + 30}" text-anchor="middle">/ ${max}</text></g></svg></div>`;
}
// The top bar's Materials panel (app.js): Code and Components, one row each, what each is for on hover.
const MAT_USE = { cipher: 'Ransomware kills and their invasions pay it.', worm: 'Worm kills and their invasions pay it.', kernel: 'Ghostroot kills and their invasions pay it.', exploit: 'Rare: bosses, vaults and deep servers pay it.' };
export function storesMarkup(s) {
  const row = (icon, name, kind, n, what) => srvLine(icon, name, '', `${n}`, `${name}\n${kind}\n${what}`);
  return `<section class="card stores-card"><h2>Materials</h2>
    ${['cipher', 'worm', 'kernel', 'exploit'].map((k) => row(k, MATERIALS[k].short, 'Code', s.materials?.[k] || 0, `${MAT_USE[k]} It goes into programs on a server's sockets, and a hub's market buys it.`)).join('')}
    ${row('salvage', 'Components', 'Salvage', componentsOf(s), 'What broken parts leave behind. A hub\'s market buys them.')}</section>`;
}
function mapSide(s, sel, node) {
  const e = gateOf(s), srv = s.server;
  const busy = active(s) || s.run;
  const alertCard = () => {
    if (!e) return '';
    const v = e.virus, f = FAMILIES[v.family], m = MUTATIONS[v.mutation];
    return `<section class="card alert"><h2>${e.phase === 'active' ? 'Fighting' : 'At the gate'}</h2><h1>${esc(v.name)}${byline(v)}</h1>
      <p class="tagline">${levelTag(s, v.level)} ${esc(f.name)}${m ? ` <span class="tag tag-mut" data-mut="${v.mutation}" title="${esc(m.rule)}">${esc(m.name)}</span>` : ''}${strainTags(s, v)}</p>
      <div class="row">${e.phase === 'active' ? btn('combat', 'Back to the fight', true) : s.run ? '<span class="tag dim">waiting</span>' : btn('engage', 'Engage', true)}</div></section>`;
  };
  if (!node || node.kind === 'server') {
    const r = s.reports.findLast((x) => x.mode !== 'run');
    const upkeep = [];
    if (!busy && topUpCost(s) && srv.credits > 0) upkeep.push(btn('restore', `Restore (${topUpCost(s)}c)`));
    const runCard = s.run ? `<section class="card lesson"><h2>On a run</h2><h1>${esc(currentLocation(s).name)}</h1><p>Integrity ${s.run.integrity}/${s.run.max} · ${s.run.pack.length} unbanked.</p><div class="row">${btn('net', 'Back to the run', true)}</div></section>` : '';
    return `${runCard}${alertCard()}
      <section class="card srv-card"><h2>Your server</h2>
        ${homeRing(s)}
        ${!MEMORY.on ? '' : srvLine('memory', 'Memory', '', `${Math.max(0, memoryCap(s) - liveCount(s))}<small>/${memoryCap(s)} free</small>`, `${liveCount(s)} servers on your network`)}

        ${s.invasion ? `<div class="invader-line ${s.invasion.state}"><b>${esc(s.invasion.name)}</b>${levelTag(s, s.invasion.level)}<span>${esc(invaderShort(s))}</span></div><div class="row acts">${jackInButton(invaderStatus(s))}</div>` : ''}
        ${homeEvents(s)}
        ${upkeep.length ? `<div class="row acts">${upkeep.join('')}</div>` : ''}
      </section>`;
  }
  if (node.kind === 'zone') return zoneCard(s) + alertCard();
  if (node.kind === 'hub') return hubCard(s, node.hub.faction);
  if (node.kind === 'post') return postCard(s);
  if (node.kind === 'roamer') {
    const r = node.roamer;
    return `<section class="card alert"><h2>Invasion on the trunk line · hop ${r.hop} of ${CONSORTIUM.roam.hops}</h2><h1>${esc(r.name)}</h1>
      <p class="tagline">${levelTag(s, r.level)} ${esc(FAMILIES[r.family].name)} · from ${esc(r.fromName)}</p>
      <div class="stats">${stat('Arrives in', fmtLeft(r.left))}${stat('Bounty', `×${1 + CONSORTIUM.roam.bounty * r.hop}`)}</div>
      <div class="row"><button type="button" class="btn primary" data-command="consortium intercept" ${busy ? 'disabled title="Finish what you are doing first"' : ''}>Intercept</button></div></section>`;
  }
  if (node.kind === 'member') {
    const h = node.handle, p = profileOf(h), c = consortiumOf(s), mine = serversOf(s, h);
    return `<section class="card"><h2>Home server · ${esc(c.name)}</h2><h1>${esc(h)}</h1>
      <p>${esc(ARCHETYPES[p.cls].name)} · ${node.online ? '<span class="tag tag-con">online</span>' : '<span class="tag dim">offline</span>'}${c.founder === h ? ' <span class="tag">founder</span>' : ''}</p>
      <div class="stats">${stat('Servers', mine.length)}${stat('Rogue', mine.filter((l) => l.rogue).length)}</div>
      ${mine.map((l) => `<p class="svc-line"><button type="button" class="act" data-select="${esc(l.id)}">${esc(l.name)}</button> ${l.rogue ? 'rogue' : 'traced'} · lv ${l.level}</p>`).join('')}
      ${consortiumOf(s).raid?.member === h ? `<p class="svc-line"><span class="tag hot">Invasion</span> ${esc(consortiumOf(s).raid.name)} lv ${consortiumOf(s).raid.level} at their wall · ${fmtLeft(consortiumOf(s).raid.left)}</p><div class="row"><button type="button" class="btn primary" data-command="consortium defend ${esc(h)}" ${busy ? 'disabled title="Finish what you are doing first"' : ''}>Defend their wall</button></div>` : ''}
      ${rebooting(s, h) ? '<p class="svc-line"><span class="tag warn" title="Crashed: Their server is on the map below them and open to clear.">Crashed</span></p>' : ''}</section>${networkCardMarkup(s, h)}`;
  }
  if (node.kind === 'intrusion') return alertCard();
  if (false) {
    const here = s.run?.loc === CONFIG.zone.id, sig = signalNow(s), max = maxSignal(s), need = Math.ceil(max * CONFIG.zone.minSignal);
    const why = active(s) ? 'Finish the fight first' : s.run ? 'Jack out first' : sig < need ? `Needs ${need} Integrity` : '';
    return `${alertCard()}<section class="card"><h2>Rogue server</h2><h1>${CONFIG.zone.name}</h1>
      <div class="stats">${stat('Hostiles', `${liveSpawns(s)}/${zoneRooms().length}`)}${stat('Integrity', `${here ? s.run.integrity : sig}/${max}`)}</div>
      <div class="row">${here ? btn('net', 'Back to the run', true) : `<button type="button" class="btn primary" data-command="connect ${CONFIG.zone.id}" ${why ? `disabled title="${esc(why)}"` : ''}>Connect</button>`}</div></section>`;
  }
  if (node.kind === 'intrusion') return alertCard();
  if (node.kind === 'invader') return invaderCard(s);
  if (node.kind === 'hidden') {
    const h = node.hidden, via = s.locations.find((x) => x.id === h.via), flag = hiddenFlagged(s, h), kit = kitOf(s);
    const job = openContracts(s).find((c) => c.hidden === h.id && !c.loc);
    return `<section class="card${flag ? ' alert' : ''}"><h2>Unknown server · floor ${h.depth}</h2><h1>?</h1>
      <p class="svc-line">Past ${esc(viaName(s, h))} · Signal <span class="sigbars">${'▮'.repeat(h.signal)}${'▯'.repeat(5 - h.signal)}</span></p>
      <p class="svc-line">${h.pinged || h.seen ? `<span class="tag fam-tag" title="Its virus family. Kills of this family trace it once a relay pings it.">${glyph(FAM_GLYPH[h.family] || 'kill')}${esc(FAMILIES[h.family]?.name || h.family)}</span>` : `<span class="tag dim" title="A relay on ${esc(via?.name || 'the server next to it')} reveals its family. So does an invader it sends.">${glyph('kill')}Family unknown</span>`}</p>
      ${flag && job ? `<p class="svc-line"><span class="tag">Contract</span> ${esc(contractTitle(s, job))}</p>` : ''}
      <div class="lvl-row"><span class="lvl-bar"><span style="width:${h.lead}%"></span></span><small>${h.lead}% traced</small></div>
      ${traceWays(s, h, via, kit)}
      ${kit.injector ? `<div class="row"><button type="button" class="btn" data-command="use injector ${h.id}">${glyph('injector')}Trace injector · ${kit.injector}</button></div>` : ''}</section>`;
  }
  if (node.kind === 'exit' || node.kind === 'entry') return floorCard(s, node);
  if (node.kind === 'site') return siteCard(s, node.loc, { here: s.run?.loc === node.loc.id, busy, relock: relockLeft(node.loc), btn }); // a quest site's rig (sites-view.mjs)
  if (node.kind === 'temp') return tempCard(s, node.loc, { here: s.run?.loc === node.loc.id, busy, relock: relockLeft(node.loc), btn }); // a thread's temporary server (threads-view.mjs)
  const l = node.loc, st = nodeState(s, l);
  // A server you found but never connected: Connect asks first, showing the memory it takes.
  if (l.fresh && l.detached && s.locations.includes(l)) {
    const j = joinCost(s, l), asking = memAsk === l.id, after = j.used + j.add;
    const pips = memPips(j);
    const why = busy ? 'Finish what you are doing first' : relockLeft(l) ? 'Still tracing your last connection' : !j.fits ? 'Not enough memory. Detach another server first.' : '';
    return `<section class="card mem-card${asking ? ' asking' : ''}"><h2>Floor ${l.depth || 1} · found</h2><h1>${esc(l.name)}</h1>
      <p class="tagline">${levelTag(s, l.level || 1)} ${esc(FAMILIES[l.family].name)}${l.faction ? ` · <span class="tag" style="--fc:${FX[l.faction].color}">${esc(FX[l.faction].short)}</span>` : ''}${l.rogue ? ' · <span class="tag hot">rogue</span>' : ''}</p>
      <div class="srv-slots">${pips}</div>
      ${asking
        ? `<div class="mem-ask"><div class="row"><button type="button" class="btn primary" data-mem-yes="${esc(l.id)}" ${why ? `disabled title="${esc(why)}"` : `title="Joins your network: uses ${j.add} memory"`}>${glyph('memory')}Connect · +${j.add}</button><button type="button" class="btn" data-mem-no>Cancel</button></div></div>`
        : `<div class="row"><button type="button" class="btn primary" data-mem-ask="${esc(l.id)}" ${why && why !== 'Not enough memory. Detach another server first.' ? `disabled title="${esc(why)}"` : `title="Uses ${j.add} memory"`}>Connect</button></div>`}</section>`;
  }
  // Memory (memory.mjs): a detached server is frozen; its card is just that and Attach.
  if (s.locations.includes(l) && !isLive(s, l)) {
    const up = l.detached ? null : (() => { let p = l; while (p && !p.detached) p = s.locations.find((x) => x.id === p.parent); return p; })();
    return `<section class="card mem-card"><h2>Floor ${l.depth || 1} · detached</h2><h1>${esc(l.name)}</h1>
      <p class="tagline">${levelTag(s, l.level || 1)} ${esc(FAMILIES[l.family].name)}${programsOn(l).length ? ` · ${glyph('module')}programs frozen` : ''}</p>
      <div class="srv-slots">${memPips(joinCost(s, l))}</div>
      <div class="row">${up ? `<button type="button" class="btn" data-select="${esc(up.id)}">${esc(up.name)} is detached</button>` : `<button type="button" class="btn primary" data-command="attach ${esc(l.id)}" ${busy || s.server.credits < memoryCost(l) || !joinCost(s, l).fits ? 'disabled' : ''} title="${!joinCost(s, l).fits ? 'Not enough free memory. Detach another server first.' : 'Back on your network, as it was'}">${glyph('credits')}Attach · ${memoryCost(l)}</button>`}</div></section>`;
  }
  if (l.occupied) {
    const live = Object.values(rogueSpawns(s, l)).filter((x) => x.alive).length;
    return `<section class="card alert"><h2>${l.member ? `${esc(l.member)}'s server` : 'Your server'} · rebooting</h2><h1>${esc(l.name)}</h1>
      <p class="tagline">${levelTag(s, l.level || 1)} ${esc(FAMILIES[l.family].name)} · occupied</p>
      <div class="stats">${stat('Viruses', `${live}/${rogueRooms(l).length}`)}${stat('Back up in', fmtTime(l.occupied.left))}</div>
      <p class="svc-line"><span class="tag warn" title="Clear every folder to bring it back up${l.member ? ' (a bounty)' : ''}">Crashed</span></p>
      <div class="row">${st === 'here' ? btn('net', 'Back to the run', true) : `<button type="button" class="btn primary" data-command="connect ${esc(l.id)}" ${busy ? 'disabled title="Finish what you are doing first"' : relockLeft(l) ? 'disabled title="Still tracing your last connection"' : ''}>Connect</button>`}</div></section>`;
  }
  if (l.rogue) {
    const k = ROGUE.kinds[l.rogue.kind], live = Object.values(rogueSpawns(s, l)).filter((x) => x.alive).length;
    return `<section class="card"><h2>${l.trunk ? 'Trunk server' : l.member ? `${esc(l.member)}'s rogue server` : 'Rogue server'}${` · floor ${l.depth || 1}`}</h2><h1>${esc(l.name)}</h1>
      <p class="tagline">${levelTag(s, (l.level || 1) + (l.rogue.kind === 'pit' ? ROGUE.pitLevels : 0))} <span class="tag tag-rogue" title="${esc(k.rule)}">${esc(k.name)}</span>${l.rogue.kind === 'nest' ? ` ${esc(FAMILIES[l.family].name)}` : ''}${l.lair && BOSSES[l.lair] ? ` <span class="tag tag-rogue tag-lairboss" title="${esc(`${BOSSES[l.lair].name}\nLair boss · ${FAMILIES[BOSSES[l.lair].family].name}\n${BOSSES[l.lair].about}\nIt drops ${l.member ? 'its' : 'your'} network's natives.`)}">${glyph('kill')}${esc(BOSSES[l.lair].name)}</span>` : ''}</p>
      <div class="stats">${stat('Hostile', `${live}/${rogueRooms(l).length}`)}${stat('Runs', l.runs || 0)}</div>
      <p class="svc-line"><span class="tag dim" title="Can't be taken over; never sends invasions">wild</span></p>
      ${consortiumLine(s, l)}
      <div class="row">${st === 'here' ? btn('net', 'Back to the run', true) : `<button type="button" class="btn primary" data-command="connect ${esc(l.id)}" ${busy ? 'disabled title="Finish what you are doing first"' : relockLeft(l) ? 'disabled title="Still tracing your last connection"' : ''}>Connect</button>`}${!l.member && !l.trunk && s.locations.includes(l) && MEMORY.on && !freeOfMemory(l) ? `<button type="button" class="btn small mem-x" data-command="detach ${esc(l.id)}" data-confirm="Click again to detach" ${busy ? 'disabled' : ''} title="Free a memory slot. Frozen until you attach it again.">${glyph('memory')}Detach · ${memoryCost(l)}</button>` : ''}${st !== 'here' && relockLeft(l) ? `<small class="svc-line">Reconnect in ${relockLeft(l)}s</small>` : ''}${st !== 'here' ? deathMark(l.deaths) : ''}</div></section>`;
  }
  const layout = layoutName(l);
  const guard = Object.keys(l.state.cleared).length ? 'guard beaten' : 'guarded';
  const taken = takenOf(l), total = takeable(l).length;
  // On rooms (R1, netrooms.mjs): its rooms cleared, Mapped, and the vault; ??? until you've been in.
  const R = l.floorplan, vaultId = R?.graph.vaults[0];
  const roomsStat = R ? stat('Rooms', `${taken}/${total}${R.mapped ? ' ✓' : ''}`) : stat('Rooms', '???');
  const vaultStat = l.takenOver ? stat('Root', rootPips(l)) : stat('Vault', R && vaultId && R.opened[vaultId] ? 'open' : R ? 'shut' : '???');
  const parent = l.parent && s.locations.find((x) => x.id === l.parent);
  return `<section class="card ${st === 'new' ? 'alert' : ''}"><h2>${l.member ? `${esc(l.member)}'s server` : `Floor ${l.depth || 1}`} · ${esc(FAMILIES[l.family].name)}</h2><h1>${esc(l.name)}</h1>
    ${serverTags(s, l, `<span class="tag tag-kind" data-kind="${esc(l.template || '')}" title="${esc(layoutRule(l))}">${kindIcon(l)}${esc(layout)}</span>${specialTags(l)}${QUIRKS[l.quirk] ? ` <span class="tag tag-quirk" data-quirk="${l.quirk}" title="${esc(QUIRKS[l.quirk].rule)}">${esc(QUIRKS[l.quirk].name)}</span>` : ''}`)}
    <div class="stats">${roomsStat}${vaultStat}${stat('Runs', l.runs || 0)}</div>
    ${R?.mapped || (R && l.takenOver) ? `<p class="svc-line">${R.mapped ? '<span class="tag you" title="Every room cleared at least once">Mapped</span> ' : ''}${offlineLeft(R) ? `<span class="tag warn" title="Offline\nEvery fight room is down, so the server is rebooting. It takes no connection until its rooms are back.">Offline · ${clockOf(offlineLeft(R))}</span> ` : ''}${Object.values(R.graph?.rooms || {}).some((x) => x.wild) ? `<span class="tag" title="Mapped or held, a server's rooms come back fast">Fast respawns</span> <small>fight rooms ${ROOMS_FP.respawn.process} min, guard posts ${ROOMS_FP.respawn.guard}, elites ${ROOMS_FP.respawn.elite}</small>` : `<span class="tag" title="Its fight rooms stay down until every one has fallen, then all come back ${ROOMS_FP.reboot.minutes} minutes later">Reboot</span>`}</p>` : ''}
    ${openContracts(s).filter((c) => c.loc === l.id).map((c) => `<p class="svc-line"><span class="tag${c.offBooks ? ' hot' : ''}">Contract</span> ${esc(contractTitle(s, c))} <small class="svc-prog">· ${esc(contractProgress(s, c).text)}</small></p>`).join('')}
    ${parent ? `<p class="svc-line">via ${esc(parent.name)}</p>` : ''}
    ${l.passwordKnown && !leakShown(l) ? `<p class="svc-line">key <code>${esc(l.password)}</code></p>` : ''}
    ${l.relay ? '<p class="svc-line"><span class="tag you">Relay up</span></p>' : ''}
    ${rotLine(s, l)}
    ${rareLine(s, l)}
    ${consortiumLine(s, l)}
    ${l.faction ? ownerLine(l.faction) : ''}
    ${dropLine(s, l)}
    ${programsLine(s, l)}
    ${l.takenOver && !l.relay && !kitOf(s).relay ? `<p class="op-hint">${boardOpen(s) ? 'You can install a relay here once you have one. Buy one in Halcyon\'s store, or earn one from a contract.' : 'You can install a relay here once you have one. Halcyon Mutual sells them once you start working for them.'}</p>` : ''}
    <div class="row">${l.takenOver && !l.relay ? `<button type="button" class="btn" data-command="relay ${esc(l.id)}" ${kitOf(s).relay ? '' : 'disabled title="You have no relay yet."'}>Install relay${kitOf(s).relay ? ` (${kitOf(s).relay})` : ''}</button>` : ''}${!l.takenOver && !l.member && !l.passwordKnown && kitOf(s).cracker ? `<button type="button" class="btn" data-command="use cracker ${esc(l.id)}">Key cracker (${kitOf(s).cracker})</button>` : ''}${st === 'here' ? btn('net', 'Back to the run', true) : `<button type="button" class="btn ${st !== 'done' ? 'primary' : ''}" data-command="connect ${esc(l.id)}" ${busy ? 'disabled title="Finish what you are doing first"' : relockLeft(l) ? 'disabled title="Still tracing your last connection"' : ''}>${relockLeft(l) ? `Connect · ${relockLeft(l)}s` : 'Connect'}${warmCarryChip(l, 'small')}</button>${st !== 'done' ? `` : ''}`}${!l.member && !l.trunk && s.locations.includes(l) && MEMORY.on && !freeOfMemory(l) ? `<button type="button" class="btn small mem-x" data-command="detach ${esc(l.id)}" data-confirm="Click again to detach" ${busy ? 'disabled' : ''} title="Free a memory slot. Frozen until you attach it again.">${glyph('memory')}Detach · ${memoryCost(l)}</button>` : ''}${st !== 'here' ? deathMark(l.deaths) : ''}</div></section>`;
}

// A Warm cache Deadman's Switch kept for a server (combat.mjs disconnect: its floorplan's warmCarry), in sight at rest
// (the picked *On the screen*): its ladder under the server's node and on Connect. '' with none.
export function warmCarryChip(l, tag = 'span') {
  const n = Math.min(WARM_MAX, l?.floorplan?.warmCarry || 0);
  if (!n) return '';
  const tip = `Warm cache\nVisit bonus\nDeadman's Switch kept ${n} ${n === 1 ? 'stack' : 'stacks'} from your last visit. Your next visit here starts with them: +${n * 10}% XP and +${n * 5} Scavenge.\n▸ A disconnect on that visit loses them.`;
  return `<${tag} class="warm-carry" title="${esc(tip)}">${ladderHtml(n, 'fp-ladder', 6)}×${n}</${tag}>`;
}
// The Antenna (a Lantern Route piece, sets.mjs): a server's ★ rare spawn on its map card, the room it waits in.
export function rareLine(s, l) {
  const R = l.floorplan, rooms = R?.rare && seesRare(s) ? Object.keys(R.rare).filter((id) => R.rare[id] && R.graph?.rooms?.[id]) : [];
  return rooms.length ? `<p class="svc-line"><span class="tag" title="The Antenna shows it: a rare spawn waits there until you kill it">★ Rare spawn</span> <small>${rooms.map((id) => esc(R.graph.rooms[id].path || R.graph.rooms[id].label || id)).join(', ')}</small></p>` : '';
}
// A server's programs (sockets.mjs) on its map card: each by name, its rule on hover, and its socket rooms.
function programsLine(s, l) {
  const R = l.floorplan;
  if (!R || R.type !== 'server') return '';
  const rooms = Object.values(R.graph.rooms), sockets = rooms.filter((x) => x.kind === 'socket'), open = sockets.filter((x) => x.open || R.cleared[x.id]).length + (l.takenOver ? 1 : 0);
  const progs = Object.entries(R.programs || {});
  const chips = progs.map(([id, p]) => `<span class="mod on" title="${esc(`${PROGRAMS[p]?.rule || ''}\nIn ${R.graph.rooms[id]?.path || 'a socket'}.`)}">${glyph('module')}${esc(PROGRAMS[p]?.name || p)}</span>`).join('');
  return `<div class="op-row prog-row"><span class="op-label" title="Socket rooms you've cleared${l.takenOver ? ', and its Core' : ''}, of all its sockets">${glyph('module')}Sockets ${open}/${sockets.length + (l.takenOver ? 1 : 0)}</span><div class="op-val"><div class="mods">${chips || '<small class="quiet">no programs</small>'}</div></div></div>`;
}

// A traced server's type as the card names it, and its one rule on rooms (floorplan.mjs KINDS) for the tag's tooltip.
// (A relay is the item you install on a server you hold: the relay template reads as a name server.)
export const LAYOUT_NAMES = { relay: 'Name server', mailhub: 'Mail hub', mirror: 'Public mirror', archive: 'Backup archive', lab: 'Research lab', router: 'Router', honeypot: 'Honeypot', cold: 'Cold storage' };
export const layoutName = (l) => LAYOUT_NAMES[l.template] || 'Node';
// The kind's tooltip, on the map's glyph and the card's tag alike: its name, Server kind, its one rule on rooms.
export const layoutRule = (l) => { const k = KINDS_FP[KIND_OF[l.template] || 'Relay']; return `${layoutName(l)}: Server kind.\n${k?.text || ''}`; };
export const kindIcon = (l) => glyph(KIND_GLYPH[KIND_OF[l.template] || 'Relay']);

// Free memory: the pips you have, and the one(s) a server would take (blinking): "4 → 3/4 free".
function memPips(j) {
  const free = Math.max(0, j.cap - j.used), left = j.cap - j.used - j.add;
  return `<span class="slots mem-join${j.fits ? '' : ' over'}" title="Free memory: ${free}/${j.cap} → ${Math.max(0, left)}/${j.cap}">${glyph('memory')}${Array.from({ length: j.cap }, (_, i) => `<i class="${i < Math.max(0, left) ? 'on' : i < free ? 'take' : ''}"></i>`).join('')}<small>${free}<span class="mj-to">→</span><b>${left}</b>/${j.cap} free</small></span>`;
}
// Volume sliders: music, ambience (radio, rain, the street, the room tone), places (each floor's and hub's loop, a
// virus family's idle in a fight: places.mjs), effects.
export const volumesOf = (s) => ({ master: 0.8, music: 0.8, radio: 0.8, ambience: 0.8, places: 0.8, sfx: 0.8, ...(s.settings?.volume || {}) });
// What plays: each bus at its slider, 0 while its mute key is off (Ambience, Places and Effects keep theirs in
// settings.mute; Master, Music and Radio are the Sound, Music and Radio switches).
export const heardVolumes = (s) => { const v = volumesOf(s), m = s.settings?.mute || {}; for (const k of ['ambience', 'places', 'sfx']) if (m[k]) v[k] = 0; return v; };
// A bus's mute key (the *One card*): a speaker, struck through when off.
const SPK = '<svg class="glyph" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 6h2.5l3.5-3v10L5 10H2.5z"/><path class="w" d="M11 5.5a3.5 3.5 0 0 1 0 5M12.8 3.8a6 6 0 0 1 0 8.4"/><path class="x" d="M11 6l4 4M15 6l-4 4"/></svg>';
export const muteOn = (s, id) => (id === 'master' ? !!s.settings.sound : id === 'music' ? s.settings.music !== false : id === 'radio' ? s.settings.radio !== false : !s.settings.mute?.[id]);
// The Sound card (the *One card*): Master on top over a hairline, then each bus, a mute key on each row.
function volumeCard(s) {
  const v = volumesOf(s), master = !!s.settings.sound;
  const key = (id, name) => `<button type="button" class="vol-mute" data-mute="${id}" aria-pressed="${muteOn(s, id)}" aria-label="${name} ${muteOn(s, id) ? 'on' : 'off'}"${tipAttrs(`${name}: on or off.`, 'Setting')}>${SPK}</button>`;
  const row = (id, label, tip) => `<div class="vol-row${id === 'master' ? ' master' : ''}${muteOn(s, id) ? '' : ' off'}"${tipAttrs(tip, 'Setting')}>${key(id, label)}<label class="vol-slide"><span class="vol-name">${label}</span><input type="range" min="0" max="100" step="1" value="${Math.round(v[id] * 100)}" data-volume="${id}" aria-label="${label} volume"><b class="vol-val" data-volume-val="${id}">${Math.round(v[id] * 100)}</b></label></div>`;
  return `<section class="card vol-card${master ? '' : ' muted'}"><h2>Sound</h2>
    ${row('master', 'Master', 'Master: Sets the volume of everything the game plays.')}${row('music', 'Music', 'Music: The soundtrack and the fight themes.')}${row('radio', 'Radio', 'Radio: Stray transmissions in the static, LANTERN\'s broadcasts and Tune\'s station.')}${row('ambience', 'Ambience', 'Ambience: Rain, thunder, the street, the window and the room tone.')}${row('places', 'Places', 'Places: The sound of each floor and hub, and a virus family\'s hum under a fight.')}${row('sfx', 'Effects', 'Effects: Hits, keys, alerts and every other sound the game plays.')}</section>`;
}
// Cues (routines.mjs CUES): while your program plays, the ways a cue reaches you. Each key is one.
export const cuesOf = (s) => ({ sound: true, flash: true, buzz: true, ...(s.settings?.cues || {}) });
const CUE_GLYPH = {
  sound: '<svg class="glyph" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 6h2.5l3.5-3v10L5 10H2.5z"/><path d="M11 5.5a3.5 3.5 0 0 1 0 5"/></svg>',
  flash: '<svg class="glyph" viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="2" width="12" height="12" rx="1"/><path d="M2 5h12M5 2v12" opacity=".5"/></svg>',
  buzz: '<svg class="glyph" viewBox="0 0 16 16" aria-hidden="true"><rect x="5" y="2.5" width="6" height="11" rx="1.2"/><path d="M2.5 5.5v5M13.5 5.5v5"/></svg>',
};
function cueKeys(s) {
  const c = cuesOf(s), tips = { sound: 'Sound: A cue plays its voice.', flash: 'Flash: A cue glints the screen\'s edge. Red means a tell or low Integrity, and amber means a drop.', buzz: 'Buzz: A cue vibrates the phone.\n▸ Android phones only.' };
  return `<div class="set-cues"${tipAttrs('Cues: While your program plays, a cue asks you to look back when a tell lands, Integrity falls under its line, or a rare item drops. Each key is one way it reaches you.', 'Setting')}><span class="set-name">Cues</span><span class="keys">${['sound', 'flash', 'buzz'].map((k) => `<button type="button" class="set-key" data-cue-key="${k}" aria-pressed="${c[k]}"${tipAttrs(tips[k], 'Cue')}>${CUE_GLYPH[k]}${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</span></div>`;
}

function paceCard(s) {
  const p = paceOf(s);
  const line = p.perHour == null ? `Not enough play yet: ${p.kills} ${p.kills === 1 ? 'kill' : 'kills'} in ${Math.round(p.minutes)} min.` : `<b>${p.perHour}</b> kills an hour (${p.kills} in ${p.minutes >= 90 ? (p.minutes / 60).toFixed(1) + ' h' : Math.round(p.minutes) + ' min'} of play).`;
  return `<section class="card"><h2>Pace</h2><p class="svc-line" title="Counts time while the game is open and you've used it in the last 2 minutes. Loot targets assume ${LOOT.killsPerHour} kills an hour.">${line}</p></section>`;
}

// The Settings page (nav id 'system'): the player's options, and with ?dev a Dev tab (co-op, pace, the sound test, the
// wire, fight reports, the log).
const systemTabs = (tab, dev) => dev ? `<nav class="ltabs sys-tabs" role="tablist" aria-label="Settings">${[['settings', 'Settings'], ['dev', 'Dev']].map(([k, l]) => `<button type="button" role="tab" data-stab="${k}" aria-selected="${tab === k}">${l}</button>`).join('')}</nav>` : '';
// The Rig page: Achievements (achievements-view.mjs), and what they unlock for your machine: Casing (casing-view.mjs:
// the monitor's color, plate and stickers), Terminal (terminal-view.mjs: the boot, the prompt and the cursor) and
// House (house-view.mjs: your house and its furniture).
export const RIG_TABS = [['achievements', 'Achievements'], ['casing', 'Casing'], ['terminal', 'Terminal'], ['house', 'House']];
const rigTabs = (s, tab) => `<nav class="ltabs sys-tabs" role="tablist" aria-label="Rig">${RIG_TABS.map(([k, l]) => `<button type="button" role="tab" data-rtab="${k}" aria-selected="${tab === k}">${esc(l)}${k === 'achievements' ? `<small class="sys-pts">${glyph('medal')}${pointsOf(s)}</small>` : ''}${rigNew(s, k) ? `<i class="mk-dot" title="${rigNew(s, k)} new."></i>` : ''}</button>`).join('')}</nav>`;
export function rigMarkup(s, { tab = 'achievements', ach = {}, house = {}, casing = 'color' } = {}) {
  if (tab === 'house') return rigTabs(s, tab) + housePageMarkup(s, house);
  if (tab === 'casing') return rigTabs(s, tab) + casingPageMarkup(s, { sec: casing });
  if (tab === 'terminal') return rigTabs(s, tab) + terminalPageMarkup(s);
  return rigTabs(s, 'achievements') + achievementsMarkup(s, ach);
}
// Developer tools: not part of the game, so only with ?dev.
function devMarkup(s, coop) {
  const co = coop ? '<section class="card coop-card"><h2>Co-op</h2><p>Play a run with another player. Your game runs the world, theirs sends their character. Prototype.</p><div class="row"><button type="button" class="btn" data-run="coop">Open Co-op</button></div></section>' : '';
  return `<div class="page-grid"><div style="display:grid;gap:12px">${co}${paceCard(s)}
    <section class="card"><h2>Sound test</h2><div class="row sound-test"><button type="button" class="btn" data-run="radio test" ${s.settings.sound ? '' : 'disabled'}>Radio</button>${[['hit', 'Hit'], ['break', 'Break'], ['hurt', 'Hurt'], ['unlock', 'Unlock'], ['pickup', 'Pickup'], ['good', 'Good news'], ['win', 'Win'], ['bosswin', 'Boss down'], ['levelup', 'Level'], ['chit', 'Armor ◆'], ['patch', 'Patch'], ['interrupt', 'Interrupt'], ['nope', 'Refused'], ['prewarn', 'Warning'], ['daemon', 'Daemon'], ['channel', 'Channel change'], ['jackin', 'Connect'], ['hangup', 'Hang up'], ['lose', 'Crash'], ['mark', 'Mark'], ['burn', 'Burn'], ['helper', 'Helper'], ['shield', 'Shield'], ['buff', 'Buff']].map(([id, name]) => `<button type="button" class="btn" data-sound="${id}">${name}</button>`).join('')}</div></section>
    <section class="card"><h2>Wire</h2><div class="ticker"><span>${(TICKER.map(esc).join('  //  ') + '  //  ').repeat(2)}</span></div></section>
    <section class="card"><h2>Fight reports</h2>${s.reports.length ? `<details><summary>${s.reports.length} report(s)</summary><pre>${esc(JSON.stringify(s.reports.slice(-5), null, 1))}</pre></details>` : '<p>None yet.</p>'}</section></div>
    <section class="card"><h2>Log</h2><ol class="fulllog">${s.logs.slice(-300).map((e) => `<li>c${e.cycle} · ${esc(e.message)}</li>`).join('')}</ol></section></div>`;
}
// The Settings page's controls: a slider for a setting with steps, a checkbox for one that is on or off. Each says
// what it does in its tooltip (WoW's grammar: name, kind, what it does, the answer muted).
const tipAttrs = (tip, kind) => (tip ? ` title="${esc(tip)}"` : '') + (kind ? ` data-tt-kind="${esc(kind)}"` : '');
// opts: [[value, label], ...] from least to most; run: the command, the value after it (app.js runs it on change).
function slideRow(run, name, opts, cur, { tip = '', kind = '' } = {}) {
  const i = Math.max(0, opts.findIndex(([v]) => String(v) === String(cur)));
  return `<label class="set-slide"${tipAttrs(tip, kind)}><span class="set-name">${name}</span><span class="set-rail">${'<i></i>'.repeat(opts.length)}<input type="range" min="0" max="${opts.length - 1}" step="1" value="${i}" data-slide="${esc(run)}" data-opts="${esc(opts.map(([v]) => v).join(' '))}" data-labels="${esc(opts.map(([, l]) => l).join('|'))}" aria-label="${esc(name)}"></span><b class="set-val">${esc(opts[i][1])}</b></label>`;
}
// attr: the input's own action (data-run="…" or data-toggle="…").
const checkRow = (attr, name, on, { tip = '', kind = '', disabled = false } = {}) => `<label class="set-check${disabled ? ' off' : ''}"${tipAttrs(tip, kind)}><input type="checkbox" ${attr} ${on ? 'checked' : ''} ${disabled ? 'disabled' : ''}><span>${name}</span></label>`;
const LOOKS = 'Graphics · costs speed';
function graphicsCard(s, phone) {
  const g = GX.graphicsOf(s), on = GX.presetOf(s, phone), plain = s.settings.shell === 'plain', lvl = sfxLevel(s);
  const presetTip = { auto: `Auto: Your device's preset, ${GX.PRESET_NAMES[GX.autoPreset(phone)]} on this one.\n▸ A phone plays Balanced, a desktop Quality.`, quality: 'Quality: Every row at its full look.', balanced: 'Balanced: The virus drawn slower, a part breaking into fewer bits, a steady tether.\n▸ A phone runs smoother with it.', performance: 'Performance: The virus still, nothing ambient moving, a part fading out, chip effects in Now only, subtle screen effects.\n▸ For a slow phone.' };
  const presets = ['auto', 'quality', 'balanced', 'performance'].map((k) => `<button type="button" class="${on === k ? 'on' : ''}" data-run="graphics ${k}" aria-pressed="${on === k}"${tipAttrs(presetTip[k], 'Graphics preset')}>${GX.PRESET_NAMES[k]}${k === 'auto' ? ` <small>${GX.PRESET_NAMES[GX.autoPreset(phone)]}</small>` : ''}</button>`).join('');
  const fxOff = (id) => !!s.settings.screenFxOff?.[id];
  const fxTip = { signal: 'Low Integrity: The screen\'s edges warm as your Integrity falls under half, and pulse under a quarter.', hits: 'Hits: A big hit on you tears the backdrop.', crits: 'Crits: A crit tears the virus picture.', floor: 'Floor colour: Each floor paints the screen in its own palette.', lamps: 'Status lights: The casing\'s lamps show the gate, HOME, the net and your daemons.' };
  return `<section class="card gx-card"><h2>Graphics${on === 'custom' ? ' <small>Custom</small>' : ''}</h2>
    <div class="gx-seg" role="group" aria-label="Graphics preset">${presets}</div>
    <h3 class="gx-sub">Looks that cost speed</h3>
    ${slideRow('graphics virus', 'Virus picture', [['still', 'Still'], ['slow', 'Slow'], ['full', 'Full']], g.virus, { tip: 'Virus picture: Draws the virus in a fight at 25 frames a second (Full), 8 (Slow), or as a still picture (Still). On a phone it is a small icon, and Slow looks the same there.', kind: LOOKS })}
    ${slideRow('graphics dissolve', 'Part dissolve', [['fade', 'Fade'], ['fewer', 'Fewer'], ['all', 'All bits']], g.dissolve, { tip: 'Part dissolve: A broken part flies apart in all its 1s and 0s, in a third of them (Fewer), or fades out.', kind: LOOKS })}
    ${slideRow('screen fx', 'Screen effects', SFX.levels.map((l) => [l, l[0].toUpperCase() + l.slice(1)]), lvl, { tip: 'Screen effects: Light round the game and motion in a fight.\n▸ Off: numbers and bars. Subtle, Medium: who did what. Bold: bursts, sparks and flashes.', kind: LOOKS })}
    <div class="set-checks">
      ${checkRow(`data-run="graphics ambient ${g.ambient ? 'off' : 'on'}"`, 'Ambient motion', g.ambient, { tip: 'Ambient motion: The map\'s pulses and files, the rooms\' bits and links, the backdrop\'s drift and the screen\'s roll.\n▸ Off, they hold still.', kind: LOOKS })}
      ${checkRow(`data-run="graphics chips ${g.chips ? 'off' : 'on'}"`, 'Effects a cycle early', g.chips, { tip: 'Effects a cycle early: A themed part\'s chips play its effect faintly a cycle ahead, as well as in Now.', kind: LOOKS })}
      ${checkRow(`data-run="graphics tether ${g.tether ? 'off' : 'on'}"`, 'Tether glow pulses', g.tether, { tip: 'Tether glow pulses: A tether\'s glow swells and fades.\n▸ Off, it glows steady.', kind: LOOKS })}
      ${checkRow(`data-run="graphics brews ${g.brews ? 'off' : 'on'}"`, 'Brews', g.brews, { tip: 'Brews: An armed skill\'s key plays its brew until you fire it.\n▸ Off, the key just lights.', kind: LOOKS })}
    </div>
    <h3 class="gx-sub">Screen</h3>
    <div class="set-checks">
      ${checkRow('data-toggle="motion"', 'Motion', !!s.settings.motion, { tip: 'Motion: Everything that moves. Off, the game holds still, whatever the rows above say.', kind: 'Setting' })}
      ${checkRow(`data-run="flashing ${s.settings.flashing === false ? 'on' : 'off'}"`, 'Flashing', s.settings.flashing !== false, { tip: 'Flashing: NO CARRIER\'s strobe, the window\'s lightning and a big hit\'s tear.\n▸ Off, each fades in and out once. Motion is untouched.', kind: 'Setting' })}
      ${checkRow('data-run="shell toggle"', 'CRT effects', !plain, { tip: 'CRT effects: The CRT screen, the boot sequence, the status line and the glitches when you\'re hit.', kind: 'Setting' })}
      ${phone ? '' : checkRow(`data-run="casing ${s.settings.casing === false ? 'on' : 'off'}"`, 'Casing', s.settings.casing !== false, { tip: 'Casing: The monitor around the screen, on wide screens.', kind: 'Setting', disabled: plain })}
      ${phone ? '' : checkRow(`data-run="window ${s.settings.window === false ? 'on' : 'off'}"`, 'Window', s.settings.window !== false, { tip: 'Window: The city outside, beside the monitor.', kind: 'Setting', disabled: plain || s.settings.casing === false })}
      ${((g2) => checkRow(`data-run="grain ${g2 ? 'off' : 'on'}"`, 'Grain', g2, { tip: 'Grain: Film grain moving over the screen.\n▸ It starts off on a phone.', kind: 'Setting', disabled: plain }))(s.settings.grain ?? !phone)}
      ${Object.entries(SFX.effects).map(([id, name]) => checkRow(`data-run="screen fx ${id} ${fxOff(id) ? 'on' : 'off'}"`, name, !fxOff(id), { tip: fxTip[id], kind: 'Screen effect', disabled: plain || lvl === 'off' })).join('')}
    </div>
    <div class="row"><button type="button" class="btn" data-run="shell boot" ${plain ? 'disabled' : ''}${tipAttrs('Reboot screen: Plays the boot sequence again.', 'Screen')}>Reboot screen</button></div></section>`;
}
function optionsCard(s, phone = false) {
  const avail = UI.ROOM.avail, set = s.settings.uiScale ?? 1, top = UI.maxScale(avail);
  const scales = [['auto', `Auto ${Math.round(UI.scaleFor('auto', avail) * 100)}%`], ...UI.STEPS.map((z) => [Math.round(z * 100), `${Math.round(z * 100)}%`])];
  const cur = set === 'auto' ? 'auto' : Math.round(UI.scaleFor(set, avail) * 100);
  const fit = scales.reduce((n, [v], i) => (v === 'auto' || v / 100 <= top + 1e-9 ? i : n), 0); // past it, the layout narrows to grow
  const scale = slideRow('ui scale', 'UI scale', scales, cur, { tip: 'UI scale: The screen drawn larger or smaller. Auto sizes it to your screen.\n▸ Past the dashes the screen takes a narrower layout to grow, as it would in a smaller window.', kind: 'Setting' })
    .replace('<label class="set-slide"', `<label class="set-slide set-scale" style="--fit:calc(7px + ${(fit / (scales.length - 1)).toFixed(3)} * (100% - 14px))"`);
  return `<section class="card settings-card"><h2>Options</h2>
    ${slideRow('speed', 'Speed', [['relaxed', 'Relaxed 12s'], ['normal', 'Normal 8s'], ['fast', 'Fast 5s']], s.settings.speed || 'normal', { tip: 'Speed: Sets how long a fight\'s cycle lasts.\nFight rules count cycles, so a fight plays the same at any speed. The world\'s clocks (invasions, sites, the market, the retainer) run in real time.\n▸ Faster fights fit more of them into each clock.', kind: 'Setting' })}
    ${scale}${cueKeys(s)}
    <div class="set-checks">
      ${!phone ? '' : checkRow('data-toggle="haptics"', 'Vibrate', !!s.settings.haptics, { tip: 'Vibrate: The phone buzzes on hits.\n▸ Android phones only.', kind: 'Setting' })}
      ${checkRow(`data-run="tips ${s.settings.tips === false ? 'on' : 'off'}"`, 'Tips', s.settings.tips !== false, { tip: 'Tips: wick\'s tips the first time you meet something new.', kind: 'Setting' })}
      ${checkRow(`data-run="channel ${s.settings.channel === false ? 'on' : 'off'}"`, '#net', s.settings.channel !== false, { tip: '#net: The channel\'s latest line over the prompt.', kind: 'Setting' })}
    </div>
    <div class="row"><button type="button" class="btn" data-run="tips replay"${tipAttrs('Replay tips: Every tip you have seen shows again, the next time you meet its thing.', 'Setting')}>Replay tips</button></div></section>`;
}
// The save: a file out and back in (backup.mjs), Feedback (a report and the Discord), the demo's telemetry, a new game.
// A strip across the top of the page, so Export, Import and Feedback show on any screen.
// importing: a save read from a file, waiting for yes ({ who: { handle, level, cls } }).
function saveCard(s, importing) {
  const ask = importing ? `<p class="svc-line">Replace this game with <b>${esc(importing.who.handle)}</b> · Lv ${importing.who.level} ${esc(importing.who.cls)}?</p>
    <div class="row"><button type="button" class="btn primary" data-backup="load">Load it</button><button type="button" class="btn" data-backup="cancel">Cancel</button></div>` : '';
  const tm = DEMO && LINKS.telemetry ? `<div class="set-checks">${checkRow('data-backup="telemetry"', 'Share play data', s.telemetry?.on === true, { tip: PLAY_DATA_TIP, kind: 'Setting' })}</div>` : '';
  return `<section class="card save-card save-strip"><div class="save-bar"><h2>Save <small class="save-ver">${esc(version())}</small></h2><button type="button" class="btn" data-backup="export"${tipAttrs('Export save: Download your save as a file, to keep or to carry into the full game.', 'Save')}>Export save</button><button type="button" class="btn" data-backup="import"${tipAttrs('Import save: Load a save from a file. It replaces this game.', 'Save')}>Import save</button><button type="button" class="btn" data-backup="feedback"${tipAttrs('Feedback: Download a report (this build, your screen, the last log lines and your save) and open the Discord to send it.', 'Help')}>Feedback</button><button type="button" class="btn" data-run="stuck"${tipAttrs('Unstick: Saves, clears a stuck screen or server, and reloads onto the map. Your progress stays.\n▸ Or type stuck.', 'Help')}>Unstick</button><button type="button" class="btn save-reset" data-run="reset game"${tipAttrs('Reset game: Wipes your save and starts a new game. Your settings stay.\n▸ Press it twice within 10 seconds. Export your save first to keep it.', 'Save')}>Reset game</button></div>
    ${ask}${tm}</section>`;
}
export function systemMarkup(s, { coop = false, dev = false, tab = 'settings', phone = false, importing = null } = {}) {
  if (tab !== 'dev' || !dev) tab = 'settings';
  const head = systemTabs(tab, dev);
  if (tab === 'dev') return head + devMarkup(s, coop);
  return `${head}<div class="page-grid settings-page">${saveCard(s, importing)}<div style="display:grid;gap:12px;align-content:start">${volumeCard(s)}${optionsCard(s, phone)}</div>
    <div style="display:grid;gap:12px;align-content:start">${graphicsCard(s, phone)}</div></div>`;
}

// What a won fight gave you, as rows for the card over the virus picture.
// events: everything from the fight (loot from breaks) through the victory batch.
// Each row: { text (one line, for tests and screen readers), label, qty, kind, pack, rarity, sub }.
// A won fight's batch for its spoils card: from the victory line on, and what dropped before it in the same batch (a
// boss's sure item and a jackpot come out before the victory line: combat.mjs finish).
export const wonBatch = (events, won) => events.filter((e) => e.id >= won.id || ['loot', 'drop', 'collected', 'mastery'].includes(e.type) || e.held);
export function spoilsOf(events) {
  const out = [];
  const add = (label, qty, kind, extra = {}) => out.push({ label, qty, kind, pack: false, ...extra, text: extra.text || (qty ? `${qty} ${label}` : label) });
  const masteryRows = [], catchRows = [], oddsRows = []; // an ability's next tier: the card's last rows; a daemon caught: its first
  const loot = events.filter((e) => e.type === 'loot');
  const comps = loot.reduce((n, e) => n + (e.credits ? 0 : e.harvest || 1), 0); // a break's one, a Harvester's or an elite's more (a Payload Box is credits)
  if (comps) add('Components', String(comps), 'loot', { text: `${comps} components` });
  // Mapped (floorplan.mjs mapped): its lump and its credits lead the card as rows of their own (the picked *Held row*).
  const mappedXp = (e) => e.type === 'xp' && / · .+ Mapped\.$/.test(e.message || '');
  for (const e of events) if (mappedXp(e)) add(`${e.message.match(/ · (.+) Mapped\.$/)[1]} Mapped`, `+${e.amount} XP`, 'fast', { sico: 'xp', text: `Mapped +${e.amount} XP` });
  for (const e of events) if (e.type === 'info' && e.credits && /^Mapped: /.test(e.message || '')) add('Credits', `+${e.credits}`, 'credits', { text: `+${e.credits} credits` });
  const xp = events.filter((e) => e.type === 'xp' && !mappedXp(e)).reduce((n, e) => n + e.amount, 0);
  if (xp) add('XP', `+${xp}`, 'xp', { text: `+${xp} XP`, ledger: xpLedger(events.filter((e) => !mappedXp(e)), xp) });
  for (const e of events) {
    if (e.type === 'level-up') add(`Level ${e.level}`, '', 'level', e.unlocked?.length ? { sub: 'New skill unlocked' } : {});
    else if (e.type === 'server-level') add(`Server level ${e.level}`, '', 'level');
    else if (e.type === 'code' && e.gains) for (const [m, n] of Object.entries(e.gains)) add(MATERIALS[m]?.name || m, `+${n}`, m === 'exploit' ? 'exploit' : 'code', { pack: !!e.pack, text: `+${n} ${MATERIALS[m]?.name || m}` });
    else if (e.type === 'drop' && e.daemon && DAEMONS[e.daemon]) {
      // A daemon from an invasion: its name and level, and its line (or that it scrapped for code, a row of its own).
      // The picked *Faces*: it leads the card, its face in a frame, ▲ what it brings over yours (its number at your level).
      if (!e.scrap) catchRows.push({ label: DAEMONS[e.daemon].name, lv: e.level, qty: '', kind: 'daemon', catch: true, face: spriteHtml(e.daemon, { size: 4, cls: 'still' }), up: e.had ? [daemonN(e.daemon, e.had), daemonN(e.daemon, e.level)] : null, sub: daemonText(e.daemon, e.level), title: `${DAEMONS[e.daemon].name} lv ${e.level}, daemon. ${daemonText(e.daemon, e.level)}${e.had ? ` It replaces yours (lv ${e.had}).` : ''}`, text: `Daemon: ${DAEMONS[e.daemon].name} lv ${e.level}` });
    } else if (e.type === 'drop') {
      const what = e.item ? itemLabel(e.item) : 'Drop';
      const kind = e.item ? 'item' : what === 'Daemon' ? 'daemon' : 'item';
      add(what, '', kind, { pack: !!e.pack, rarity: e.item ? shownRarity(e.item) : undefined, sub: e.item ? statLine(e.item.stats) : '', ...(e.over ? { over: true } : {}) }); // over: it waits in the overflow (combat.mjs addItem)
    } else if (e.type === 'lead') {
      // Say where the trace leads: the server that sent this family, an unknown server, or a hub.
      const m = e.message.match(/(\w+) lead \+(\d+)% \((\d+)%\)/), h = e.message.match(/Unknown (\w+) server past ([^:]+): (\d+)%/), f = e.message.match(/(\S+(?: \S+)?) hub trace (\d+)%/);
      if (m) add(`Trace to a ${m[1].toLowerCase()} server`, `+${m[2]}%`, 'lead', { text: `Trace to a ${m[1].toLowerCase()} server +${m[2]}%`, sub: 'At 100% you find the server that sent them', pct: Math.min(100, +m[3]), from: Math.max(0, +m[3] - +m[2]) });
      else if (h) add(`Trace to the unknown ${h[1]} server past ${h[2]}`, `${h[3]}%`, 'lead', { text: `Trace to the unknown ${h[1]} server past ${h[2]}: ${h[3]}%`, pct: Math.min(100, +h[3]) });
      else if (f) add(`Trace to the ${f[1]} hub`, `${f[2]}%`, 'lead', { text: `Trace to the ${f[1]} hub: ${f[2]}%`, pct: Math.min(100, +f[2]) });
    }
    else if (e.type === 'spoil') add(e.label, e.qty, e.kind, { pack: !!e.pack, sub: e.sub || '' }); // a rival's pack (rivals.mjs)
    else if (e.type === 'collected') add('New in collection', '', 'found', { text: `New in collection: ${e.message.replace(/^Collection: /, '')}` });
    else if (e.type === 'located') add(e.message.replace(/^[^:]*: /, 'Found ').replace(/\.$/, ''), '', 'found');
    else if (e.type === 'contract-ready') { if (/is down\. Contract ready/.test(e.message || '')) add('Bounty target down', '', 'bounty', { sub: 'Deliver it from Mail' }); else add('Contract ready', '', 'found'); }
    else if (e.type === 'mastery' && ABILITIES[e.ability]) masteryRows.push({ label: e.message.split(':')[0], qty: ROMAN[e.tier] || String(e.tier), kind: 'mastery', ico: ABILITIES[e.ability].icon, from: 99, pct: 100, bar: 'up', title: `${e.message.split(':')[0]}: Mastery ${e.tier}. Its effect plays at tier ${e.tier}.${e.tier < 3 ? ` Tier ${e.tier + 1} at ${thresholdsOf(e.ability)[e.tier + 1]} uses.` : ''}`, text: e.message.replace(/\.$/, '') });
    // What it held back (the picked *Pity fill*): a row with the next kill's odds, the gain filling the bar.
    else if (e.type === 'info' && e.held) oddsRows.push({ label: e.held.name, qty: '', kind: 'odds', odds: e.held, sub: 'next kill', title: e.message, text: e.message });
    else if (e.type === 'outpost-held') {
      // A consortium bounty: its own row, with the flair it deserves.
      const b = String(e.message || '').match(/Bounty: \+(\d+) credits(?:, \+(\d+) ([^.]+))?/);
      if (b) add('Bounty', `+${b[1]}c`, 'bounty', { text: `Bounty +${b[1]} credits`, sub: b[2] ? `+${b[2]} ${b[3]}` : '' });
      else add('Outpost secured', '', 'found');
    }
  }
  out.unshift(...catchRows);
  out.push(...oddsRows, ...masteryRows);
  // The Warm cache's extra XP from this fight, held till you jack out (visit.mjs holdWarm; the xp events carry it).
  const held = events.reduce((n, e) => n + (e.type === 'xp' && e.warmHeld || 0), 0), stacks = Math.max(0, ...events.map((e) => e.warm || 0));
  if (held) out.push({ label: 'Warm cache', lv: null, n: stacks, held, qty: '', kind: 'held', sico: 'xp', title: `Warm cache\nVisit bonus\n${stacks} ${stacks === 1 ? 'stack' : 'stacks'} gave this fight ${held.toLocaleString('en-US')} more XP. It is held until you jack out.\n▸ A disconnect loses it.`, text: `Warm cache held +${held} XP` });
  return out;
}
// The XP row's *Ledger*: what its total is made of, the kill (or the deed) first, then each bonus by name; a loot roll
// a bonus added in amber; a crew's split. Empty when the total is all one thing.
const LEDGER = {
  'fast-kill': (e) => ({ k: 'fast', ico: 'clock', label: 'Fast kill', sub: `${e.cycles} cycles`, tip: 'Fast kill\nXP bonus\nBeat your own usual pace by a quarter and the kill pays a quarter more.' }),
  'hot-kill': () => ({ k: 'hot', ico: 'burn', label: 'Hot strain', tip: 'Hot strain\nXP bonus\nThe strain running hot pays half again, for four hours.' }),
  'orphan-xp': () => ({ k: 'orphan', ico: 'node', label: 'Orphan', tip: 'Orphan\nXP bonus\nWhile INIT’s table runs Full, an orphan’s kill pays more.' }),
  'read-xp': (e) => ({ k: 'read', ico: 'eye', label: `Read ${e.reads}`, roll: !!e.clean, tip: 'Read tells\nXP bonus\nEach tell you answer adds a tenth of the kill’s XP, up to four tenths. Read every tell and the loot rolls one extra time.' }),
  rested: () => ({ k: 'rested', ico: 'regen', label: 'Rested', tip: 'Rested\nXP bonus\nTime logged off banks XP that doubles your kills until it runs out.' }),
  'set-xp': (e) => { const who = String(e.message || '').split(':')[0].replace(/ \(\d\)$/, ''); return { k: 'set', ico: 'xp', label: who, sub: e.every ? 'every kill' : 'after a delivery', tip: `${who}\nSet bonus\n${e.every ? 'Every kill pays more XP.' : 'The kill after a delivered contract pays more XP.'}` }; },
  'objective-xp': (e) => ({ k: 'obj', ico: 'target', label: e.name || 'Objective', roll: e.rolls > 0, tip: `${e.name || 'Objective'}\nObjective\nMet, it pays half the kill’s XP again and rolls the loot once more.` }),
  fresh: (e) => ({ k: 'fresh', ico: 'signal', label: 'Fresh', sub: XP_KINDS[e.kind] || '', tip: 'Fresh\nXP bonus\nThe first XP of a kind in 20 minutes of play pays half again.' }),
};
export function xpLedger(events, total) {
  const lines = [];
  for (const e of events) {
    const why = e.type === 'xp' ? String(e.message || '').split(' · ')[1]?.replace(/\.$/, '') || '' : '';
    if (LEDGER[e.type]) lines.push({ ...LEDGER[e.type](e), n: e.amount });
    else if (e.type === 'xp' && / decoded$/.test(why)) lines.push({ k: 'decoded', ico: 'cipher', label: `Decoded: ${why.replace(/ decoded$/, '')}`, n: e.amount, tip: 'Decoded\nResearch\nA part you learn pays XP the first time.' });
    if (e.type === 'xp' && e.band) lines.push({ k: 'table', ico: 'table', label: 'Clear table', n: e.band, tip: 'Clear table\nINIT’s table · Clear band\nWhile the process table runs Clear, Break-ins and Intel pay up to a quarter more XP.' });
  }
  const split = events.find((e) => e.type === 'xp' && e.split)?.split;
  if (!lines.length && !split) return null;
  const main = events.filter((e) => e.type === 'xp' && !/ decoded\.?$/.test(e.message || '')).sort((a, b) => b.amount - a.amount)[0];
  const why = String(main?.message || '').split(' · ')[1]?.replace(/\.$/, '') || '';
  const base = { k: 'base', ico: main?.kill ? 'kill' : 'xp', label: main?.kill ? 'Kill' : why ? why[0].toUpperCase() + why.slice(1) : 'XP', n: Math.max(0, total - lines.reduce((n, l) => n + l.n, 0)), tip: '' };
  return [base, ...lines, ...(split ? [{ k: 'split', ico: 'run', label: `Split with ${split.with.join(', ') || 'your crew'}`, n: `${split.pct}%`, tip: `Split\nXP\nThe kill’s XP, split between you and your crew, with a tenth more for each extra member.\n▸ ${split.pct}% of a solo kill each.` }] : [])];
}
const TABLE_GLYPH = '<svg class="glyph x-gi" viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="2.5" width="12" height="11" rx="1"></rect><path d="M2 6h12M2 9.5h12M6.5 6v7.5"></path></svg>';
const ledgerMarkup = (lines) => `<ul class="x-led">${lines.map((l, j) => `<li class="x-li k-${l.k}" style="--j:${j}"${l.tip ? ` title="${esc(l.tip + (typeof l.n === 'number' ? `\n▸ +${l.n} XP.` : ''))}"` : ''}>${l.ico === 'table' ? TABLE_GLYPH : glyph(l.ico, 'x-gi')}<span class="x-l">${esc(l.label)}${l.sub ? ` <small>${esc(l.sub)}</small>` : ''}</span>${l.roll ? `<span class="x-roll" title="Loot roll\nBonus\nThe kill’s loot rolls once more.">${glyph('item', 'x-gi')}+1</span>` : ''}<b${l.k === 'split' ? ' class="m"' : ''}>${l.k === 'base' || l.k === 'split' ? '' : '+'}${typeof l.n === 'number' ? l.n.toLocaleString('en-US') : l.n}</b></li>`).join('')}</ul>`;

const SPOIL_ICON = {
  stop: '<rect x="4" y="4" width="8" height="8" rx="1" fill="currentColor" stroke="none"/>', // the auto jack-out's red row (away.mjs)
  xp: '<path d="M3 11l5-5 5 5M3 7l5-5 5 5"/>',
  code: '<path d="M6 3L2 8l4 5M10 3l4 5-4 5"/>',
  exploit: '<path d="M8 2l2 4 4 .5-3 3 .8 4.5L8 12l-3.8 2 .8-4.5-3-3L6 6z"/>',
  loot: '<path d="M3 5l5-3 5 3v6l-5 3-5-3zM3 5l5 3 5-3M8 8v6"/>',
  item: '<rect x="4" y="4" width="8" height="8" rx="1"/><path d="M6 2v2M10 2v2M6 12v2M10 12v2M2 6h2M2 10h2M12 6h2M12 10h2"/>',
  blueprint: '<rect x="2.5" y="2.5" width="11" height="11"/><path d="M2.5 6.5h11M6.5 2.5v11"/>',
  daemon: '<circle cx="8" cy="8" r="5"/><circle cx="8" cy="8" r="1.5"/>',
  lead: '<circle cx="8" cy="8" r="5"/><path d="M8 1v4M8 11v4M1 8h4M11 8h4"/>',
  found: '<path d="M3 8.5l3 3 7-7"/>',
  lost: '<path d="M4 4l8 8M12 4l-8 8"/>',
  time: '<circle cx="8" cy="8" r="6"/><path d="M8 4.5V8l2.5 1.5"/>',
  bounty: '<path d="M8 1.5l2 4.2 4.5.6-3.3 3.1.8 4.5L8 11.7l-4 2.2.8-4.5L1.5 6.3 6 5.7z"/><circle cx="8" cy="8" r="1.6"/>',
  level: '<path d="M8 1.5l1.9 4 4.4.5-3.3 3 .9 4.4L8 11.2 4.1 13.4l.9-4.4-3.3-3 4.4-.5z"/>',
  credits: '<ellipse cx="8" cy="5" rx="5" ry="2"/><path d="M3 5v6c0 1.1 2.2 2 5 2s5-.9 5-2V5M3 8c0 1.1 2.2 2 5 2s5-.9 5-2"/>',
  fast: '<path d="M9 1.5L3.5 9H8l-1 5.5L12.5 7H8z"/>',
  research: '<circle cx="8" cy="8" r="2"/><path d="M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8s-2.5 4.5-6.5 4.5S1.5 8 1.5 8z"/>', // a part researched (research.mjs researchRows): the eye
  score: '<rect x="2.5" y="2.5" width="11" height="11" rx="1"/><path d="M5 8.2l2 2 4-4.4"/>', // a puzzle room's board, how it went
  of: GLYPHS.tray, // the overflow (overflowRows)
};
// A drop's OVERFLOW tag on the spoils card: it waits (combat.mjs addItem), or will when the pack banks.
const OVER_TAG = 'Overflow: Your stash is full. This waits in your overflow, and Connect waits with it.\n▸ Make room at home to keep it.';
export const spIcon = (k) => `<svg class="sp-ico" viewBox="0 0 16 16" aria-hidden="true">${SPOIL_ICON[k === 'rep' ? 'found' : k] || SPOIL_ICON.item}</svg>`;
const spBar = (r) => `<span class="sp-bar ${r.bar || 'lead'}"><span class="sp-was" style="width:${r.from}%"></span><span class="sp-now" style="--from:${r.from}%;--to:${r.pct}%"></span></span>`; // a lead's under its name; another (bar: 'up') beside it
const spRow = (r, i) => r.repMove ? repRowMarkup(r, i) : `<li class="sp-row k-${r.kind}${r.rarity ? ' r-' + r.rarity : ''}${r.catch ? ' sp-catch' : ''}${r.best ? ' best' : ''}" style="--i:${i}${r.hold ? `;--hold:${r.hold}ms` : ''}${r.best ? `;--ph:${PILLAR[r.rank].h}px` : ''}${r.color ? `;--fc:${r.color}` : ''}${r.odds ? `;--odd:var(${r.odds.set ? '--r-set' : '--r-zeroday'})` : ''}"${r.title ? ` title="${esc(r.title)}"` : ''}>${r.best ? '<i class="pillar"></i><i class="wash"></i>' : ''}${r.face ? `<span class="sp-cface">${r.face}</span>` : r.ico ? `<span class="sp-aico" ${icon(r.ico)}></span>` : spIcon(r.sico || r.kind)}<span class="sp-lbl"><span class="sp-t"${r.lv || r.held ? '' : ` data-decode="${esc(r.label)}"`}>${esc(r.label)}${r.lv ? ` <em>lv ${r.lv}</em>` : ''}${r.held ? ` <em>×${r.to && r.to > r.n ? `<i>${r.n}→</i>${r.to}` : r.n}</em>` : ''}</span>${r.subHtml ? `<small>${r.subHtml}</small>` : r.sub ? `<small>${esc(r.sub)}</small>` : ''}${r.pct != null && !r.bar ? spBar(r) : ''}</span>${r.bar ? spBar(r) : ''}${r.over ? `<span class="of-tag" data-tt-kind="Stash ${STASH_CAP}/${STASH_CAP}" title="${esc(OVER_TAG)}">${glyph('tray')}overflow</span>` : r.pack ? '<span class="sp-pack">pack</span>' : ''}${r.odds ? `<span class="up">+${Number(Math.max(0, r.odds.now - r.odds.was).toPrecision(2))}</span><span class="cxg-odds"><i class="cxg-bar"><b class="was" style="width:${r.odds.was}%"></b><b class="gn" style="left:${r.odds.was}%;width:${Math.max(0, r.odds.now - r.odds.was)}%"></b></i><em>${r.odds.now}%</em></span>` : ''}${r.odds ? '' : r.held ? `<span class="held-q">${glyph('xp')}+${r.held.toLocaleString('en-US')}</span>` : r.up ? `<b class="sp-up">▲ <i>${r.up[0]}→</i>${r.up[1]}</b>` : `<b class="sp-qty">${r.qtyHtml ?? esc(r.qty)}</b>`}</li>${r.ledger ? `<li class="x-wrap">${ledgerMarkup(r.ledger)}</li>` : ''}`;

// The card itself. head: { name, level, family, cycles, damage, clean }. xp: { level, from, to } (0–1) or null.
// Drops by rarity (the picked *Pillar*): the best drop, yellow and up, lands last of the drops after a beat (hold, ms),
// and a pillar of its colour rises behind its row and fades (h, px: short for a yellow, tall for a unique or a set
// piece). Every row from it on waits the beat too.
export const PILLAR = { custom: { hold: 380, h: 90 }, zeroday: { hold: 560, h: 300 }, set: { hold: 560, h: 300 } };
const PILLAR_RANK = { custom: 2, zeroday: 3, indemnified: 3, set: 3 };
export function pillarOrder(rows) {
  const items = rows.filter((r) => r.kind === 'item' && PILLAR_RANK[r.rarity]);
  if (!items.length) return rows;
  const top = Math.max(...items.map((r) => PILLAR_RANK[r.rarity])), pick = items.find((r) => PILLAR_RANK[r.rarity] === top);
  const rank = pick.rarity === 'set' ? 'set' : top === 3 ? 'zeroday' : 'custom';
  const rest = rows.filter((r) => r !== pick), last = rest.reduce((n, r, i) => (r.kind === 'item' ? i : n), -1);
  const out = [...rest.slice(0, last + 1), { ...pick, best: true, rank }, ...rest.slice(last + 1)];
  const at = out.findIndex((r) => r.best);
  return out.map((r, i) => (i >= at ? { ...r, hold: PILLAR[rank].hold } : r));
}
export function spoilsMarkup(head, rows, xp, goLabel = 'Continue') {
  const icon = spIcon;
  const bar = (from, to, cls = '') => `<span class="sp-bar ${cls}"><span class="sp-was" style="width:${from * 100}%"></span><span class="sp-now" style="--from:${from * 100}%;--to:${to * 100}%"></span></span>`;
  const main = pillarOrder(rows.filter((r) => r.kind !== 'xp' && r.kind !== 'level'));
  const xpRow = rows.find((r) => r.kind === 'xp');
  const levels = rows.filter((r) => r.kind === 'level');
  return `<div class="sp-card" role="status" aria-label="${esc(rows.map((r) => r.text).join(', '))}">
    <i class="sp-corner tl"></i><i class="sp-corner tr"></i><i class="sp-corner bl"></i><i class="sp-corner br"></i>
    <header class="sp-head"><span class="sp-kicker">Neutralized</span><strong class="sp-name" data-decode="${esc(head.name)}">${esc(head.name)}</strong>
      <span class="sp-meta">Lv ${head.level} ${esc(head.family)} · ${head.cycles} cycles · ${head.clean ? '<em class="sp-clean">clean</em>' : `−${head.damage}`}</span></header>
    ${xpRow || levels.length ? `<div class="sp-xp" style="--i:0">${icon('xp')}<span class="sp-lbl">Lv ${xp?.level ?? ''}</span>${xp ? bar(xp.from, xp.to, levels.length ? 'up' : '') : ''}<b class="sp-qty">${xpRow ? esc(xpRow.qty) : ''} XP</b></div>${xpRow?.ledger ? ledgerMarkup(xpRow.ledger) : ''}` : ''}
    ${levels.map((r, i) => `<div class="sp-level" style="--i:${i + 1}">${icon('level')}<span>${esc(r.label)}</span>${r.sub ? `<small>${esc(r.sub)}</small>` : ''}</div>`).join('')}
    <ul class="sp-rows">${main.map((r, i) => spRow(r, i + 1 + levels.length)).join('')}</ul>
    <button type="button" class="sp-go" data-spoils-go style="--i:${main.length + levels.length + 1}${main.some((r) => r.best) ? `;--hold:${PILLAR[main.find((r) => r.best).rank].hold}ms` : ''}">${esc(goLabel)} <kbd>Enter</kbd></button></div>`;
}

// What a pull or a jack-out gave you, in the same card. kicker: 'Pulled' | 'Banked'.
// A pull is one row and goes away on its own; Banked waits for Enter.
// lead: a block over the rows (the Disconnected card's death recap, recap.mjs), as markup.
// The takeover card's receipt (receipts.mjs; the picked Stamps look): the trade in an inset mono block, five square stamps
// in a row (each its faction's mark, verb and pips toward its next part, in its colour), Later under them.
export function receiptLead(s, id) {
  const x = keptReceipts(s).find((k) => k.id === id);
  if (!x) return '';
  const stamp = (f) => {
    const n = tallyOf(s, f), piece = PIECES[f]?.name || 'its piece', S = STAMPS[f];
    const tip = `${S.verb}\n${FX[f].short} · Receipt\n${S.what}\n+${RECEIPT.rep} ${FX[f].short} rep · ${n}/${RECEIPT.perPart} toward ${piece}\n▸ Three receipts make one part.`;
    return `<button type="button" class="rc-stamp" style="--fc:${FX[f].color}" data-gain-cmd="receipt ${esc(x.id)} ${f}" title="${esc(tip)}">${glyph('f-' + f)}<b>${esc(S.verb)}</b><span class="rc-pips">${Array.from({ length: RECEIPT.perPart }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span></button>`;
  };
  return `<div class="rc-block"><span class="rc-id">${esc(x.id)}</span><span>${esc(x.payer)} → ${esc(x.payee)}</span>${x.what ? `<span class="rc-what">${esc(x.what)}</span>` : ''}<b class="rc-sum">${esc(sumText(x.sum))}</b><span>${esc(x.date)} · ${esc(x.c)}</span><span class="rc-wait">awaiting counterparty</span></div>
    <div class="rc-stamps">${STAMP_ORDER.map(stamp).join('')}</div>
    <button type="button" class="sp-go rc-later" data-gain-cmd="receipt later" title="Keep it in your files. Hand it in at your commission’s hub.">Later</button>`;
}
// Back from away (the picked *Card*): what the time away paid, row by row: Rested, the retainer with its hours as cells
// (lit as far as it built: it stops at 8 hours), each transfer that landed. e: the back event (invasion.mjs rest, with
// mail.mjs tickMail's credits, pays and periods); transfers: the batch's transfer-in events (market.mjs, their rows).
export function backRows(e, transfers = []) {
  const rows = [];
  if (e.rested) rows.push({ kind: 'xp', label: 'Rested', qty: `+${e.rested.toLocaleString('en-US')}`, sub: 'Kills pay double XP', title: 'Rested\nXP bonus\nTime logged off banks XP that doubles your kills until it runs out.', text: `Rested +${e.rested} XP` });
  if (e.credits) {
    const cells = Math.min(16, Math.max(1, Math.ceil((e.periods || e.pays || 1) / 2))), lit = Math.min(cells, Math.ceil((e.pays || 1) / 2)), F = FX[e.payer] || FX.halcyon;
    const bar = `<span class="bk-hours">${Array.from({ length: cells }, (_, i) => `<i class="${i < lit ? '' : 'off'}"></i>`).join('')}</span>${(e.periods || 0) > (e.pays || 0) ? 'max' : ''}`;
    rows.push({ kind: 'credits', label: `${F.short} retainer`, qty: `+${e.credits.toLocaleString('en-US')}`, subHtml: bar, title: `${F.short} retainer\nCommission\nPays every 30 minutes while you are away, for 8 hours at most.\n▸ ${e.pays} payments: ${(e.pays || 0) / 2} hours paid.`, text: `${F.short} retainer +${e.credits} credits` });
  }
  for (const t of transfers) if (t.row) rows.push(t.row);
  // An invader at HOME: the red last row, with what it has chipped so far (it chips only while you're logged on).
  const inv = e.invader;
  if (inv && rows.length) rows.push({ kind: 'home', sico: 'lost', label: `${inv.name} at HOME`, qty: inv.chipped ? `−${inv.chipped.toLocaleString('en-US')}` : '', text: `${inv.name} at HOME${inv.chipped ? `, −${inv.chipped} Integrity` : ''}`, title: `${inv.name}\nInvader at HOME\nIt chips your Integrity while you're logged on${inv.chipped ? `: −${inv.chipped.toLocaleString('en-US')} so far` : ''}.\n▸ Intercept it from the map.` });
  return rows;
}
// Banked's lead after a jack out (the picked *Bar and chips*): the spoils card's XP bar filling with the Warm cache's
// held XP, paid now, and its ladder under it. xp: { level, from, to } (0–1); n: its stacks.
export function warmPaidLead(xp, n, held) {
  const tip = `Warm cache\nVisit bonus\n${n} ${n === 1 ? 'room' : 'rooms'} on this visit held ${held.toLocaleString('en-US')} XP for your jack out.\n▸ Paid now.`;
  return `<div class="sp-xp" style="--i:0" title="${esc(tip)}">${spIcon('xp')}<span class="sp-lbl">Lv ${xp.level}</span><span class="sp-bar${xp.up ? ' up' : ''}"><span class="sp-was" style="width:${xp.from * 100}%"></span><span class="sp-now" style="--from:${xp.from * 100}%;--to:${xp.to * 100}%"></span></span><b class="sp-qty">+${held.toLocaleString('en-US')} XP</b></div><div class="sp-heldline warmtag" style="--i:0">${ladderHtml(n, 'mini-ladder', 7)}<span>Warm cache ×${n}</span></div>`;
}
export function gainMarkup(kicker, name, rows, go = true, lead = '') {
  return `<div class="sp-card gain-card" role="status" aria-label="${esc(kicker)}: ${esc(rows.map((r) => r.text).join(', ') || 'nothing')}">
    <i class="sp-corner tl"></i><i class="sp-corner tr"></i><i class="sp-corner bl"></i><i class="sp-corner br"></i>
    <header class="sp-head"><span class="sp-kicker">${esc(kicker)}</span>${name ? `<strong class="sp-name">${esc(name)}</strong>` : ''}</header>
    ${lead}
    <ul class="sp-rows">${rows.length ? rows.map((r, i) => spRow(r, i)).join('') : '<li class="sp-row k-none" style="--i:0"><span class="sp-lbl">—</span></li>'}</ul>
    ${go ? `<button type="button" class="sp-go" data-gain-go style="--i:${rows.length + 1}">Continue <kbd>Enter</kbd></button>` : ''}</div>`;
}

// Rep paid (the picked *Rows*): the giver's row, then a smaller row for each faction it moved, in that faction's colour,
// with its tier pips; a crossed tier names both tiers (▲ New on a tier up: the picked *At the hub*) and its pip turns.
// events: a batch's rep-up and rep-down (factions.mjs changeRep: faction, from, rep, tier, wasTier, ripple).
export function repRows(events) {
  const by = new Map();
  for (const e of events) if ((e.type === 'rep-up' || e.type === 'rep-down') && FX[e.faction]) {
    const m = by.get(e.faction);
    if (m) { m.b = e.rep; m.tb = e.tier; } else by.set(e.faction, { f: e.faction, a: e.from ?? e.rep, b: e.rep, ta: e.wasTier ?? e.tier, tb: e.tier, ripple: !!e.ripple });
  }
  const moves = [...by.values()].filter((m) => m.b !== m.a), giver = moves.find((m) => !m.ripple)?.f || moves[0]?.f;
  return moves.sort((x, y) => (y.f === giver) - (x.f === giver)).map((m) => {
    const F = FX[m.f], d = m.b - m.a, cross = m.ta !== m.tb, rel = m.f === giver ? 'Rep' : FX[giver]?.rivals?.includes(m.f) ? `${FX[giver].short}’s rival` : `${FX[giver]?.short || ''}’s ally`;
    const line = cross ? `Rep ${m.a} → ${m.b}. ${d > 0 ? 'Up' : 'Down'} to ${F.tiers[m.tb]}.` : `Rep ${m.a} → ${m.b}, ${F.tiers[m.tb]}.`;
    const ans = m.f === giver ? '' : FX[giver]?.rivals?.includes(m.f) ? '\n▸ Work for a faction costs half its rep with each rival.' : '\n▸ Work for a faction pays a quarter of its rep to each ally.';
    return { kind: 'rep', repMove: { ...m, giver: m.f === giver, cross, up: d > 0 }, label: F.short, qty: `${d > 0 ? '+' : '−'}${Math.abs(d)}`, color: F.color, title: `${F.name}\n${rel}\n${line}${ans}`, text: `${F.short} ${d > 0 ? '+' : '−'}${Math.abs(d)} rep${cross ? `, ${F.tiers[m.tb]}` : ''}` };
  });
}
const movePips = (m) => `<span class="rpips">${REP_TIERS.map((_, i) => `<i class="${i <= (m.cross ? m.ta : m.tb) ? 'on' : ''}${m.cross && i === (m.up ? m.tb : m.ta) ? ' turn' : ''}"></i>`).join('')}</span>`;
const repRowMarkup = (r, i) => { const m = r.repMove, T = FX[m.f].tiers; return `<li class="sp-row k-rep rr${m.giver ? '' : ' rip'}${m.cross ? ` cross ${m.up ? 'up' : 'down'}` : ''}" style="--i:${i};--fc:${r.color}" title="${esc(r.title)}">${glyph('f-' + m.f, 'sp-ico')}<span class="sp-lbl"><span class="sp-t">${esc(r.label)}${m.cross && m.up ? ' <em class="rr-new">▲ New</em>' : ''}</span>${m.cross ? `<small class="rr-tier">${esc(T[m.ta])} → <b>${esc(T[m.tb])}</b></small>` : ''}</span>${movePips(m)}<b class="sp-qty">${esc(r.qty)}</b></li>`; };
// "New" counts on the Loadout and Daemons tabs: what arrived since you last opened each.
// s.seen keeps what you've seen; a save from before badges starts with everything seen.
const NEW_TABS = {
  loadout: (s) => (s.stash || []).map((it) => it.id),
  daemons: (s) => Object.entries(s.daemonLv || {}).map(([id, v]) => `${id}:${v}`),
  skills: (s) => knownSkills(s, classOf(s)).map((id) => `${classOf(s)}:${id}`), // a level that unlocked a skill: shown on Loadout
  codex: (s) => codexEntries(s).filter((r) => r.known).map((r) => `${r.key}@${r.pct ?? 0}`), // an entry met, or a part of it decoded
};
export function newOn(s, tab) {
  if (!NEW_TABS[tab]) return 0;
  if (!s.seen) { s.seen = {}; for (const t of Object.keys(NEW_TABS)) s.seen[t] = NEW_TABS[t](s); }
  for (const t of Object.keys(NEW_TABS)) s.seen[t] ||= NEW_TABS[t](s); // a tab added later starts seen
  const seen = new Set(s.seen[tab] || []);
  return NEW_TABS[tab](s).filter((x) => !seen.has(x)).length;
}
// One mark for what's new (the picked *Dot*): what on a tab you haven't pointed at yet, and pointing at one.
export function freshOn(s, tab) { if (!NEW_TABS[tab]) return []; newOn(s, tab); const seen = new Set(s.seen[tab] || []); return NEW_TABS[tab](s).filter((x) => !seen.has(x)); }
export function seeOne(s, tab, key) { if (!NEW_TABS[tab]) return; newOn(s, tab); if (!s.seen[tab].includes(key)) s.seen[tab].push(key); }
export function sawTab(s, tab) {
  if (!NEW_TABS[tab]) return;
  newOn(s, tab);
  s.seen[tab] = NEW_TABS[tab](s);
}


// ---------- the sidebar: on every page, fights included ----------
// You (your health), your crew (live bars in a fight), then what this page is about: the map's
// selection, the virus you're fighting, or what needs you. Narrow screens and `sidebar off` hide it.
// On a run (out of a fight): where a crewmate is, whether they're linked to you, and what you can do.
// Off a run: a crewmate of yours (a hired runner, a sim) leaves on its × (crew kick); a guest or a co-op seat has none.
const kickMate = (s, name) => ((s.crewSim || []).some((x) => x.name === name) ? `<button type="button" class="pm-kick" data-run="crew kick ${esc(name)}" title="Take ${esc(name)} out of your crew" aria-label="Remove ${esc(name)}">×</button>` : '');
function runMate(s, name) {
  const c = s.run?.crew?.[name];
  if (!c) return '';
  const linkedYou = c.link === 'you', youFollow = s.run.linkedTo === name, here = c.cwd === s.run.cwd;
  const state = linkedYou ? '<span class="tag good pm-st" title="Linked: they move with you">with you</span>' : youFollow ? '<span class="tag you pm-st" title="You follow them">leading</span>' : '<span class="tag dim pm-st" title="On their own">solo</span>';
  const acts = [
    linkedYou ? `<button type="button" class="act" data-run="split ${esc(name)}" title="Let ${esc(name)} go their own way">Unlink</button>` : '',
    !linkedYou && !here ? `<button type="button" class="act" data-run="goto ${esc(name)}">Go to</button>` : '',
    !linkedYou && !youFollow ? `<button type="button" class="act" data-run="link ${esc(name)}">Link</button>` : '',
    youFollow ? `<button type="button" class="act" data-run="unlink" title="Stop following ${esc(name)}">Unlink</button>` : '',
  ].join('');
  return `<div class="pm-run"><span class="pm-where">${state}<code title="Where ${esc(name)} is">${esc(c.cwd)}</code></span><span class="pm-acts">${acts}</span></div><button type="button" class="pm-kick" data-run="crew kick ${esc(name)}" title="Take ${esc(name)} out of your crew" aria-label="Remove ${esc(name)}">×</button>`;
}
// The phone's fight HUD (docs/phone-plan.md P2): each crewmate's bar as a thin violet line under yours, the name and
// Integrity in its card.
export function crewLineMarkup(s) {
  const e = s.encounter, live = active(s) && e?.mode === 'run';
  const mates = matesOf(s);
  if (!mates.length) return '';
  return `<div class="ph-crew">${mates.map((m) => {
    const up = !live || !m.encounter || mateUp(m), sig = live && m.encounter ? m.run.integrity : mateSignal(s, m), pct = up ? Math.max(0, Math.min(100, (sig / m.run.max) * 100)) : 0;
    return `<span class="ph-mate${up ? '' : ' down'}" title="${esc(`${m.who}: ${ARCHETYPES[m.loadout.archetype].name}, Lv ${hackerLevel(m)}.\n${up ? `Integrity ${sig}/${m.run.max}.` : 'Down.'}`)}"><i style="width:${pct}%"></i></span>`;
  }).join('')}</div>`;
}
const CREW_PARTY = (s, mates, inFight, fc, actedWho) => `<div class="party">${mates.map((m) => {
        const live = inFight && m.encounter, up = !live || mateUp(m), sig = live ? m.run.integrity : mateSignal(s, m), pct = (sig / m.run.max) * 100, q = live ? m.encounter.queue : null;
        // What they mean to do this cycle: the skill (its verb's colour and icon) and the part.
        const a = q && ABILITIES[q.ability], tgt = q?.target && part(s, q.target);
        const intent = !live ? '' : !up ? '<div class="pm-intent dim">down</div>' : a ? `<div class="pm-intent verb-${a.verb}" title="${esc(a.help || a.short || '')}">${glyph(a.verb)}<b>${esc(a.name)}</b>${tgt ? `<span class="pm-at">→ ${esc(tgt.name)}</span>` : ''}${q.last ? '<small>last</small>' : ''}</div>` : '<div class="pm-intent dim">holding</div>';
        return `<div class="pmate${up ? '' : ' down'}${m.who === actedWho ? ' acting' : ''}" data-mate="${esc(m.who)}"><b>${esc(m.who)}</b><small class="pm-cls">${esc(subOf(m) ? SUBS[subOf(m)].name : ARCHETYPES[m.loadout.archetype].name)} <span class="pm-lv">Lv ${hackerLevel(m)}</span></small>${live && up && drawingFire(m) ? '<span class="tag hot pm-tag">drawing fire</span>' : ''}${live && up ? raidMarks(s, m).filter((x) => x.name !== 'Aggro' || !drawingFire(m)).map((x) => `<span class="tag ${x.kind} pm-tag" title="${esc(x.tip)}">${esc(x.name)}</span>`).join('') : ''}<span class="pbar"><span style="width:${pct}%"></span></span><small>${up ? `${sig}/${m.run.max}` : 'down'}</small>${intent}${!inFight ? runMate(s, m.who) || kickMate(s, m.who) : ''}</div>`;
      }).join('')}</div>`;
// The crew window (app.js floats it, draggable): the crew as they'll join you, live in a run fight
// (bars, who's down, what each means to do this cycle). Only there when you have a crew.
export function crewWindowMarkup(s, { preview = null, collapsed = false } = {}) {
  const mates = matesOf(s);
  if (!mates.length) return '';
  const inFight = active(s) && s.encounter.mode === 'run';
  const apart = s.run && Object.values(s.run.crew || {}).some((c) => c.link !== 'you');
  const foot = s.run && !inFight && Object.keys(s.run.crew || {}).length ? `<div class="cw-foot">${apart ? '<button type="button" class="act" data-run="regroup">Regroup</button>' : '<button type="button" class="act dim" data-run="split all">Split all</button>'}</div>` : '';
  return `<header class="cw-head"><b>${inFight ? 'Party' : 'Crew'}</b><small>${mates.length}/3</small><button type="button" class="cw-btn" data-cw-toggle title="${collapsed ? 'Expand' : 'Collapse'}">${collapsed ? '▸' : '▾'}</button></header>${collapsed ? '' : `<div class="cw-body sb-crew">${crewParty(s, preview)}${foot}</div>`}`;
}
function crewParty(s, preview) {
  const fighting = active(s), e = s.encounter;
  const mates = matesOf(s), inFight = fighting && e.mode === 'run';
  const fc = inFight ? forecast(s, preview) : null;
  const actedWho = inFight ? e.steps?.order?.[e.steps.next - 1] : null;
  return CREW_PARTY(s, mates, inFight, fc, actedWho);
}
export function sidebarMarkup(s, { module = 'map', mapSel = 'server', mapView = 'mine', preview = null } = {}) {
  const fighting = active(s), e = s.encounter;
  // The crew: live in a run fight, else as they'll join you.
  const mates = matesOf(s), inFight = fighting && e.mode === 'run';
  const fc = inFight ? forecast(s, preview) : null;
  const actedWho = inFight ? e.steps?.order?.[e.steps.next - 1] : null; // whose turn just played
  const crew = mates.length
    ? `<section class="sb-block sb-crew"><div class="sb-head"><b>${inFight ? 'Party' : 'Crew'}</b><small>${mates.length}/3</small></div>${CREW_PARTY(s, mates, inFight, fc, actedWho)}</section>`
    : `<section class="sb-block sb-crew solo"><div class="sb-head"><b>Crew</b><small>solo</small></div><button type="button" class="act dim" data-people-open title="Friends, consortium members and who's online">${glyph('run')}Find a crew</button></section>`;
  // What this page is about.
  let ctx = '';
  if (fighting && module === 'combat') {
    ctx = ''; // the HUD has the virus and your status
  } else if (module === 'map') {
    ctx = `<div class="sb-select">${mapSelection(s, mapSel, mapView)}</div>`;
  } else {
    const al = commsOf(s).filter((c) => !c.done && c.go).slice(0, 4);
    ctx = al.length ? `<section class="sb-block sb-alerts"><div class="sb-head"><b>Needs you</b><small>${al.length}</small></div><ul>${al.map((c) => `<li><button type="button" class="act" data-go="${esc(c.go)}" data-cid="${c.id}" title="${esc(c.text)}"><span class="k ${c.kind}">${c.card && EVENT_ICON[c.card] ? glyph(EVENT_ICON[c.card]) : ''}${esc(c.label)}${chainMk(c)}</span>${esc(c.text.length > 60 ? c.text.slice(0, 58) + '…' : c.text)}</button></li>`).join('')}</ul></section>` : '';
  }
  // No health block: Integrity lives on the top bar (and the HUD in a fight).
  return fighting && module === 'combat' ? crew : `${crew}${ctx}`;
}


// ---------- factions (factions.mjs) ----------
const fIcon = (f, cls = '') => `<span class="fmark-i ${cls}" style="--fc:${FX[f].color}" title="${esc(FX[f].name)}">${glyph('f-' + f)}</span>`;
// Rep as four pips, one a tier, lit to where you stand; the tier's name and the numbers in the tooltip.
export const repTip = (s, f) => { const t = repTier(s, f); return `${FX[f].name}\n${t.name}\nRep ${rep(s, f)} of 100${t.next != null ? `. ${FX[f].tiers[t.i + 1]} at ${t.next}.` : '.'} Contracts it posts and receipts you stamp for it raise it.`; };
export const repPips = (s, f, tip = true) => { const t = repTier(s, f); return `<span class="rpips" style="--fc:${FX[f].color}"${tip ? ` title="${esc(repTip(s, f))}"` : ''}>${REP_TIERS.map((_, i) => `<i class="${i <= t.i ? 'on' : ''}"></i>`).join('')}</span>`; };
export function repBar(s, f) { return `<div class="repbar" style="--fc:${FX[f].color}" title="${esc(repTip(s, f))}">${repPips(s, f, false)}</div>`; }
const relations = (f) => `<div class="frel">${FX[f].allies.length ? `<span class="frel-k">allies</span>${FX[f].allies.map((x) => fIcon(x)).join('')}` : ''}${FX[f].rivals.length ? `<span class="frel-k">rivals</span>${FX[f].rivals.map((x) => fIcon(x)).join('')}` : ''}</div>`;
function hubCard(s, f) {
  const F = FX[f], h = hubOf(s, f);
  return `<section class="card fcard" style="--fc:${F.color}"><h2>${F.kind === 'corp' ? 'Company' : 'Hacker crew'} · hub</h2><h1>${fIcon(f, 'big')}${esc(F.name)}</h1>
    <p class="svc-line">${esc(h.name)} · lv ${h.level}</p>${repBar(s, f)}${relations(f)}${shockOf(s, f) ? eventCard(s, shockOf(s, f)) : ''}
    <div class="row"><button type="button" class="btn primary" data-go="hub:${f}">Connect</button></div></section>`;
}
// The hub page: who they are, your rep, their shop, their work, their servers on your map.
// ---------- hub sessions ----------
// Connecting to a hub opens a session: who answers, one line from them, and a short menu. Each
// choice opens its own window; you never see the whole hub at once.
const VOICE = {
  halcyon: { who: 'concierge@halcyon', low: 'Welcome back, contractor. Keep your claim number ready.', mid: 'Good to see you, contractor. Your file is in order.', high: 'Preferred client. The clearing house is at your disposal.' },
  glassjaw: { who: '—@glassjaw', low: "Don't know you. Don't need to.", mid: 'You again. Good. Quiet work pays.', high: 'Inner circle. Whatever you need, it never happened.' },
  kestrel: { who: 'helpdesk@kestrel', low: 'Ticket opened. Estimated wait: forever.', mid: 'Ticket opened. Priority: client.', high: 'Key account. Routing you to a human. Kidding.' },
  lantern: { who: 'ops@lantern', low: "You're on the frequency. Listen first.", mid: 'Regular on the dial. What do you need?', high: "Integrity's strong. You're one of us." },
  nullchoir: { who: 'vesper@nullchoir', low: 'Outsider. Corporate smell on you. Make it quick.', mid: "Fellow. The choir's listening.", high: 'Cantor. Sing and we follow.' },
};
const MARK = {
  halcyon: ['  .-""""-.  ', ' /  |  |  \\ ', ' \\  |--|  / ', "  '-.__.-'  "],
  glassjaw: [' \\  /\\  /  ', '  \\/  \\/   ', '  /\\  /\\   ', ' /  \\/  \\  '],
  kestrel: [' __      __ ', '   \\_  _/   ', '     \\/     ', '    (__)    '],
  lantern: ['    _||_    ', '   |    |   ', '   | () |   ', '   |____|   '],
  nullchoir: ['    .--.    ', '   / / \\    ', '  | / / |   ', '   \\/__/    '],
};
function greeting(s, f, now) {
  const V = VOICE[f], h = hubOf(s, f);
  const t = repTier(s, f).i;
  return { who: V.who, line: t >= 2 ? V.high : t >= 1 ? V.mid : V.low };
}
// What the session offers right now: [{ key, label, meta }]. Typed numbers pick from this.
export function hubOptions(s, f, now = Date.now()) {
  if (!FX[f] || !hubOf(s, f)) return [];
  const theirs = s.locations.filter((l) => l.faction === f).length, offers = mailOffers(s).filter((o) => (o.faction || 'halcyon') === f).length;
  const servers = { key: 'servers', label: 'Their servers', meta: `${theirs}` };
  const pst = pieceState(s, f), piece = pst && (pst.parts || pst.held || pst.found) ? [{ key: 'piece', label: 'Assemble', meta: partPips(pst, pst.ready ? 'ready' : '') }] : []; // its faction piece (faction-gear.mjs), once you hold a part or the piece: the parts are yours, whatever your rep
  const mine = commissionOf(s) === f, kept = keptReceipts(s).length;
  const comm = [{ key: 'commission', label: 'Commission', meta: mine ? '<span class="tag you">yours</span>' : `${glyph('credits')}${retainerWith(s, f)}` }, ...(mine && kept ? [{ key: 'receipts', label: 'Receipts', meta: `${kept}` }] : [])];
  return [
    { key: 'market', label: 'Market', meta: `⇄ ${Math.round(travelMs(s, f) / 60000)}m` },
    { key: 'shop', label: 'Shop', meta: `${s.tierNew?.[f] != null ? '<i class="new-dot" title="New: a rep tier opened more of its Shop."></i>' : ''}${f === 'halcyon' ? 'instant' : `${shopOf(s, f).shelf.filter((x) => !x.locked && !x.sold).length}`}` },
    { key: 'sell', label: 'Sell', meta: 'instant' },
    { key: 'work', label: 'Work', meta: `${offers}` },
    ...supplyOption(s, f),
    ...comm,
    ...piece,
    servers,
  ];
}
// The faction's piece (faction-gear.mjs) as a tile: its glyph (yours, or how it comes out at your level), its name, its
// parts as pips, its stats, and the button: Assemble with the parts in, Re-tune once you hold it. Its rule on hover.
function pieceMarkup(s, f) {
  const st = pieceState(s, f), u = UNIQUES[st.id], it = st.held || uniqueItem(u, st.level, seeded(7));
  const verb = st.held ? (st.current ? 'Re-tune' : `Re-tune to v${st.level}`) : 'Assemble';
  const why = st.current ? `Already at your level (${st.held.level})` : st.parts < st.need ? `${st.need - st.parts} more ${st.need - st.parts === 1 ? 'part' : 'parts'}: win feuds or stamp receipts for ${FX[f].short}` : busyOf(s);
  const stats = Object.entries(it.stats).filter(([k]) => STATS[k]).map(([k, v]) => `<span><b>+${fmtStat(k, v)}</b> ${esc(STATS[k].name)}</span>`).join('');
  return `<div class="piece-tile${st.found ? ' on' : ''}${st.ready ? ' ready' : ''}" style="--fc:${FX[f].color}">${glyphMarkup(it, 'lg')}<div class="piece-body"><b class="iname${st.found ? ' r-zeroday' : ''}" title="${esc(`${effectLine(it)} ${u.flavour || ''}`.trim())}">${esc(st.held ? itemLabel(st.held) : u.name)}</b><small>${esc(SLOTS[groupOf(it)]?.name || '')} · Lv ${it.level}</small>${partPips(st, 'lg')}<span class="piece-stats">${stats}${implicitRow(it)}</span></div>
    <button type="button" class="btn small${st.ready && !why ? ' primary' : ''}" data-command="hub assemble ${f}" ${st.ready && !why ? '' : `disabled title="${esc(why)}"`}>${esc(verb)}</button></div>`;
}
const busyOf = (s) => (active(s) ? 'Finish the fight first' : '');
// A hub's Shop (store.mjs), one shape for every hub, top to bottom: the shelf (its clock), the chase line on its tier
// rail, the tools, the codebases. Prices are credit icons; a locked thing shows the tier pips it needs, its tier on hover.
const tierPips = (f, need) => `<span class="rpips" style="--fc:${FX[f].color}" title="${esc(`For ${FX[f].tiers[need]} and up (${REP_TIERS[need]} rep).`)}">${REP_TIERS.map((_, i) => `<i class="${i <= need ? 'on' : ''}"></i>`).join('')}</span>`;
const credits = (n, list = 0) => `<span class="price"${list > n ? ` title="${esc(`Price\nShop\n${Number(n).toLocaleString('en-US')} credits. The list is ${Number(list).toLocaleString('en-US')}; your rep tier takes ${Math.round((1 - n / list) * 100)}% off.\n▸ Each tier above the first takes 5% more.`)}"` : ''}>${list > n ? `<s class="list">${Number(list).toLocaleString('en-US')}</s>` : ''}${glyph('credits')}${Number(n).toLocaleString('en-US')}</span>`;
// The list a Shop price came off (store.mjs cut: 5% a rep tier above the first), struck before it (the picked *Struck list*).
const listOf = (s, f, n) => { const i = repTier(s, f).i; return i ? Math.round(n / (1 - SHOP.discount * i) / 10) * 10 : 0; };
const buyBtn = (s, cmd, why) => `<button type="button" class="btn small${why ? '' : ' primary'}" data-command="${esc(cmd)}" ${why ? `disabled title="${esc(why)}"` : ''}>Buy</button>`;
const shortOf = (s, price) => (s.server.credits < price ? `It costs ${price} credits. You have ${s.server.credits}.` : '');
// A protocol's tile: its glyph, name in its rarity colour, kind and level, its three biggest stats (▲ ▼ against what its
// slot runs now) and implicit, then the price and Buy (Sold, or the pips it needs). The card on hover has the rest.
function shopTile(s, f, { it, ref, price, need, locked, sold, cmd, name, sell = false }) {
  const out = loadOut(s, it), vs = loadSlot(s, it) >= 0, why = sell ? '' : blockOf(s, price);
  const top = Object.entries(it.stats).filter(([k]) => STATS[k]).sort(([a, x], [b, y]) => Math.abs(y) / STATS[b].base - Math.abs(x) / STATS[a].base).slice(0, 3);
  const stats = top.map(([k, v]) => { const d = v - (out?.stats?.[k] || 0); return `<span class="silk-st${v < 0 ? ' neg' : ''}">${glyph(k)}<b>${v < 0 ? '−' : '+'}${fmtStat(k, Math.abs(v))}</b><span class="sr-only"> ${esc(STATS[k].name)}</span>${vs && Math.abs(d) > 1e-9 ? `<i class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '▲' : '▼'}</i>` : ''}</span>`; }).join('');
  const imp = it.implicit && IMPLICITS[it.implicit] ? `<span class="shop-imp" style="--fc:${FX[it.implicit].color}">${glyph('f-' + it.implicit)}${esc(IMPLICITS[it.implicit].name)}</span>` : '';
  const acts = sold ? '<span class="tag dim">Sold</span>' : sell ? `${credits(price)}<button type="button" class="btn small primary" data-command="${esc(cmd)}">Sell</button>` : `${credits(price, listOf(s, f, price))}${locked ? tierPips(f, need) : buyBtn(s, cmd, why)}`;
  return `<li class="ptile prem ${rarityClass(it)}${locked ? ' locked' : ''}${sold ? ' sold' : ''}" data-ptip="${esc(ref)}"><span class="prem-glyph">${glyphMarkup(it, 'sm')}</span><b class="iname ${rarityClass(it)}">${esc(name || itemLabel(it))}</b><small>${name ? '' : `${esc(rarityName(it))} `}${esc(SLOTS[groupOf(it)]?.name || '')} · Lv ${it.level}</small><span class="silk-sts">${stats}${imp}</span>
      <div class="ptile-acts">${acts}</div></li>`;
}
// Selling (store.mjs sellAt, the picked *Counter*): your stash as the Shop's tiles, what each fetches here and Sell.
// What a class runs stays off it, and so does a kept protocol.
export function sellMarkup(s, f) {
  const list = sellable(s), t = repTier(s, f);
  const tip = `Sell\n${FX[f].short}\n${FX[f].short} buys any protocol no class runs for a quarter of its shelf price at its level, 5% more a rep tier. Credits at once.\n▸ ${t.name}: +${Math.round(SHOP.discount * t.i * 100)}%.`;
  return `<div class="shop sell-win"><h3 class="shop-h sell-head"><span title="${esc(tip)}">Stash</span><small class="sell-stash" title="Your stash: ${(s.stash || []).length} of ${STASH_CAP}.">${glyph('storage')}${(s.stash || []).length}/${STASH_CAP}</small></h3>${list.length ? `<ul class="ptiles shop-shelf">${list.map((it) => shopTile(s, f, { it, ref: it.id, price: sellPrice(s, f, it), cmd: `sell ${f} ${it.id}`, sell: true })).join('')}</ul>` : '<p class="quiet" title="Loaded protocols stay off the counter. Unload one to sell it.">Nothing to sell</p>'}</div>`;
}
export function shopMarkup(s, f) {
  const shop = shopOf(s, f), mins = Math.ceil(shop.leftMs / 60000);
  const head = (title, right = '', tip = '') => `<h3 class="shop-h"><span${tip ? ` title="${esc(tip)}"` : ''}>${esc(title)}</span>${right}</h3>`;
  const clock = `<span class="shop-clock" title="${esc(`New stock in ${mins} ${mins === 1 ? 'minute' : 'minutes'} of play, and at each level.`)}">${glyph('clock')}${mins}m</span>`;
  const shelf = shop.shelf.map((x) => shopTile(s, f, { it: x.it, ref: `p:${f}:${x.i}`, price: x.price, need: x.need, locked: x.locked, sold: x.sold, cmd: `buy ${f} shelf-${x.i}` })).join('');
  const rail = [1, 2, 3].map((t) => { const xs = shop.chase.filter((c) => c.need === t); return xs.length ? `<div class="shop-col${repTier(s, f).i < t ? ' shut' : ''}${s.tierNew?.[f] === t ? ' is-new' : ''}" style="--n:${xs.length}"><span class="shop-tier">${tierPips(f, t)}<small>${esc(FX[f].tiers[t])}</small>${s.tierNew?.[f] === t ? '<span class="new-tag" title="New: Opened by your rep tier since your last visit.">New</span>' : ''}</span><ul class="ptiles">${xs.map((c) => shopTile(s, f, { it: chaseItem(s, f, c.id, seeded(7)), ref: `p:${f}:c-${c.id}`, price: c.price, need: c.need, locked: c.locked, cmd: `buy ${f} ${c.id}`, name: c.name })).join('')}</ul></div>` : ''; }).join('');
  const tools = shop.tools.map((t) => `<li class="shop-tool" title="${esc(`${t.name}. ${t.about} You have ${t.have}.`)}">${glyph(t.id, 'badge')}<b>${esc(t.name)}</b>${credits(t.price, listOf(s, f, t.price))}${buyBtn(s, `buy ${f} ${t.id}`, shortOf(s, t.price))}</li>`).join('');
  const cbs = shop.codebases.filter((x) => !x.known);
  const codebases = cbs.map((x) => `<li class="shop-tool" title="${esc(`${PROGRAMS[x.id].name} codebase, ${PROGRAMS[x.id].weight}. ${PROGRAMS[x.id].rule}`)}">${glyph('module', 'badge')}<b>${esc(PROGRAMS[x.id].name)}</b>${credits(x.price, listOf(s, f, x.price))}${x.locked ? tierPips(f, x.need) : buyBtn(s, `buy ${f} codebase-${x.id}`, shortOf(s, x.price))}</li>`).join('');
  return `<div class="shop">${head('Shelf', clock)}<ul class="ptiles shop-shelf">${shelf}</ul>
    ${head(CHASE_LINE[f], '', `${FX[f].short}’s own protocols: a signature rule and its implicit, rolled at your level when you buy one.`)}<div class="shop-rail" style="grid-template-columns:${[1, 2, 3].map((t) => `${shop.chase.filter((c) => c.need === t).length}fr`).join(' ')}">${rail}</div>
    ${head('Tools')}<ul class="shop-tools">${tools}</ul>
    ${codebases ? `${head('Codebases')}<ul class="shop-tools shop-cbs">${codebases}</ul>` : ''}</div>`;
}
// A supply order (supply.mjs): its menu line shows the ware and what you hold of it, lit once you hold enough, or the
// clock to the next one. Its window: the order as a row, what it pays as icons, Deliver.
function supplyOption(s, f) {
  const o = supplyOf(s, f);
  if (!o) return [];
  const meta = o.leftMs ? `<span class="sup-meta" title="${esc(`The next order comes in ${Math.ceil(o.leftMs / 60000)} min of play.`)}">${glyph('clock')}${Math.ceil(o.leftMs / 60000)}m</span>`
    : `<span class="sup-meta${o.ready ? ' ready' : ''}" title="${esc(`${FX[f].short} wants ${o.n} ${o.name}. You hold ${o.have}.`)}">${glyph(GLYPH_OF_GOOD[o.ware])}${Math.min(o.have, o.n)}/${o.n}</span>`;
  return [{ key: 'order', label: 'Supply order', meta }];
}
function supplyMarkup(s, f) {
  const o = supplyOf(s, f);
  if (!o) return '';
  if (o.leftMs) return `<p class="quiet sup-wait" title="${esc(`The next order comes in ${Math.ceil(o.leftMs / 60000)} min of play.`)}">${glyph('clock')}Next order · ${Math.ceil(o.leftMs / 60000)}m</p>`;
  const why = o.have < o.n ? `You hold ${o.have} of ${o.n}.` : "";
  const rep = `<span class="fmark-i sup-rep" style="--fc:${FX[f].color}" title="${esc(`${FX[f].short} +${o.rep} rep`)}">${glyph('f-' + f)}+${o.rep}</span>`;
  return `<ul class="craft-list sup-list"><li class="${o.ready ? 'ready' : ''}"><span><b>${glyph(GLYPH_OF_GOOD[o.ware])}${o.n} ${esc(o.name)}</b><small class="cost"><span title="${esc(`${o.credits} credits: the price here ×${SUPPLY.pay}`)}">${credits(o.credits)}</span>${rep}</small></span><span class="sup-have${o.ready ? ' ok' : ''}" title="${esc(`You hold ${o.have}.`)}">${Math.min(o.have, o.n)}/${o.n}</span><button type="button" class="btn small${o.ready && !why ? ' primary' : ''}" data-command="deliver ${f}" ${o.ready && !why ? '' : `disabled title="${esc(why)}"`}>Deliver</button></li></ul>`;
}
function workMarkup(s, f) {
  const offers = mailOffers(s).filter((o) => (o.faction || 'halcyon') === f);
  const held = (s.mail?.jobs || []).filter((j) => !j.done && (j.faction || 'halcyon') === f && j.story === undefined);
  return `${offers.length ? `<ul class="craft-list">${offers.map((o) => `<li><span><b title="${esc(contractTitle(s, o))}">${esc(o.subject)}</b><small class="cost">${esc(rewardLine(s, o))}</small></span><button type="button" class="btn primary small" data-command="mail accept ${o.id}">Take</button></li>`).join('')}</ul>` : '<p class="quiet">Nothing posted.</p>'}
    ${held.length ? `<h3 class="craft-sub">Yours</h3><ul class="craft-list">${held.map((j) => `<li><span><b>${esc(contractTitle(s, j))}</b><small>${esc(contractProgress(s, j).text)}</small></span><button type="button" class="btn small" data-go="mail:${j.id}">Mail</button></li>`).join('')}</ul>` : ''}`;
}
function serversMarkup(s, f) {
  const theirs = s.locations.filter((l) => l.faction === f);
  return theirs.length ? `<ul class="craft-list">${theirs.map((l) => `<li><span><b>${esc(l.name)}</b><small>lv ${l.level} · floor ${l.depth || 1}</small></span><button type="button" class="btn small" data-go="map:${esc(l.id)}">Map</button></li>`).join('')}</ul>` : '<p class="quiet">None on your map.</p>';
}
const WINDOWS = {
  market: { title: 'Market', body: (s, f, now) => marketMarkup(s, f, now) },
  shop: { title: 'Shop', body: (s, f) => shopMarkup(s, f) },
  sell: { title: 'Sell', body: (s, f) => sellMarkup(s, f) },
  work: { title: 'Work', body: (s, f) => workMarkup(s, f) },
  order: { title: 'Supply order', body: (s, f) => supplyMarkup(s, f), tip: (f) => `${FX[f].short} buys this here at its price ×${SUPPLY.pay}, and +${SUPPLY.rep} rep. One at a time, no deadline. The next comes an hour of play after you deliver.` },
  commission: { title: 'Commission', body: (s, f) => commissionMarkup(s, f), tip: () => 'Your commission pays your retainer, set by your rep with it, and is your stance. Switch commissions at any hub you have found.' },
  receipts: { title: 'Receipts', body: (s, f) => receiptsMarkup(s, f), tip: (f) => `Kept receipts, handed in for ${FX[f].short}: +${RECEIPT.rep} rep each, and ${RECEIPT.perPart} make a part of its piece` },
  piece: { title: 'Assemble', body: (s, f) => pieceMarkup(s, f), tip: (f) => `${PARTS.need} parts from feuds won and receipts stamped for ${FX[f].short}: the piece at your level, then a re-tune to your level` },
  servers: { title: 'Their servers', body: (s, f) => serversMarkup(s, f), tip: (f) => `Take one over and stamp its receipt` },
};
// The session is a terminal, like jacking into any server: an ssh handshake, the hub's banner,
// whoever answers, and its menu as tokens you can type or click. A choice opens its window beside.
export const hubHost = (s, f) => hubOf(s, f)?.name.toLowerCase() || f;
export function hubMenuLine(s, f, now = Date.now(), win = null) {
  const opts = hubOptions(s, f, now);
  const row = (n, label, meta, attr, on = false) => `<button type="button" class="hub-row${on ? ' on' : ''}" ${attr}><span class="hn">${n}</span><span class="hl">${esc(label)}</span><span class="hm">${meta || ''}</span></button>`;
  return { cls: 'hub-menu', html: opts.map((o, i) => row(i + 1, o.label.toLowerCase(), o.meta, o.key === 'store' ? 'data-go="store"' : `data-hub-opt="${o.key}"`, o.key === win)).join('') + row(0, 'disconnect', '', 'data-hub-close') };
}
// The lines a connection prints, in order: handshake, banner, who answers, the menu.
export function hubBanner(s, f, now = Date.now()) {
  const F = FX[f], h = hubOf(s, f), g = greeting(s, f, now), t = repTier(s, f);
  const handle = esc(s.profile?.handle || 'rookie');
  return [
    { cls: 'you', html: `ssh ${handle}@${esc(hubHost(s, f))}` },
    { cls: 'note', html: `Connecting to ${esc(h.name)} … ⇄ ${Math.round(travelMs(s, f) / 60000)} min` },
    { cls: 'good', html: 'Connected.' },
    { cls: 'hub-banner', html: `<pre class="hub-ascii" aria-hidden="true">${MARK[f].map(esc).join('\n')}</pre><span class="hub-motd"><b>${esc(F.name)}</b><span class="tag dim">lv ${h.level}</span><span class="tag${s.tierNew?.[f] === t.i ? ' tier-new' : ''}" style="--fc:${F.color}" title="${esc(s.tierNew?.[f] === t.i ? `${t.name}\n${F.short} rep tier\nIts Shop −${Math.round(SHOP.discount * t.i * 100)}% and the protocols of its ${t.name} column.\n▸ New since your last visit.` : `Rep ${rep(s, f)}`)}">${esc(t.name)}</span></span>` },
    { cls: 'hub-say', html: `<b>${esc(g.who)}:</b> ${esc(g.line)}` },
    hubMenuLine(s, f, now),
  ];
}
// lines: the session's transcript so far (app.js keeps it). win: the open window, if any.
export function hubTerminalMarkup(s, f, lines, win, now = Date.now()) {
  const F = FX[f], h = hubOf(s, f);
  if (!F || !h) return '<div class="page-grid"><section class="card"><h2>Hub</h2><p class="quiet" title="Hubs open with the contract board">Locked</p></section></div>';
  const opts = hubOptions(s, f, now), W = win && opts.some((o) => o.key === win) ? WINDOWS[win] : null;
  const term = `<section class="panel net-one hub-term" data-pane="ssh ${esc(s.profile?.handle || 'rookie')}@${esc(hubHost(s, f))}">
    <header class="net-head"><div class="net-where">${fIcon(f)}<b>${esc(h.name)}</b></div>${repBar(s, f)}<button type="button" class="btn small" data-hub-close title="Disconnect">×</button></header>
    <ol class="term" id="hubterm">${lines.map((l) => `<li class="${l.cls}">${l.menu ? hubMenuLine(s, f, now, win).html : l.html}</li>`).join('')}</ol>
  </section>`;
  const w = W ? `<section class="card hub-win" data-keep="${esc(f + ' ' + W.title)}"><h2${W.tip ? ` title="${esc(W.tip(f))}"` : ''}>${esc(W.title)}<button type="button" class="btn small x" data-hub-opt="" title="Close">×</button></h2>${W.body(s, f, now)}</section>` : '';
  return `<div class="hub-session${W ? ' with-win' : ''}" style="--fc:${F.color}">${term}${w}</div>`;
}
export const hubMarkup = (s, f, now = Date.now()) => hubTerminalMarkup(s, f, hubBanner(s, f, now), null, now);
// Buying your way back toward Neutral: dearer the deeper you are.
// The Commission window: the stance it gives, the retainer it would pay at your rep, and the switch.
function commissionMarkup(s, f) {
  const mine = commissionOf(s) === f, why = active(s) ? 'Finish the fight first' : '';
  return `<div class="comm-line" style="--fc:${FX[f].color}">${fIcon(f)}<b>${esc(STANCE[f])} ${esc(FX[f].short)}</b>${repPips(s, f)}<span class="comm-pay" title="Retainer every 30 minutes at your rep with ${esc(FX[f].short)}">${glyph('credits')}${retainerWith(s, f)}</span>
    ${mine ? '<span class="tag you">yours</span>' : `<button type="button" class="btn small primary" data-command="commission ${f}" ${why ? `disabled title="${why}"` : ''}>Take it</button>`}</div>`;
}
// Kept receipts at your commission's hub: each one's line, and its stamp.
function receiptsMarkup(s, f) {
  const list = keptReceipts(s);
  return list.length ? `<ul class="craft-list rc-kept">${list.map((x) => `<li><span class="rc-mono" title="${esc(x.server)}">${esc(receiptLine(x))}</span><button type="button" class="btn small primary" data-command="receipt ${esc(x.id)} ${f}" title="${esc(`${STAMPS[f].verb}\n${FX[f].short} · Receipt\n${STAMPS[f].what}`)}">${esc(STAMPS[f].verb)}</button></li>`).join('')}</ul>` : '<p class="quiet">None kept.</p>';
}
// The hub's market: what it pays and asks for each ware, why (hover the arrow), and your transfers.
// The order ticket: Sell or Buy, a slider for how many, and what it comes to (app.js updates the
// numbers live while you drag, through ticketNumbers).
export function ticketNumbers(s, f, w, side, n) {
  const max = orderMax(s, side, f, w);
  if (!max) return { max: 0 };
  const q = orderQuote(s, side, f, w, Math.min(Math.max(1, n), max));
  return { max, n: q.n, total: `${q.credits >= 0 ? '+' : '−'}${Math.abs(q.credits)}`, after: q.after, each: q.first === q.last ? `${q.first}` : `${q.first} → ${q.last}`, vs: `${q.vs >= 0 ? '+' : '−'}${Math.abs(q.vs)}`, vsUp: q.vs > 0, cmd: `market ${side} ${f} ${w} ${q.n}`, minutes: q.minutes };
}
function orderTicket(s, f, w) {
  const side = WARES[w].sellOnly ? 'sell' : order.side || 'sell', k = ticketNumbers(s, f, w, side, order.n || 1);
  const tab = (x, label) => `<button type="button" class="mk-side${side === x ? ' on' : ''}" data-mk-side="${x}" aria-pressed="${side === x}">${label}</button>`;
  const body = !k.max
    ? `<p class="mk-none">${side === 'sell' ? 'None to sell' : 'Not enough credits'}</p>`
    : `<div class="mk-slide"><input type="range" min="1" max="${k.max}" value="${k.n}" data-mk-n aria-label="How many"><b class="mk-qty" data-mk-out="n">${k.n}</b><small>/ ${k.max}</small></div>
      <div class="mk-prev">
        <span><small>${side === 'sell' ? 'You get' : 'You pay'}</small><b class="${side === 'sell' ? 'mk-plus' : ''}" data-mk-out="total">${k.total}</b></span>
        <span><small>Each</small><b data-mk-out="each">${k.each}</b></span>
        <span title="Against the same order at the other hubs you can reach (on average)"><small>vs elsewhere</small><b class="${k.vsUp ? 'up' : ''}" data-mk-out="vs">${k.vs}</b></span>
        <span><small>Credits after</small><b data-mk-out="after">${k.after}</b></span>
      </div>
      <button type="button" class="btn primary mk-go" data-command="${k.cmd}" data-mk-out="cmd" title="Arrives in ${k.minutes} min">${side === 'sell' ? 'Sell' : 'Buy'} <span data-mk-out="n2">${k.n}</span></button>`;
  return `<div class="mk-ticket"><div class="mk-sides">${tab('sell', 'Sell')}${WARES[w].sellOnly ? '' : tab('buy', 'Buy')}</div>${body}</div>`;
}
export function marketMarkup(s, f, now) {
  const cond = CONDITIONS[HUB_CONDITION[f]], cards = tickerAt(s, f), mats = materialsOf(s), shock = shockOf(s, f);
  const haveOf = (w) => (w === 'salvage' ? componentsOf(s) : mats[w] || 0);
  const min = Math.round(travelMs(s, f) / 60000);
  // What pays each ware (ticker.mjs PAYERS), chips in the price's tooltip; ×2 on each while a card wants it (reacting).
  const want = wanted(s), payers = (w) => `<template class="tt-more">${(PAYERS[w] || []).filter(([, , , from]) => !from || hackerLevel(s) >= from).map(([g, name, tip]) => `<span class="rw" title="${esc(tip)}">${glyph(g)}<b>${esc(name)}</b>${want.has(w) ? `<b class="rw-x">×${REACT}</b>` : ''}</span>`).join('')}</template>`;
  const rows = WARE_IDS.map((w) => {
    const q = quote(s, f, w), n = haveOf(w), lot = Math.min(10, n);
    // Its value here against the average across every hub: the one number that says where to sell.
    const avg = FACTION_IDS.reduce((a, g) => a + quote(s, g, w).sell, 0) / FACTION_IDS.length, d = Math.round((q.sell / avg - 1) * 100);
    const why = [cond.mult[w] ? `${cond.name} ×${cond.mult[w]}` : '', ...tickerAt(s, f, w).map((c) => `${c.name} ×${c.mult}`), shock?.ware === w ? `Market shock ×${shock.mult}` : ''].filter(Boolean).join(' · ');
    const top = tickerAt(s, f, w)[0]; // its tooltip is named for the card moving it most, else the ware
    const dir = d >= 3 ? 'up' : d <= -3 ? 'down' : 'flat';
    // A bulk order on this ware here (ticker.mjs): how many it still wants, beside the ware's name (the prices stay aligned).
    const bulk = tickerAt(s, f, w).find((c) => c.order);
    const want = bulk ? `<span class="mk-want" title="${esc(orderTip(bulk))}" data-tt-kind="${esc(`${FX[f].short} · Bulk order`)}">${glyph('crate')}${bulk.order.left}</span>` : '';
    // A read-only row (click it for an order ticket): held, what it pays here (and against other
    // hubs), what it charges. The ticket opens under the row you picked.
    const open = order && order.f === f && order.w === w;
    return `<button type="button" class="mk-tr mk-row${open ? ' open' : ''}" data-mk-pick="${w}" aria-expanded="${open}">
      <span class="mk-name" title="${esc(WARES[w].name)}">${glyph(GLYPH_OF_GOOD[w])}<b>${esc(WARES[w].name.replace(/ code$/, ''))}</b>${want}</span>
      <span class="mk-num mk-held${n ? '' : ' zero'}">${n}</span>
      <span class="mk-sellp"><b class="mk-price">${q.sell}</b><span class="mk-d ${dir}" title="${esc(why ? `${top?.name || WARES[w].name}: ${why}` : WARES[w].name)}" data-tt-kind="${esc(top ? tickerKind(top) : `${FX[f].short} · Price`)}">${payers(w)}${dir === 'up' ? '▲' : dir === 'down' ? '▼' : '='}${Math.abs(d)}%</span></span>
      <span class="mk-buyp"${WARES[w].sellOnly ? ` title="Hubs buy ${esc(WARES[w].name.toLowerCase())} but don't sell them."` : ''}>${WARES[w].sellOnly ? '—' : q.buy}</span>
    </button>${open ? orderTicket(s, f, w) : ''}`;
  }).join('');
  const head = `<div class="mk-tr mk-th"><span>Ware</span><span class="mk-num">Held</span><span class="mk-sell-h">Sell here</span><span class="mk-buy-h">Buy here</span></div>`;
  const mine = transfersOf(s).filter((x) => x.f === f);
  const flying = mine.length ? `<h3 class="mk-sec">In transfer</h3><div class="mk-table mk-xfers">${mine.map((x) => { const left = Math.max(0, x.landsAt - now), pct = Math.round((1 - left / Math.max(1, x.landsAt - x.sentAt)) * 100); return `<div class="mk-tr">
      <span class="mk-name">${glyph(x.side === 'good' ? GLYPH_OF_GOOD[x.good] || 'crate' : GLYPH_OF_GOOD[x.w])}<b>${x.side === 'good' ? esc(x.name) : esc(WARES[x.w].name.replace(/ code$/, ''))}</b><span class="mk-dir" title="${x.side === 'sell' ? 'Outgoing' : 'Incoming'}">${x.side === 'sell' ? '→' : '←'}</span>${x.side === 'good' ? '' : `<span class="mk-sub">×${x.n}</span>`}</span>
      <span class="mk-num mk-price ${x.side === 'sell' ? 'in' : ''}">${x.side === 'sell' ? '+' : '−'}${x.credits}</span>
      <span class="xfer-bar" title="${Math.max(1, Math.ceil(left / 60000))} min"><i style="width:${pct}%"></i></span>
    </div>`; }).join('')}</div>` : '';
  // The hub's condition and the ticker's cards here (ticker.mjs), each a square with its icon (ticker-icons.mjs); the rest
  // on hover. A card's border says up or down (a crew's run red), its bottom edge the time left; a rare card wears a
  // star on its corner. A bulk order shows beside its ware's name. The ticker keeps three up at once (ticker.mjs TICK.max).
  const condDoes = Object.entries(cond.mult).map(([w, m], i) => `of ${w === 'salvage' ? 'components' : WARES[w].name}${i ? '' : ' here'} by ${m}`).join(' and ');
  const condSq = `<span class="tk-sq cond" tabindex="0" title="${esc(`${cond.name}: Multiplies the price ${condDoes}.\n▸ ${cond.about}`)}" data-tt-kind="${esc(`${FX[f].short} · Hub condition`)}">${condIcon(HUB_CONDITION[f])}</span>`;
  const square = (c) => `<span class="tk-sq mk-card ${c.crew ? 'crew' : c.mult > 1 ? 'up' : 'down'}${c.rare ? ' rare' : ''}" tabindex="0" title="${esc(tickerTip(c))}" data-tt-kind="${esc(tickerKind(c))}">${cardIcon(c.crew || c.card)}<i style="width:${Math.round(Math.max(0, Math.min(1, c.left / (c.ms || c.left))) * 100)}%"></i>${c.rare ? '<b class="tk-star">★</b>' : ''}</span>`;
  // Grouped, a gap between each: the condition, the cards that raise prices, then those that lower them.
  const up = cards.filter((c) => !c.crew && c.mult > 1), down = cards.filter((c) => !up.includes(c));
  const tags = [up, down].filter((g) => g.length).map((g) => `<span class="tk-group">${g.map(square).join('')}</span>`).join('');
  return `<div class="mk-tags">${condSq}${tags}<span class="tag dim" title="File transfer">⇄ ${min} min</span>${shockTag(s, f)}</div>
    <div class="mk-table mk-wares">${head}${rows}</div>${flying}`;
}
export const GLYPH_OF_GOOD = { shelf: 'protocol', chase: 'protocol', relay: 'relay', cracker: 'cracker', injector: 'injector', signal: 'signal', repair: 'repair', cipher: 'cipher', worm: 'worm', kernel: 'kernel', exploit: 'exploit', salvage: 'salvage', crate: 'crate', blueprint: 'blueprint' };

// Your first class, picked right after you log in (docs/ui.md The class picker): four squares, each its emblem, name and
// roles. A pick opens a drawer from its square (traits, the two skills it starts with, its subclasses; rules in
// tooltips) and narrows the rest to strips; the picked square's border plays its class's effect (.pk-fx). Never a
// slogan. Start is a command line (pkGoMarkup). app.js pickClass drives it. Switching is free until LOADOUT.trialUntil.
const PK_KIND = { hit: 'Hit', burn: 'Burn', stun: 'Stun', debuff: 'Debuff', shield: 'Shield', heal: 'Heal', buff: 'Buff' };
const pkTip = (name, body, kind) => ` tabindex="0" title="${esc(`${name}: ${body}`)}" data-tt-kind="${esc(kind)}"`;
const pkRow = (mark, name, sub, tip, cls = '') => `<span class="pk-row"${tip}><span class="pk-fr${cls}">${mark}</span><span class="pk-txt">${name}${sub}</span></span>`;
const pkIco = (name) => `<span class="sk-ico" style="--icon:url('ui/icons/${name}.svg')" aria-hidden="true"></span>`;
export const pkGoMarkup = (name = '') => `<span class="pk-cmd"><span class="pk-dim">&gt;</span> start <span class="pk-dim">--as</span> <b>${esc(name)}</b><i class="pk-cur"></i></span>`;
export function classPickMarkup() {
  const cards = Object.entries(ARCHETYPES).map(([k, a], i) => {
    const traits = pkRow(glyph('damage'), `<small class="pk-lb">Passive</small><b>${esc(a.passive.name)}</b>`, '', pkTip(a.passive.name, a.passive.rule, 'Passive'), ' gl')
      + pkRow(glyph('sync'), `<small class="pk-lb">Sync</small><b>${ruleHtml(SYNC[k].plain)}</b>`, '', pkTip('Sync bonus', `Fired in a Sync Window, your command deals ${Math.round(CONFIG.sync.bonus * 100)}% more damage and ${SYNC[k].rule.replace(/^./, (c) => c.toLowerCase())}`, 'Sync bonus'), ' gl');
    const skills = [{ id: 'spike', name: spikeOf(k).name, rule: spikeOf(k).rule }, ...a.skills.filter((x) => unlockLevel(k, x.id) <= 1)].map((x) => { const ab = ABILITIES[x.id] || {}; return pkRow(pkIco(ab.icon || 'command'), `<b>${esc(x.name)}</b>`, `<small>${ruleHtml(ab.short || '')}</small>`, pkTip(x.name, x.rule || '', `${PK_KIND[ab.verb] || 'Utility'} · ${ab.cooldown ? `${ab.cooldown} cycle cooldown` : 'No cooldown'}`)); }).join('');
    const subs = Object.entries(a.subs || {}).map(([id, x]) => pkRow(pkIco(`sub-${id}`), `<b>${esc(x.name)}</b>`, `<small>${esc(x.role.join(' · '))}</small>`, pkTip(x.name, x.edge.rule, `Subclass · Level ${SUBCLASS.from}`), ' gl')).join('');
    return `<div class="pk-card" data-pick-class="${k}" role="radio" aria-checked="false" tabindex="0">
      <span class="pk-fx" aria-hidden="true">${'<i></i>'.repeat(14)}</span>
      <span class="pk-sq"><kbd class="pk-key">${i + 1}</kbd><span class="pk-plate"><pre class="pk-art" aria-hidden="true">${esc(EMBLEMS[k].join('\n'))}</pre></span>
        <span class="pk-id"><span class="pk-name">${esc(a.name)}</span><span class="pk-roles">${a.role.map((r) => `<span>${esc(r)}</span>`).join('')}</span></span>
        <span class="pk-v" aria-hidden="true">${esc(a.name)}</span></span>
      <span class="pk-drawer"><span class="pk-dt">
        <span class="pk-col"><span class="pk-k">Traits</span>${traits}</span>
        <span class="pk-col"><span class="pk-k">Starts with</span>${skills}</span>
        <span class="pk-col"><span class="pk-k">Subclass · Lv ${SUBCLASS.from}</span>${subs}</span>
      </span></span>
    </div>`;
  }).join('');
  return `<div class="pk-scene" role="dialog" aria-label="Choose your class">
    <header class="pk-head"><span class="bb-logo pk-logo" aria-hidden="true"></span><h2>Choose your class</h2><p title="${esc(`Free to switch: Change class on the Loadout page until level ${LOADOUT.trialUntil}. Your level comes with you.`)}">Switch freely until level ${LOADOUT.trialUntil}</p></header>
    <div class="pk-deck" role="radiogroup" aria-label="Classes">${cards}</div>
    <footer class="pk-foot"><button type="button" class="btn primary pk-go" disabled>${pkGoMarkup()}</button></footer>
  </div>`;
}
