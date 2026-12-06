# DESIGN LIBRARY — learned from Pinterest refs (user-supplied)
Codified pattern vocabulary for Azz Habits + any future Arena work.
Refs live in /home/user/uploads/ (Screenshot_2026-12-05-22-*). Neo-brutal base: thick dark borders, hard offset shadows, saturated solid fills, 900-weight type, pill controls.

## R1 · PM dashboard (22-15-06) — "solid KPI bento + status table + segment donut"
- **KPI bento row**: 3 solid-color cards (blue / yellow / green), each = circular icon badge (bordered, light fill) + tiny uppercase label + HUGE value with small "/ denominator" (95 /100, 1022 /1300 Hrs, 101 /120). Denominators make numbers meaningful.
- **Status pills**: Complete=teal, Delayed=violet-blue, On going=yellow — bordered pills inside table rows; **progress pill** = bordered rounded bar with inner fill, same row.
- **Table card**: white card, muted header row, avatar circles for PM/assignee (+stacked "+4"), link column, importance pills (Low/Medium).
- **Overall Progress card**: multi-segment donut ring (yellow/teal/blue arcs, thick, gaps between), center = giant "72% Completed"; BELOW donut a 4-stat row (Total / Completed / Delayed / On going) separated by top borders. Small "All ▾" filter pill at card corner.
- **Pill tab bar** (Overview/Tasks/…): active = white pill w/ shadow among muted pills; coral action button + avatar at right.
- Used in v10: `#bento` (Review top), `#donutsvg`+`#dstats` (Review overall card), `.stpill`+`.ppillbar` in habit report rows.

## R2 · D-TASKS pastel dashboard (22-14-58) — "greeting + big-number stat cards + week strip + time-bar schedule"
- Mint/aqua framed shell, left icon sidebar (active icon = white bordered card), search pill top.
- **Greeting line**: "HI, JOSH, LET'S BE PRODUCTIVE TODAY" + meta row (ID / joining / role / performance %) in tiny labels.
- **Stat cards**: solid pastel tiles, icon square + GIANT number (10 / 05 / 08) + label + "+20% more this week" + hand-drawn sparkline wave.
- **Assets rows**: bordered card, per-row icon tile + count + "Shared With:" avatar stack + "2 more" chip.
- **Updates table** on salmon card w/ dropdown + Add button.
- **Daily schedules**: aqua card, week strip MON–SUN w/ date numbers, active day = lifted white card; below = time-range bars (9AM-10AM pink, 12PM-2PM blue) with titles.
- Used in v10: `#greet`, `#wkstrip` (7 day buttons w/ completion fill + today outline + selected lift), `#schedrows` (time-chip rows colored by area, past dimmed, today interactive).

## R3 · GitHub repo cards (22-12-36) — "numbered corner flag + colored border card"
- White card, **folded corner flag top-left** with 2-digit number (01…12), flag color = card border color = underline color under title.
- Center logo, bold title, short colored underline, 2-3 line description, 3-col grid.
- Use: numbered/flagged cards for collections (badges, areas, presets). v10 uses flag+circle-icon hybrid on Balance area cards (`.acard .aflag`).

## R4 · Git commands poster (22-12-27) — "category panels + roadmap stepper"
- Dark bg, 8 panels each: **numbered circle + title + icon**, monospace command list, bottom icon+caption; panel border/color per category.
- **GIT ROADMAP**: horizontal stepper of 7 circular icon nodes joined by dashed arrows, numbered captions (Learn→Practice→Branch→Collaborate→Debug→Deploy→Contribute).
- Use: milestone/progression steppers. v10: habit sheet **streak roadmap** (D1→3D→7D→30D→100D→1Y; hit=filled, current=outline pulse, dashed connectors).

## R5 · AI tools icon grid (22-09-06) — "circular icon tile + name + one-line caption"
- 4-col grid on dark; each = big CIRCLE tile w/ logo, bold name, tiny description line. Circle tiles read friendlier than squares for identity/icons.
- Use: any catalog grid (areas, presets, badges alt view). v10: area cards use circular icon tiles.

## Cross-cutting rules I now follow
1. Numbers get denominators or deltas (95/100, +20% wk) — never naked stats.
2. Every table row carries a STATUS PILL + micro progress bar, color-coded by state (done/ongoing/late/paused).
3. Donut/ring = overall %; put the % INSIDE and a 4-stat legend BELOW.
4. Week strip doubles as date picker + completion sparkline (fill height = rate).
5. Time-based rows: time chip left, color = owner/area, past = dimmed, now = divider.
6. Corner number flags for ordered collections; dashed-arrow steppers for journeys.
7. Greeting + meta line humanizes dashboards; uppercase micro-labels, sentence-case values.
8. Solid saturated cards for KPIs, white/cards for lists; keep borders+shadows consistent.
9. Avatar stacks w/ +N for shared/ownership; importance = Low/Medium/High pills.
10. Reduced-motion + a11y labels still mandatory on every animated piece (Azz Habits rule).

## Applied map (keep current)
- v10: R1 bento+donut+pills/progress bars (Review), R2 greeting+week strip+schedule (Today), R3 flags + R5 circles (Balance area cards), R4 stepper (habit sheet roadmap).
- v11 deep-pass: R2 meta row under greeting (Day N · habits · strength · on fire) + 7-day sparkline & delta chip in bento card 1; R4 monospace category panels replace Review area-split rows (.cpanels/.cpanel/.cpl/.cpf with numbered circle + side color rail); R5 circular tiles for badge grid (.bcell .bi radius 999px).
- Still unused (future): avatar stacks +N (shared/ownership), importance pills (Low/Med/High), pastel sidebar shell (desktop layout), "All ▾" corner filter on donut, table link columns.
- v12 (R1+R2 "if applicable" pass): R1 search pill → header search w/ live filter (list+schedule+label+empty state w/ clear CTA); R1 Important column → per-habit priority (Low/Med/High seg in form, pills on cards/rows/schedule/report); R1 donut "All ▾" → Review area filter pill + chip pop (filters bento/donut/stats/report/panels); R1 bell → header bell w/ pending-today badge, tap = jump+flash schedule; R2 sidebar → desktop (≥900px) left icon rail replacing dock (tabs/badges/theme/add); R2 tinted time-bars → schedule rows tinted by area color; R2 waves on ALL bento cards (fire-count + daily-checks sparklines via streakFrom).
- Gotcha logged: identical-loop-string bulk replaces can hit global helpers (dayRate/rateBetween/wkRate) — always scope replaces with function-signature context.
- v13 BACKGROUND SYSTEM: layered bg = solid theme color → #bgpat pattern layer (per theme: citrus dots / bubble candy-stripe / grape grid / mint big-dots / sky rings / paper graph; dark = dual starfield) → breathing color blobs (blobBreath on ::before/::after) → #bgfx six floating line/pixel deco shapes (fxFloat, theme s1/s2 tints, dark dims) → content. Scroll parallax: bgfx -6%, bgpat -3% via rAF-throttled scroll listener. All motion under reduced-motion kill switch. Rule: backgrounds stay BEHIND z-stacked content (wrap z1, dock z50), pointer-events none, opacity ≤ .14 so text contrast never drops.
- v14 REFORM+FONT+BG: type system (tabular-nums body-wide, --fm mono for counters/pills/times, text-wrap:balance on titles, pixel arcade heads extended to Review "WEEKLY REVIEW." + Balance "LIFE BALANCE."); reforms (global :focus-visible ring, Settings sheet w/ sound+haptics+text-size(zoom .92/1.09)+motion-off prefs persisted in S, desktop shortcuts / N 1 2 3 B with input-guard, shortcut help in settings); bg life (pattern drift 90s, dark star twinkle, per-tab blob mood swap via body[data-tab], #aura radial glow whose opacity = today completion 8-38%). Rule: prefs live in state (backup-safe), every pref has visible instant effect + persists.

## R6-R9 (2026-12-06 refs) + v15 CHARTS+WIDGETS WAVE
- R6 "My Progress": line/area chart = dashed polyline + hollow node dots + vertical gradient fill + y ticks + WEEK pill; weekly circular day chips w/ per-day time labels; STICKERS: tilted folded-corner note + starburst badge w/ big number.
- R7 mono widgets: 7-seg LCD digits (clock/counters), black pill day strips, countdown digit tiles ("Left N D"), illustrated vertical stat tiles.
- R8 Black Bank: pill segmented toggle w/ solid-dark active; squircle icon action buttons w/ hard shadow + label under; wallet grid cards; bar chart w/ HATCHED highlight bar + value tag; diagonal-stripe page bg; transaction rows.
- R9 wellness trio: colored header band per screen; week strip = day letter + date in circle, active = dark circle + ring; capsule (fully-rounded) vertical bars alternating tints + value on top + dashed target line; solid pill dock w/ icon row.
- v15 applied: Review line chart (7/14/30 pill toggle, teal gradient area, node dots); Review 6-week capsule bars (current hatched + pts tag + dashed avg); week strip restyled to circle-date chips + completion dot; Today stickers (folded GOAL! note + starburst "N DONE", live from render); LCD 7-seg live clock in schedule header (seg7SVG, 1s tick, skips hidden doc); Review countdown tiles "Week resets in N D"; .seg global pill restyle (active = ink); footrow = squircle icon buttons + micro labels; dock = solid acc pill w/ ink active; pxhead tinted bands per tab.
- Rules added: charts are hand-rolled SVG (no libs, offline-safe); highlight = hatch not color-swap; every chart carries its own axis labels + avg/target line; stickers/deco never intercept pointer.

## v16 — BRAND / LOGO WAVE (2026-12-06)
- Logo language: black squircle + 8-bit amber flame (#f59e0b family) + white spark pixels + pixel-font wordmark. Flat vector, no gradients.
- Icon derivation rule: crop artwork bbox -> square-pad with inner fill (#111) -> outside-rounded-corner pixels = inner fill (keeps ring as inscribed outline) -> LANCZOS downscale; maskable = 80% safe-zone inset on solid fill.
- In-app placement: onboarding hero img (92px, radius 22, soft shadow) ABOVE pixel head; favicon/apple/manifest all point at derived set; manifest theme_color = brand amber.
- Rule: brand assets live in assets/ (logo master) + repo root (icon set); sw precache keeps icon-192 only, rest runtime-cached.
