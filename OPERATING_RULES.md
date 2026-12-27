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
