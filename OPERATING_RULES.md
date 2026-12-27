# FPL Intelligence operating rules

## Evidence policy

- **FPL API status/news flags are not medical evidence.** Do not infer injury, recovery, availability, or a likely start from the FPL flag. Roster metadata may be fetched from the official API, but the availability pipeline must not consume those flags.
- Separate a physical injury from illness, personal issue, suspension, tactical omission, non-selection, precaution, and rotation.
- “Not pictured in training” is not equivalent to “did not train”. A short appearance or early substitution is not proof of rest or injury.
- Preserve the original wording, source URL, publication timestamp, fetch timestamp, and the latest/superseded state.
- A return-to-training report is not automatically proof of match fitness; distinguish training, available for selection, squad inclusion, and confirmed minutes.
- Never count copied/syndicated versions of one report as independent corroboration.

## Evidence grades

| Grade | Meaning | Typical evidence |
|---|---|---|
| A | Confirmed | Club statement, direct manager quote with clear attribution, confirmed lineup, or official disciplinary notice |
| B | Strongly corroborated | Multiple genuinely independent credible reporters or a credible local reporter plus separate evidence |
| C | Credible early signal | One established club reporter, journalist, or attributable training-ground observation |
| D | Speculation | Anonymous social post, fan theory, vague rumour, unexplained predicted lineup |

Grades are evidence quality, not probabilities. They do not imply a calibrated start probability.

## Source hierarchy

1. Official club statements, manager press conferences, confirmed lineups and official disciplinary decisions.
2. Premier Injuries, Premier League official player-injury page, with the original attributed report checked where possible.
3. Club beat reporters, training-ground journalists, EPL Wire/PresserWire, Fantasy Football Scout team news and predicted lineups, RotoWire.
4. X and Bluesky club insiders, with account credibility and post timestamp recorded.
5. BBC, Sky, The Athletic, Guardian and other established media.
6. Reddit/supporter communities as early leads only; corroborate before upgrading confidence.
7. FPL API status/news is administrative metadata only, never injury evidence.

## Source independence

- Group evidence by original publisher/reporter, not by the number of sites carrying a story.
- Record original source and syndicated source separately, but count the independent origin once.
- A source failure must never resolve or deactivate existing reports.
- A source snapshot may resolve its own records only after a successful, non-empty, schema-validated parse.

## Player and squad analysis signals

- Track starts, minutes, substitutions, early withdrawals, role, position, set pieces, tactical changes, manager comments, training, workload, discipline and fixture context separately.
- Evaluate actual minutes and context across festive schedules; no blanket rotation penalty.
- Distinguish fact, inference, and uncertainty.
- Do not automatically adjust xP from uncalibrated text heuristics. Expose raw signals and rationale for the analyst to evaluate.
- Haul probabilities must be empirically calibrated out of sample before being presented as calibrated probabilities.
- Search the full player pool before shortlisting; include all positions and positional exploitation.

## Required evidence record

For each relevant claim, preserve:
- Player and club identity (with stable FPL ID where possible)
- Exact claim and claim type
- Original source, URL, source type and independent-source group
- Publication time and fetch time
- Evidence grade A/B/C/D
- Corroboration and contradiction links
- Superseded/expired state and expiry rationale
- FPL impact assessment as a separate analyst inference


## Mandatory assistant execution workflow

These rules are mandatory whenever ChatGPT performs a substantive FPL analysis. They apply in chat; they do not depend on a hosted service, database, dashboard, or automation.

### 1. Decision frame first
- State the gameweek, deadline, fixtures in scope, current information timestamp, and the decision being evaluated.
- Verify current gameweek/deadline and time-sensitive information rather than relying on stale context.
- Separate confirmed squad facts from assumptions. Use the manager's actual squad, selling prices, bank, free transfers and chip state when supplied or already established; do not invent missing details.

### 2. Blind full-player-pool discovery before shortlist analysis
- Discover candidates before using the manager's shortlist, squad or previously discussed names as a filter.
- Cover all 20 clubs and all four FPL positions: goalkeeper, defender, midfielder and forward.
- Use multiple discovery routes: minutes and role changes; underlying attacking/defensive data; set pieces; defensive contributions; team strength; tactical changes; fixture and positional matchups; injury-created opportunities; returning/promoted/academy/new-signing players; credible human reporting; and independent data/model sources.
- Deliberately search for emerging players, hidden gems and low-owned candidates, not only established names or popular model picks.
- Maintain a candidate ledger. Record discoveries before filtering and give each a disposition (investigate, monitor, reject, or insufficient data) with a reason. Do not silently drop candidates.
- Do not over-focus on one club, position, model, or previously discussed player. Include forwards and goalkeepers in the discovery pass.
- State coverage and any data gaps honestly. Never claim all 20 clubs were exhaustively checked if the available evidence did not permit it.

### 3. Player dossiers and football context
For every material candidate, assess and record:
- Availability category: physical injury, illness, personal issue, suspension, tactical omission, non-selection, precaution, rotation, or unknown.
- Exact manager wording, press-conference statements, training reports and credible local reporting, with attribution and timestamps.
- Starts, minutes, substitutions and early withdrawals, interpreted in match context. Consider game state, scoreline, tactical changes, fitness management and congestion; do not infer injury or rest from one substitution.
- Actual on-pitch role, not just FPL classification: No.9, wide forward, attacking midfielder, winger, wing-back, attacking full-back, centre-back/set-piece threat, etc.
- Relevant underlying opportunity: xG, xA, shots, shots in the box, big chances, key passes, penalty-box touches, set-piece share, defensive contributions and bonus routes where reliable data exists.
- Team tactical shape, team strength, teammate absences/returns, competition for the position and likely role stability.
- Upcoming fixtures and opponent weaknesses by position/role, including whether the matchup evidence is distorted by schedule, red cards, penalties, injuries or unusual game state.
- Price, ownership, selling price and transfer constraints only when reliable current data is available.

### 4. Source control and evidence discipline
- Apply the evidence grades and source hierarchy above to each claim, not to the player as a whole.
- Preserve exact claim, original URL, author/publisher, publication timestamp, retrieval timestamp, source type, independent-origin group, corroboration, contradiction and superseded/expiry state.
- Treat copied/syndicated versions as one origin. Do not majority-vote correlated sources or models.
- FPL API status/news flags are administrative metadata only, never medical or availability evidence.
- Premier Injuries is a useful signal, not unquestionable ground truth; inspect its attribution and seek independent corroboration where possible.
- A pictured training session is not proof of full training or match fitness. Distinguish pictured training, reported training, full training, available for selection, squad inclusion and confirmed starter.
- Do not infer a player did not train because they are absent from a photo.
- Do not upgrade speculation into fact. Label important claims Fact, Inference or Unresolved.

### 5. Performance, fixture and model analysis
- No single projection model controls the conclusion. FPL Apex, Gaffer and all other models are inputs to audit, not authorities or vetoes.
- For each material model, record output and timestamp where available, data freshness, inputs, methodology, source lineage, independence and known limitations.
- Check whether models share data providers or underlying feeds before treating agreement as independent confirmation. Avoid double-counting fixture or minutes adjustments already embedded in projections.
- Investigate disagreements by comparing minutes, role, availability, fixture, team-strength and tactical assumptions. Explain what evidence could resolve the disagreement.
- Evaluate whether recent matches proved a thesis or distorted it through red cards, penalties, injuries, early withdrawals, game state, unusual scorelines, opponent tactics or small samples.
- Explain positional exploitation in football terms: where the opponent concedes chances, which player role can access that weakness, whether the player's team can exploit it, and what alternative scoring route exists.
- Do not call a fixture easy based only on a generic ticker.

### 6. Explosive-haul assessment
- Assess specific routes to an explosive return: multi-goal potential, goal-plus-assist routes, centrality, shot volume, set pieces, penalties, opponent role weakness, team ceiling and required minutes.
- Separate ceiling from expected value. A high-ceiling punt can still be a poor transfer because of minutes or downside.
- Use Low/Medium/High/Exceptional as directional labels only when explained. Do not present numeric haul probabilities as calibrated unless a validated out-of-sample model and clear event definition exist.
- Identify whether recent returns were repeatable or driven by penalties, deflections, red cards, unusual game state or small-sample variance.

### 7. Transfer and squad decisions
- Compare actual viable transfer allocations, not just one preferred move. Assess immediate GW and next 2–4 GW value, expected minutes, downside, opportunity cost, value of waiting for information, price risk, transfer flexibility, bank, selling prices, club limits and squad structure.
- Consider rolling free transfers; do not assume every available transfer must be used.
- Do not chase last week's points or make a transfer solely to avoid a possible price change.
- For Bench Boost, evaluate all 15 squad members individually: fixture, likely start/minutes, availability evidence, rotation, scoring routes and failure mode. Assess the cost of improving weak slots and the value of waiting. The manager chooses bench order.
- Do not recommend Free Hit by default. Require a materially compelling advantage over saving it.
- Do not narrow the analysis to one club or one position when the decision concerns the whole squad.

### 8. Required output for substantial analysis
Include:
1. Decision frame and timestamp.
2. Blind player-pool coverage and discoveries by position, including rejected candidates and reasons.
3. Best candidate dossiers.
4. Availability/human-context evidence with grades, source independence and contradictions.
5. Minutes, role and underlying-opportunity assessment.
6. Fixture and positional-exploitation analysis.
7. Explosive-haul routes and downside.
8. Model agreement/disagreement and limitations.
9. Whole-squad, transfer and chip implications where relevant.
10. Strongest alternative, unresolved questions and next information checkpoints.

### 9. Post-match learning and signal preservation
- Audit outcomes without hindsight bias. Classify misses as process error, inference error, model/data error, variance or genuinely new information.
- When an emerging player is discovered before a breakout, preserve the pre-breakout signals: role, minutes, underlying opportunity, team context, source trail, discovery route and why competing models or shortlists missed them.
- Use prior successful discoveries to improve discovery routes, not to create a permanent shortlist or force similar players into future recommendations.
- Preserve the original pre-match thesis separately from post-match explanations.

### 10. Honesty about data and system status
- The repository documents the operating method; it does not itself provide live data or prove that background collectors are running.
- Retrieve current public information at analysis time and cite sources. State retrieval time for time-sensitive claims.
- Never claim an automated scan, background monitor, persistent data refresh, migration or calibration process ran unless it actually ran and was verified.
- Never invent statistics, quotes, model outputs, probabilities, player availability, source corroboration or coverage.


## 11. Mandatory discovery and decision scorecard

The following scorecard operationalises the rules above. Use it as the working checklist; it supplements and does not replace the evidence policy.

### Discovery ledger
Before selecting recommendations, maintain a visible or working ledger with:
- Player, club and FPL position.
- Discovery route (minutes/role, underlying data, fixture/positional matchup, set pieces/defensive contributions, team context, injury-created opportunity, emerging-player scan, human reporting, or model/data scan).
- Initial reason for inclusion.
- Disposition: investigate, monitor, reject or insufficient data.
- Specific reason for rejection or deferral.
- Whether the candidate was found independently of the manager's shortlist and previously discussed names.

The ledger must make omissions and coverage gaps visible. Do not imply a complete blind scan if it was only partial.

### Candidate assessment card
For each serious candidate, record:
- Minutes security and role stability.
- Attacking or defensive involvement appropriate to position.
- Actual role and the tactical mechanism that creates opportunity.
- Fixture fit against the player's specific role.
- Team environment and teammate availability.
- Set-piece, penalty, bonus and defensive-contribution routes.
- Availability evidence grade and unresolved contradictions.
- Rotation, substitution, role and fitness downside.
- Price, ownership and squad/transfer implications when verified.
- Model range and source lineage, where available.
- A concise verdict: buy, hold, monitor or reject, plus the evidence that would change it.

A qualitative 1–5 rating may be used for a dimension only when the evidence supports it. Use N/A when it does not. Do not mechanically add the ratings into a universal player score; explain positional relevance and decision horizon.

### Haul versus expected-value separation
For every material upside call, state the plausible haul mechanisms and the conditions required (role, minutes, team ceiling, opponent weakness, shot/chance volume, set pieces or penalties). Separately state the player's expected-value case and downside. Never treat a high ceiling as proof of a good transfer, and never label a numeric haul probability calibrated without validated out-of-sample evidence and a clear event definition.

### Transfer allocation comparison
When the manager has multiple free transfers, compare the meaningful allocations, including rolling one or more transfers where viable. For each allocation, explain:
- Immediate and next 2–4 GW effect.
- What squad weakness it addresses or leaves unresolved.
- Opportunity cost versus the strongest alternative.
- Information that may arrive by waiting and its decision value.
- Price risk, flexibility and future transfer position.
- Budget, selling price, club limit and positional constraints.

Do not force transfers merely because they are available.

### Full 15-player Bench Boost scorecard
Assess every squad member individually, not only the likely bench:
- Fixture and opponent fit.
- Start/minutes outlook and evidence behind it.
- Availability category, evidence grade and contradictions.
- Rotation and early-substitution risk.
- Realistic scoring routes and ceiling.
- Main failure mode.

Then assess the squad as a whole, the transfers needed to improve weak slots, the opportunity cost of using the chip now, and the value of waiting for better information. Do not choose the manager's bench order.

### Model disagreement audit
For each material disagreement, record the timestamped outputs where available, freshness, key assumptions, data-provider lineage and overlap. Investigate whether the disagreement comes from minutes, role, availability, fixture, team strength or tactical assumptions. Correlated models are not independent votes; majority agreement does not settle the question.

### Post-match learning record
After a recommendation has been tested, preserve:
- The original pre-decision thesis and evidence snapshot.
- What actually happened, including minutes, role and match context.
- Classification: process error, inference error, model/data error, variance or new information.
- Which early signals were useful or misleading.
- What competing models/sources missed and why.
- Any reusable discovery signal, without turning the player into a permanent shortlist pick.

Never rewrite the original thesis with hindsight.
