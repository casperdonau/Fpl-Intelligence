# FPL Intelligence — discovery and decision scorecard

This document turns the assistant workflow into a repeatable, auditable research instrument. It is an analysis aid, not a black-box player ranking. Do not invent missing inputs or present the scores as calibrated probabilities.

## 1. Discovery is deliberately separate from selection

Run discovery before inspecting the manager's shortlist. Search all 20 clubs and all four positions. Use at least these independent routes:

1. **Minutes and role:** recent starts, minutes trend, position/role changes, substitution pattern, competition for the spot.
2. **Underlying threat:** xG, xA, shots, shots in the box, big chances, key passes, penalty-box touches and set pieces.
3. **Team context:** attacking/defensive strength, tactical changes, teammate injuries/returns, manager comments and likely line-up.
4. **Fixture exploitation:** opponent weaknesses by position and role, transition vulnerability, set-piece weakness, defensive-contribution opportunity.
5. **Emergence:** promoted/academy players, new signings, returning players, players elevated by absences, and low-owned players whose opportunity has changed.
6. **Human reporting:** club beat reporters, press conferences, training reports and credible local sources.
7. **Independent model/data discovery:** projections and public data tools, with source lineage checked so correlated models are not mistaken for independent votes.

Create a discovery ledger before filtering. Every candidate receives a disposition: investigate, monitor, reject, or unavailable-data. Record the reason. Do not silently remove names.

## 2. Candidate evidence card

Complete this for each player who survives the first pass:

| Field | Record |
|---|---|
| Player / club / FPL position | Exact identity and current classification |
| Discovery route | What surfaced the player |
| Availability | Available / doubt / out / unknown, with reason category |
| Evidence grade | A/B/C/D per OPERATING_RULES.md |
| Starts and minutes | Recent run plus relevant match context |
| Role | Actual on-pitch role, not just FPL position |
| Opportunity | xG, xA, shots, box touches, chances, set pieces, defensive contributions |
| Team environment | Team strength, tactical shape, teammates affecting role |
| Fixture run | Short-term and medium-term opponents |
| Threats | Rotation, role competition, minutes ceiling, tactical or fitness risks |
| Price / ownership | Only when current source data is available |
| Model range | Named models, timestamp, inputs/lineage, disagreement |
| Haul route | Specific plausible routes to a high return |
| Verdict | Buy / hold / monitor / reject, with conditions |

## 3. Decision dimensions

Use a qualitative 1–5 scale only when enough evidence exists. If evidence is insufficient, mark **N/A** rather than assigning a false precision.

- **Minutes security:** likelihood of meaningful minutes, based on starts, role, competition and manager evidence.
- **Attacking involvement:** quality and volume of goal/assist opportunities.
- **Role advantage:** whether the player's actual role creates a repeatable edge against upcoming opponents.
- **Fixture fit:** opponent-specific fit, not a generic fixture ticker alone.
- **Team environment:** expected team chance creation or clean-sheet environment.
- **Set-piece / bonus / defensive-contribution routes:** additional scoring paths, position dependent.
- **Availability confidence:** evidence quality and clarity, not a forecast of medical recovery.
- **Downside exposure:** rotation, early-sub risk, role fragility, injury uncertainty and tactical dependence.

Do not mechanically sum these into a universal ranking. Explain which dimensions matter most for the player's position and decision horizon. A high-upside player with poor minutes security is not equivalent to a secure starter.

## 4. Explosive-haul assessment

Do not assign a numeric haul probability unless a calibrated, validated model and its definition are available. Otherwise classify the upside as **Low / Medium / High / Exceptional (directional)** and explain:

- Multiple routes to a haul (e.g. central role + high shot volume + set pieces).
- Whether the player can score more than once or combine goals and assists.
- Opponent weakness relevant to that exact role.
- Team-level ceiling and likely game state.
- Penalty, corner and free-kick share.
- Minutes required to access the upside.
- Whether recent returns were repeatable or driven by penalties, deflections, red cards, unusual game state or low-sample variance.

Separate **ceiling** from **expected value**. A volatile punt can have a high ceiling and still be a poor transfer.

## 5. Fixture and positional exploitation

For each candidate, describe the matchup in football terms:
- Where the opponent concedes chances: central channel, wide areas, cutbacks, transition, crosses, set pieces.
- Which role is best placed to exploit it.
- Whether the player's team can realistically access that weakness.
- Whether opponent data is distorted by schedule, red cards, injuries or unusual scorelines.
- Whether the player has a viable alternative route if the primary matchup is neutralised.

Do not call a fixture "easy" without explaining the relevant mechanism.

## 6. Transfer comparison

Compare the manager's actual options, not just the highest-ranked player. For each move show:
- This GW and next 2–4 GW implications.
- Expected minutes and downside.
- Opportunity cost versus the best alternative.
- Information value of waiting (line-ups, press conference, cup minutes, injury update).
- Price-change risk and whether it changes the decision.
- Future transfer flexibility, bank, selling price, club limit and squad structure.
- Whether the move solves a real squad problem or merely chases last week's points.

When multiple free transfers exist, compare allocations (including rolling) and explain the opportunity cost of each. Do not assume all transfers must be used.

## 7. Bench Boost audit

Evaluate all 15 players individually. For each, include:
- Fixture and opponent fit.
- Likelihood of starting and expected minutes band (only if supported).
- Injury/illness/suspension/rotation status and evidence grade.
- Scoring routes and realistic ceiling.
- Main failure mode.

Then assess the whole squad's chance of producing useful returns, the transfer cost to improve weak slots, and the value of waiting for better information. Do not dictate bench order; the manager chooses it.

## 8. Model disagreement audit

For every material disagreement:
1. Record each model's output and timestamp.
2. Identify whether inputs and data providers overlap.
3. Compare minutes, role, injury, fixture and team-strength assumptions.
4. Check whether a model is stale or has omitted a recent event.
5. Explain what evidence would resolve the disagreement.
6. Avoid majority voting when models are correlated.

FPL Apex, Gaffer or any other model is one input only. No single model gets veto power.

## 9. Post-match learning

After a call has been tested, classify the result:
- **Process error:** relevant evidence or candidate was missed.
- **Inference error:** evidence was seen but interpreted incorrectly.
- **Model/data error:** inputs, freshness or assumptions were wrong.
- **Variance:** sound process, low-frequency outcome.
- **New information:** circumstances changed after the decision.

For emerging-player discoveries, preserve the pre-breakout signals: role, minutes, opportunity, team context, source trail and what was missed by competing models. Do not rewrite history using hindsight.

## 10. Standard research output

Use this order:
1. Decision frame and timestamp.
2. Blind pool coverage and candidate ledger by position.
3. Shortlisted dossiers and rejected discoveries.
4. Availability / human-context evidence table.
5. Minutes, role and underlying opportunity.
6. Fixture and positional exploitation.
7. Haul routes and downside.
8. Model comparison and disagreement audit.
9. Squad, transfer and chip implications.
10. Best alternative, unresolved questions and information checkpoints.

Label important claims **Fact**, **Inference**, or **Unresolved**. Cite original sources and distinguish publication time from retrieval time.
