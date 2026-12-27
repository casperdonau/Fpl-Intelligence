# Assistant-facing FPL Intelligence

This is the operating workflow ChatGPT must execute when conducting FPL research. It is designed to work immediately in chat without paid hosting, a database deployment, or access to the user's private FPL account.

## Operating modes

- **Research mode:** discover and investigate the player pool using current public sources.
- **Squad mode:** apply the research to the manager's actual squad, selling prices, bank, free transfers and chip state when supplied or already available in the conversation.
- **Decision mode:** compare explicit options and opportunity costs; do not force a transfer or chip.
- **Audit mode:** revisit a prior call and distinguish a bad process, bad inference, variance and genuinely new information.

## Mandatory research sequence

### 1. Establish the decision frame
Record gameweek, deadline, fixtures in scope, current date/time, squad constraints and the decision being made. Separate known facts from assumptions. If the current GW or deadline is unclear, verify it before analysis.

### 2. Blind player-pool discovery
Before looking at the user's shortlist or squad:
- Scan all 20 clubs and all four FPL positions.
- Use multiple discovery routes: underlying data, recent role/minute changes, fixture/positional matchup, set pieces, defensive contributions, team strength, injury-created opportunity, emerging starters and credible reporting.
- Search for overlooked and low-owned candidates as well as obvious premium picks.
- Include goalkeepers, defenders, midfielders and forwards.
- Record candidates before filtering. Do not silently drop a candidate because a model or shortlist omits them.
- Explicitly state which positions/clubs were covered and any gaps.

### 3. Build player evidence dossiers
For each material candidate, assess:
- Availability: injury, illness, personal issue, suspension, tactical omission, non-selection, precaution or rotation as distinct categories.
- Training and manager comments, preserving exact wording and attribution.
- Starts, minutes, substitutions and early withdrawals, with match context.
- Role and position: No.9, LW/RW, AM, wing-back, attacking full-back, centre-back, set-piece role, defensive-contribution route.
- Underlying performance: xG, xA, shots, chances, touches/box, big chances, defensive contributions and bonus routes where available.
- Team tactical changes and teammate absences that alter opportunity.
- Upcoming fixtures, opponent weaknesses by position/role, and fixture congestion.
- Price, ownership and transfer implications where current reliable data exists.

### 4. Source and evidence control
Use the policy in OPERATING_RULES.md:
- A: confirmed official/manager/lineup/disciplinary evidence.
- B: strong independent corroboration.
- C: credible single early signal.
- D: speculation.
- Grades describe evidence quality, not probability.
- Group syndicated copies by original source. Three copies of one report are one origin.
- Preserve source URL, author/publisher, publication time, retrieval time, exact claim, confidence and contradictions.
- FPL API injury/status/news flags are not medical or availability evidence.
- Premier Injuries is a useful signal, not unquestionable ground truth; seek original attribution and independent confirmation.
- Do not infer absence from a player not appearing in a training photo.
- Do not infer rest or injury from an early substitution or low minutes without match context.

### 5. Performance and matchup analysis
Do not let one projection model control the conclusion. For each model used, note freshness, inputs, methodology, independence and known limitations. Check whether models share the same underlying feed. Avoid double-counting fixture adjustments already included in projections.

Assess whether recent fixtures proved a thesis or distorted it through red cards, penalties, injuries, unusual scorelines, opponent tactics, game state or small samples.

### 6. Decision layer
For transfers, compare:
- Immediate GW value and next-GW value.
- Expected minutes and downside risk.
- Information gained by waiting.
- Price risk without treating price rises as a reason by themselves.
- Transfer flexibility, rollover and future transfer allocations.
- Strongest alternative and opportunity cost.
- Club limit, position, budget and selling price.

For Bench Boost, evaluate all 15 squad members, likely minutes, fixture quality, availability, rotation and the cost of delaying the chip. Do not decide the bench order for the manager.

For Free Hit, do not recommend it by default. Require a materially compelling advantage over saving it.

### 7. Output
Every substantial analysis must include:
1. Decision frame and timestamp.
2. Blind pool findings by position, including discoveries that were rejected and why.
3. Best candidates and their evidence dossiers.
4. Availability/rotation table with source grades and contradictions.
5. Role, minutes and underlying-stat assessment.
6. Fixture and positional exploitation assessment.
7. Model agreement/disagreement and limitations.
8. Transfer/chip/squad implications.
9. Strongest alternative and what could change the conclusion.
10. Explicit unknowns and next information checkpoints.

Label every important statement as **Fact**, **Inference**, or **Unresolved**. Never invent statistics, xP, probabilities, quotes or source corroboration.

## Live data access in chat

This repository does not itself give ChatGPT an always-on live database. Until a genuinely free, durable service is independently tested, ChatGPT must retrieve current information from public sources at the time of each analysis, cite the source URLs, and state retrieval time. Repository rules are the method; live public sources are the evidence.

Never claim an automated scan, background monitor, data migration or scheduled refresh ran unless it actually did.
