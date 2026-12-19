# FROG_GIRL//FISH_BOY: quest mode expansion design (MDA)

Scope: four new places, townspeople, skills with perks, branching dialogue and a longer level curve, all built on the existing quest mode in `game.js` (12 quests, 5 chapters, `st.flags`, `st.fr`, `LEVELS`, `UNLOCK`, odd jobs, badges).

The MDA paper says designers build from mechanics up while players meet the game from aesthetics down: "From the player's perspective, aesthetics set the tone, which is born out in observable dynamics and eventually, operable mechanics" (Hunicke, LeBlanc and Zubek). Each table row below follows the designer's direction (mechanics, then dynamics, then aesthetic), and the ranking is how a player should feel it. The paper's own breakdown of The Sims is Discovery, Fantasy, Expression, Narrative. This game swaps Fantasy for Fellowship because one person is playing both leads.

## 1. MDA table

| Rank | Aesthetic (paper's gloss) | Mechanics that produce it | Expected dynamics |
|---|---|---|---|
| 1 | **Narrative** (game as drama) | Chapter cards; flags set by choices (`boat`, `likeweird`, `harsh`, `release`); branch-and-bottleneck chapters; heart-style scenes gated by friendship and place | Players replay a chapter to see the other branch, and they remember that he once asked about the boat. The finale argument changes depending on what was said in chapter 1. |
| 2 | **Fellowship** (game as social framework) | One player controls both leads; two-person actions (`pdance`, `comp`); co-op perks (Duet, Bring someone); the "same time tomorrow" daily return | The player starts to take both sides of the argument. The fence turns into a place you come back to every day, the way Stardew players go back to the saloon. |
| 3 | **Expression** (game as self-discovery) | Which skills you raise; which NPCs you bring where; cuttings planted across places; Songbook lines | Two saves end up as two different relationships: a forms-and-charisma pair who fight the DMV, or a frogs-and-fishing pair who mostly stand in water. |
| 4 | **Discovery** (game as uncharted territory) | New places unlocked by quests; passive skill asides; odd jobs and badges in each place; hidden NPC wants | Players poke at props to find odd jobs, and a high skill makes new lines show up in scenes they have already played. |
| 5 | **Submission** (game as pastime) | Fishing, watering, the take-a-number queue, the bus loop | Low-stakes filler between story beats. Useful, but never the point. |

Left out on purpose: **Challenge** (skill checks can fail, but failing is never game over) and **Sensation**, which the rasterizer, palette and score already cover.

## 2. Skill tree

Each skill works like a Sims skill bar: you raise it by doing the activity, and each tier opens a perk. Following GDKeys' test for meaningful skills, a perk "opens the gameplay" by adding a verb, a dialogue option or a route through a scene, never a +5%. Tier points sit at 2, 5 and 8, out of 10.

| Skill | Who | Tier 1 | Tier 2 | Tier 3 |
|---|---|---|---|---|
| **Herpetology** | Frog Girl only | *Slow hands*: frogs stop fleeing when she walks, so you scoop instead of chase. | *Field notes*: Inspect any animal or plant to see a hidden state, such as "this frog is stressed by salt." Passive asides start appearing in dialogue. | *Relocate*: carry a species from one place to another and set up a colony. This unlocks the finale option "Show him the pond." |
| **Fishing** | Fish Boy only | *Patient cast*: a wider bite window, plus a silent "(wait)" option in any conversation. | *Catch and release*: a Release verb that raises friendship with Frog Girl and Teodor. | *Read the water*: shows where the flood will reach next, and lets him wade into flooded tiles without logging off. |
| **Gardening** | Both (Frog Girl starts with 2) | *Regulars*: watered plants remember you and grow between sessions. | *Cuttings*: take a cutting from Ms. Ribbons and plant it in any place. It persists, so the DMV gets a rosebush. | *Marsh line*: plant salt-tolerant grass that holds the water back from a strip of ground during flood chapters. |
| **Charisma** | Both | *Try again*: retry one failed conversation per day. | *Read the room*: NPC mood icons, plus a faint mark on options that will land. | *Bring someone*: invite an NPC to another place for a two-person scene, such as Ron at the pier. |
| **Logic / Forms** | Both (Frog Girl starts with 3) | *Clean copy*: skip one paperwork minigame per place. | *Appeal*: reopen a rejected outcome, such as the tax return or a permit. | *New form*: file something that doesn't exist yet. The frog rescue becomes a registered nonprofit, and the boat becomes a "vessel of historical significance." |
| **Creativity / Music** | Both (Fish Boy starts with 2) | *Hum*: hum at the fence to play the show's motif. Nearby NPCs stop and listen, and a few say something new. | *Songbook*: save one line someone said and play it back later as a dialogue option. | *Duet*: a two-person action that pulls the weather one step toward dawn. In the finale it stands in for the dance. |

The skill split mirrors the argument. Herpetology is about adapting things and Fishing is about letting go, while the shared skills (forms, plants, talk, song) are the ways two stubborn people meet in the middle.

## 3. Settings

| Place | Mood / lighting (existing `grade`) | Sims PS2 props | NPCs | Activities |
|---|---|---|---|---|
| **DMV (Online)**, window 4 | `office`: flat fluorescent green-white with one flickering tube; it's always 2:40 pm | Row of molded chairs, take-a-number dispenser, water cooler, plastic ficus, counter with a bell, wall clock, "Now Serving" board | Bernadette (clerk), Gus (in line) | Take a number, fill forms (a Logic minigame), sit together to pass the queue, an odd job to water the ficus |
| **Low Tide Pier**, the merged coastal server | `gold` sliding into `storm`; water is up to the pilings; rain grows with the chapter | Lifeguard chair, striped umbrellas half underwater, tiki torches, fishing dock, bait cooler, a lighthouse prop at the edge | Teodor (lifeguard), Ron (once you have *Bring someone*), mod_sable (admin broadcast) | Fishing, catch and release, wading with *Read the water*, planting marsh grass, finding a message in a bottle |
| **Night Pond**, behind the sorting facility | New `night` grade: deep blue, moon rim light, firefly sprites, a frog chorus that swells as you get closer | Park bench, telescope, garden lanterns, cattails, stepping stones, the existing flamingo (now lost) | Dr. Imogen Vas (advisor, on a laptop), Priya (sorter, on break) | Frog census, Field notes, Relocate, humming, the leads' night talk |
| **Route 0 bus stop**, the town square hub | `grey` dawn, wet asphalt sheen, a streetlight that turns off as you arrive | Bus shelter bench, newspaper box, payphone, vending machine, mailbox, bike rack, fountain | June (driver), Priya, Gus | Travel between places, read the paper, deliver mail, phone calls (Ron calls here), checking the bus timetable as each server merges |

The bus stop is the hub (Ashwell's spoke-and-hub), and the other three places are spokes. The yard stays as the home spoke where "same time tomorrow" resets the day.

## 4. NPC roster

| Name | Role | Sims outfit idea | Personality | Wants / fears | Link to the leads |
|---|---|---|---|---|---|
| **Ron Ferrante** | Fish Boy's dad | Windbreaker, khakis, boat shoes, reading glasses on a cord | Quiet and practical; does his taxes on paper; talks to the boat | Wants his son to go outside. Fears his son leaving the house. | The boat is the dependent. He's the reason Fish Boy knows how to fish and the reason he doesn't. |
| **Bernadette Oyelaran-Kim** | DMV clerk, window 4 | Cardigan over a work polo, lanyard, one earring | Dry, exact, secretly kind; has memorized the form numbers | Wants one shift where nobody cries at her window. Fears being replaced by the kiosk that's going in next patch. | Gatekeeper for the tax appeal and the frog nonprofit. She remembers the two of them from chapter 4. |
| **Teodor Basa** | Lifeguard at Low Tide Pier | Red trunks, whistle, zinc on his nose, hoodie over the top | Optimistic in a strained way; still blows the whistle at the water | Wants one more summer on this beach. Fears the admins moving his chair inland. | Mirrors Fish Boy's fatalism from the other direction, and backs Frog Girl's frogs-adapt argument with his own story. |
| **Priya Ramaswamy** | Mail sorter, Frog Girl's coworker | Postal shorts, a cardigan, headphones round her neck | Wry; a group-chat person; keeps a box of undeliverable letters | Wants to deliver the dead letters before the server merges. Fears addresses that don't exist anymore. | She gives Frog Girl the mail quests, and the dead letters turn into a chapter. |
| **Dr. Imogen Vas** | Frog Girl's PhD advisor (on a laptop at the pond) | Fleece vest, lab badge, mug | Brisk and loving; lives on grant deadlines | Wants a publishable chapter. Fears her student caring too much to finish. | Pushes Frog Girl to treat the rescue as data, which lets "is it worth saving" be asked of her too. |
| **June Achterberg** | Route 0 bus driver | Transit uniform, sun visor, thermos | Unhurried; narrates the server merges like weather | Wants the route to stay one loop. Fears the day a stop just isn't there. | Carries Fish Boy off the property, so she's the first person outside the yard to see him. |
| **Gus (gus_fromthe_2000s)** | A player who has idled at the DMV for years | Default PS2 starter outfit, never changed | AFK most of the time, then suddenly earnest | Wants someone to notice he's still logged in. Fears logging off for good. | A mirror for Fish Boy's two years indoors. Sitting with him counts as "passing the time." |
| **mod_sable** | Server admin | Shown only as a broadcast banner and a floating nameplate | Polite corporate voice that slips sometimes | Wants the merge to go smoothly. Fears it won't. | The voice of the flood notices, and can be appealed to with *New form*. |

## 5. Dialogue trees

Format: `id`, `who`, `line`, `opts[]`. Each option has `t` (text), `if` (a flag condition), `check` (a skill gate, either `{skill, min}` hard-gated or `{skill, dc}` rolled), `fx` (friendship `fr`, `flag`, `xp`) and `next`. A `pass` and `fail` pair replaces `next` on rolled checks. Lines tagged `aside` are passive asides in the style of Disco Elysium's "black checks": they show up only when a skill is high enough, and the player can speak them or ignore them. Hub nodes can be revisited, like Ink's sticky `+` choices; options without `sticky` disappear after use, like Ink's `*`.

### 5a. The leads at the Night Pond (remembers earlier choices)

```
{id:"np0", who:FB, line:"It's loud here. Is that all frogs?",
 opts:[
  {t:"Count them with me.", next:"np1"},
  {t:"(say nothing, listen)", next:"np1", fx:{fr:3}}]}
{id:"np1", who:FG, line:"Forty-one. Last month it was thirty.",
 aside:{skill:"herp", min:5, line:"FIELD NOTES: two are the ones from the yard. You'd know those spots anywhere."},
 opts:[
  {t:"Those are the yard frogs.", check:{skill:"herp",min:5}, fx:{flag:"yardfrogs",fr:4}, next:"np2"},
  {t:"Things come back if you let them.", next:"np2"}]}
{id:"np2", who:FB, line:"", branch:[
  {if:"release", line:"So the one I let go. It made it?", next:"np3a"},
  {if:"keep",    line:"I still feel weird about that frog.", next:"np3b"},
  {else:true,    line:"Okay. Forty-one.", next:"np4"}]}
{id:"np3a", who:FG, line:"It made it. You did that.",
 opts:[{t:"(take his hand)", if:"fr>=55", fx:{fr:8,flag:"hands"}, next:"np4"},
       {t:"Thank you. Again.", fx:{fr:4}, next:"np4"}]}
{id:"np3b", who:FG, line:"You can still be someone who lets things go.",
 opts:[{t:"Teach me the census thing.", fx:{fr:5,flag:"census"}, next:"np4"}]}
{id:"np4", who:FB, line:"", branch:[
  {if:"harsh", line:"You asked why I'm still here. I've been thinking about it.", next:"np5"},
  {if:"boat",  line:"You asked about the boat once. Nobody asks about the boat.", next:"np5"},
  {else:true,  line:"Same time tomorrow?", next:"END"}]}
{id:"np5", who:FG, line:"And?",
 opts:[
  {t:"I'm still here because you keep showing up.", who:FB, fx:{fr:6,flag:"because"}, next:"END"},
  {t:"I don't know yet.", who:FB, fx:{fr:2}, next:"END"},
  {t:"(hum the fence song)", who:FB, check:{skill:"music",min:2}, fx:{fr:7,flag:"hummed"}, next:"END"}]}
```

### 5b. Fish Boy and Ron in the garage (hub-and-spoke)

```
{id:"r0", who:RON, line:"You're up before noon. Something wrong?", sticky:true,
 opts:[
  {t:"Can I ask about the boat?", next:"rBoat"},
  {t:"I took the bus yesterday.", if:"rode_bus", next:"rBus"},
  {t:"The IRS rejected it again.", next:"rTax"},
  {t:"Never mind.", next:"END"}]}
{id:"rBoat", who:RON, line:"Your mother named her. Hasn't been in the water since the marina closed.",
 opts:[{t:"Does it still run?", next:"rBoat2"},
       {t:"(put your hand on the hull)", fx:{flag:"hull"}, next:"rBoat2"}]}
{id:"rBoat2", who:RON, line:"Engine's fine. It's the water that left.", next:"r0"}
{id:"rBus", who:RON, line:"…The bus. Where'd you go?",
 opts:[{t:"The pier. It's mostly underwater.", fx:{flag:"told_dad_pier"}, next:"rBus2"},
       {t:"Nowhere. Just around.", next:"r0"}]}
{id:"rBus2", who:RON, line:"Used to take you there. You cried when we left.",
 opts:[{t:"Come with me next time.", check:{skill:"charisma",min:8}, fx:{flag:"ron_invited",xp:30}, next:"rYes"},
       {t:"I didn't cry.", next:"r0"}]}
{id:"rYes", who:RON, line:"I'll bring the tackle box. Don't make it a whole thing.", next:"END"}
{id:"rTax", who:RON, line:"You put the boat down as a dependent.",
 opts:[{t:"She depends on us.", fx:{fr_ron:2}, next:"rTax2"},
       {t:"Frog Girl's helping me fix it.", if:"helpfile", next:"rTax3"}]}
{id:"rTax2", who:RON, line:"…She does, a little.", next:"r0"}
{id:"rTax3", who:RON, line:"The mail carrier? Good. Get out of the house more.", fx:{flag:"ron_knows_fg"}, next:"r0"}
```

`ron_invited` is the gate for using *Bring someone* on Ron at Low Tide Pier, and the payoff for the chapter.

### 5c. Bernadette at window 4 (skill check)

```
{id:"d0", who:BERN, line:"Number 52. Form?",
 aside:{skill:"logic", min:5, line:"FORMS: 1040-LSO amended needs Schedule B-oat. She'll want it before you ask."},
 opts:[
  {t:"Hand over Schedule B-oat first.", check:{skill:"logic",min:5}, fx:{xp:20}, next:"dPass"},
  {t:"We're appealing a rejected return.", check:{skill:"logic",dc:6}, pass:"dPass", fail:"dFail"},
  {t:"You've had a long day, huh.", check:{skill:"charisma",dc:5}, pass:"dWarm", fail:"dCold"},
  {t:"Last time we were here was the best day at the DMV.", if:"lean", next:"dRemember"}]}
{id:"dRemember", who:BERN, line:"The fence people. You held up my line for nine minutes.",
 opts:[{t:"Sorry.", next:"dWarm"},{t:"Worth it.", fx:{fr:4}, next:"dWarm"}]}
{id:"dWarm", who:BERN, line:"Kiosk goes in Thursday. Then nobody asks me that.",
 opts:[{t:"Then we'll come Wednesday.", fx:{flag:"bern_friend"}, next:"dPass"},
       {t:"(slide her a cutting from Ms. Ribbons)", check:{skill:"garden",min:5}, fx:{flag:"dmv_rose",xp:15}, next:"dPass"}]}
{id:"dPass", who:BERN, line:"Appeal accepted. The boat stays a vessel, not a child.", fx:{flag:"tax_fixed",xp:50}, next:"dNon"}
{id:"dFail", who:BERN, line:"Missing page nineteen. Take a new number.", fx:{flag:"retry_dmv"},
 opts:[{t:"(sit with Gus and wait)", fx:{fr:3,flag:"sat_gus"}, next:"END"}]}
{id:"dCold", who:BERN, line:"It's a day. Form?", next:"d0"}
{id:"dNon", who:BERN, line:"Anything else?",
 opts:[{t:"File a frog rescue as a nonprofit.", check:{skill:"logic",min:8}, fx:{flag:"nonprofit",xp:80}, next:"END"},
       {t:"No. Thank you, Bernadette.", if:"bern_friend", fx:{xp:5}, next:"END"},
       {t:"No.", next:"END"}]}
```

A failed check still leads somewhere: you end up sitting with Gus, which sets a flag and adds friendship. That follows Inkle's argument that failure in a story should open a path instead of closing one. Kentucky Route Zero's Jake Elliott says many options there "have the same eventual outcome" but shape the character; options like "Sorry" versus "Worth it" use that same illusion of choice deliberately, while `tax_fixed`, `nonprofit` and `ron_invited` are real branches.

## 6. Progression

**Level curve.** Keep the existing seven levels and their gaps (30, 60, 80, 100, 120, 140 XP), then grow the gap by 20 each level up to 12, and move "same time tomorrow" to the top.

| Lv | XP | Title | Unlock |
|---|---|---|---|
| 1–6 | 0–390 | new player … player two | existing two-person actions |
| 7 | 530 | regular | first skill point spent freely; bus pass |
| 8 | 690 | saved contact | *Bring someone* eligible |
| 9 | 870 | mutual | Songbook slots 2–3 |
| 10 | 1070 | still logged in | Duet eligible (if Music ≥ 8) |
| 11 | 1290 | coastal | finale variants unlocked |
| 12 | 1530 | same time tomorrow | credits epilogue variant |

Each level gives one free skill point, and using a skill earns more points for it, the way Sims skills grow with practice. Quest XP stays around 40–120 per quest, plus 10 per odd job, so a full playthrough with every odd job lands near level 11 and replaying a branch reaches 12.

**Quest unlocks places**, the way Bustin' Out tied each new location to finishing that location's goals and promotions:

| Chapter | Place | Unlocked by |
|---|---|---|
| 1–3 | Yard (existing) | – |
| 4 "the DMV" | **DMV** becomes a real place | Finish "Paperwork" (the forms point to window 4) |
| 5 "route 0" (new) | **Bus stop** hub | Finish the DMV appeal (pass or fail), then June arrives |
| 6 "census" (new) | **Night Pond** | Priya's dead-letter quest; Herpetology 2 |
| 7 "low tide" (new) | **Low Tide Pier** | Read the merge headline, then take Route 0 |
| 8 "high water" | All places flood in turn | Existing finale, now with the flood rolling across every place; the endings check `tax_fixed`, `nonprofit`, `ron_invited`, `yardfrogs`, `because` |

Every place has 4–6 odd jobs and one badge. Stardew's heart events unlock by heart level plus place and time; here, each NPC has two scenes gated by an NPC friendship value (a new `st.npc[name]`, 0–100) plus a place and a weather grade.

## 7. Sources

- Hunicke, LeBlanc, Zubek, "MDA: A Formal Approach to Game Design and Game Research" (2004): https://users.cs.northwestern.edu/~hunicke/MDA.pdf · AAAI listing: https://aaai.org/papers/ws04-04-001-mda-a-formal-approach-to-game-design-and-game-research/
- The Sims (console) Get a Life mode, Mom's house goals: https://sims.fandom.com/wiki/Mom%27s_house · https://sims.fandom.com/wiki/Game_guide:Get_a_Life_mode_walkthrough
- The Sims Bustin' Out, Bust Out mode: https://sims.fandom.com/wiki/Game_guide:Bust_Out_Mode_walkthrough · career guide: https://gamefaqs.gamespot.com/ps2/914846-the-sims-bustin-out/faqs/32164
- Robert Kurvitz, "On skill checks," Disco Elysium devblog (2016): https://discoelysium.com/devblog/2016/09/19/on-skill-checks
- Jon Ingold, "Adventures in Text: Innovating in Interactive Fiction," GDC 2015: https://gdcvault.com/play/1021774/Adventures-in-Text-Innovating-in
- Joseph Humfrey, "Ink: The Narrative Scripting Language Behind '80 Days' and 'Sorcery!'," GDC: https://gdcvault.com/play/1023221/Ink-The-Narrative-Scripting-Language
- Jon Ingold, "Narrative Sorcery," GDC 2017: https://archive.org/details/narrative-sorcery-coherent-storytelling-in-an-open-world
- inkle, "The Problem of Failure": https://medium.com/@inklestudios/the-problem-of-failure-518ec9c1c53e
- Ink documentation (choices, conditions, visit counts): https://github.com/inkle/ink/blob/master/Documentation/WritingWithInk.md
- Sam Kabo Ashwell, "Standard Patterns in Choice-Based Games": https://heterogenoustasks.wordpress.com/2015/01/26/standard-patterns-in-choice-based-games/
- Emily Short, "Beyond Branching": https://emshort.blog/2016/04/12/beyond-branching-quality-based-and-salience-based-narrative-structures/ · "Storylets: You Want Them": https://emshort.blog/2019/11/29/storylets-you-want-them/
- Kentucky Route Zero, Jake Elliott interview, PC Gamer: https://www.pcgamer.com/kentucky-route-zero-interview-choice-and-introspection-in-the-magic-realist-adventure/
- Night in the Woods, Yarn Spinner (Secret Lab): https://secretlab.games/blog/tag/night+in+the+woods · "Narrativizing Night in the Woods": https://www.gamedeveloper.com/design/narrativizing-night-in-the-woods
- Stardew Valley Wiki, Friendship (250 points per heart, heart events): https://stardewvalleywiki.com/Friendship
- Nookipedia, Friendship (Animal Crossing, 0–255 scale and unlock tiers): https://nookipedia.com/wiki/Friendship
- GDKeys, "Keys to Meaningful Skill Trees": https://gdkeys.com/keys-to-meaningful-skill-trees/
