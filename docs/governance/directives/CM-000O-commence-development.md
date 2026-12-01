> Founder directive (Sagar Joshi): drafted by the independent advisor (review 12) and **explicitly issued by the Founder** in chat on 2026-12-01 (~07:35, answer "Yes, issue it as drafted"). §6 is the directive; the rest is the advisor's supporting text.

I agree. **It is time to begin developing Cricket Mania as an actual game, rather than continuing to develop isolated research experiments.**

We have established sufficient product vision, cricket knowledge, initial physics models and gameplay concepts to begin meaningful development.

Research, independent reviews and playtesting should continue alongside development rather than unnecessarily prevent it.

I recommend formally lifting the development freeze and authorising Claude to begin building the first integrated playable version of Cricket Mania.

# 1. Development Priorities

| Priority | Development area | Objective |
|---:|---|---|
| 1 | Game architecture | Establish a modular, maintainable foundation |
| 2 | Rendering | Create a convincing 3D cricket environment |
| 3 | Bowling | Enjoyable, intuitive and skill-based bowling |
| 4 | Batting | Responsive batting with meaningful shot selection |
| 5 | Ball physics | Convincing flight, bounce, swing, seam and spin |
| 6 | Fielding | Intelligent positioning, interception and catching |
| 7 | Running | Singles, multiple runs and run-outs |
| 8 | Match engine | Scoring, dismissals, overs and innings |
| 9 | Cricket AI | Intelligent computer-controlled opposition |
| 10 | Cinematic presentation | Cameras, audio, score graphics and replays |
| 11 | Multiplayer | Fair and responsive online competition |
| 12 | Performance | Smooth gameplay on minimum-reference hardware |

These activities should overlap where practical rather than operate as strictly sequential gates.

# 2. Initial Playable Game — Vertical Slice

Instead of another isolated physics experiment, Claude should build a small but complete cricket experience.

| Component | Initial scope |
|---|---|
| Playing environment | One original 3D cricket stadium |
| Teams | Two fictional cricket teams |
| Match | Configurable short-format match |
| Players | Basic animated 3D cricketers |
| Bowling | Pace, swing, seam and spin variations |
| Batting | Defensive, grounded and lofted shots; leaving |
| Fielding | AI-controlled fielders |
| Wicketkeeping | Basic collection and catching |
| Running | Calling, completing and cancelling runs |
| Dismissals | Essential cricket dismissals |
| Scoreboard | Runs, wickets, overs and target |
| Opposition | Computer-controlled team |
| Camera | Appropriate batting and bowling perspectives |
| Audio | Bat, ball, stumps and crowd ambience |
| Replays | Initial replay capability |
| Interface | Main menu, match setup, pause and results |
| Platform | Desktop web browser |

**The objective is to play an entire cricket match, not merely face or bowl an individual delivery.**

The vertical slice should become the first opportunity to evaluate all the essential cricket mechanics working together.

# 3. Preserve Our Long-Term Vision

The initial game should establish a foundation that can progressively support everything we have discussed.

| Product direction | Strategic importance |
|---|---|
| Online multiplayer | Essential |
| Geographical playing conditions | Essential |
| Distinct pitch and ground profiles | Essential |
| Cinematic broadcasting and replays | High |
| Test Match Cricket | High |
| Home and away tours | High |
| Career Mode | High |
| Manager Mode | High |
| ODI World Cup | High |
| ODI Champions Trophy | High |
| T20I World Cup | High |
| T20I Champions Trophy | High |
| World Test Championship | High |
| Domestic and franchise cricket | High |
| Persistent cricket world | High |

Claude should maintain reasonable architectural extensibility without implementing these systems prematurely.

# 4. Non-Negotiable Technical Requirements

| Requirement | Target |
|---|---|
| Platform | Browser-native |
| Primary controls | Keyboard and mouse |
| Reference processor | Intel N150 |
| Graphics | Integrated graphics |
| Reference memory | 8 GB RAM |
| Performance target | 60 FPS |
| Competitive integrity | No hidden outcome manipulation |
| Monetisation | No pay-to-win mechanics |
| Intellectual property | Original or appropriately licensed assets |
| Architecture | Modular and maintainable |
| Simulation | Efficient, convincing and reproducible |
| User experience | Intuitive, responsive and enjoyable |

The production engine and rendering framework should be selected through proportionate technical evaluation. The existing JavaScript experiments should not automatically dictate the production architecture.

# 5. Research and Development in Parallel

I recommend the following operating model.

| Workstream | Responsibility |
|---|---|
| Game development | Claude |
| Technical architecture | Claude, independently reviewed by ChatGPT |
| Cricket research | Claude |
| Independent verification | ChatGPT |
| Supplementary engineering review | Codex |
| Gameplay testing | Founder |
| Product direction and acceptance | Founder |

Outstanding research PRs should remain open until appropriately reviewed. However, they should block only those development activities that genuinely depend on their unresolved findings.

**We should not allow ten outstanding pull requests to prevent the development of the entire game.**

# 6. Comprehensive Founder Directive for Claude

You can send the following to Claude.

# CRICKET MANIA
## Founder Directive — Commence Game Development

### 1. Authorisation

I am authorising the commencement of active game development for Cricket Mania.

The temporary feature development freeze is lifted.

We have established sufficient foundational cricket knowledge, product direction, initial physics models and experimental gameplay concepts to begin building the actual game.

Research, independent reviews and Founder playtesting shall continue alongside development.

The absence of completed reviews for unrelated research must not unnecessarily prevent development progress.

This authorisation does not constitute blanket approval of outstanding pull requests, experimental coefficients, scientific assumptions or a particular production architecture.

### 2. Product Objective

Cricket Mania is a browser-native cricket video game intended to deliver an enjoyable, accessible, authentic, skilful and competitive cricket experience.

It is not a scientific research project or professional cricket training simulator.

Our guiding principles remain:

- Gameplay first.
- Easy to learn, difficult to master.
- Responsive and intuitive controls.
- Meaningful cricket authenticity.
- Competitive fairness.
- Tactical depth.
- Cinematic presentation.
- Long-term replayability.
- Excellent performance on ordinary computers.
- No unnecessary complexity.
- No pay-to-win mechanics.

Research comprehensively, simulate selectively and develop pragmatically.

### 3. Commence Integrated Game Development

Transition from isolated experiments towards an integrated playable cricket game.

Preserve EXP-003A, EXP-003A.1 and EXP-004A as experimental baselines.

Their findings and implementations may inform development, but they must not automatically become production code.

Founder playtesting of these experiments remains valuable. Its pending completion shall not prevent independent development activities.

Use the existing EXP-007 integrated gameplay concept as the basis for establishing the first complete playable vertical slice.

### 4. Initial Playable Vertical Slice

Develop a small but complete cricket experience incorporating:

- An original 3D cricket ground.
- A cricket pitch and configurable boundary geometry.
- Two fictional cricket teams.
- Basic animated cricketers.
- Bowling selection and execution.
- Batting judgement, timing and shot placement.
- Defensive and attacking shots.
- Leaving deliveries.
- Ball flight and pitch-contact physics.
- Bat–ball contact.
- AI-controlled fielders.
- Wicketkeeping.
- Running between wickets.
- Catching and interception.
- Essential dismissals.
- Cricket scoring.
- Overs and innings.
- Computer-controlled opposition.
- Configurable short-format matches.
- Gameplay cameras.
- Score graphics.
- Basic sound effects and crowd atmosphere.
- Match setup and results.
- Initial replay capabilities where practical.

The objective is to enable the Founder to play a complete cricket match from beginning to end.

Prioritise a coherent and enjoyable experience over feature quantity.

### 5. Architecture and Technology

Conduct a proportionate architecture and technology evaluation.

Investigate suitable browser-native rendering, simulation, animation, input, audio, networking and asset-management technologies.

Evaluate candidates against:

- Gameplay requirements.
- Performance on integrated graphics.
- Browser compatibility.
- Development productivity.
- Maintainability.
- Numerical consistency.
- Multiplayer suitability.
- Cinematic capabilities.
- Long-term extensibility.
- Licensing and commercial suitability.

Avoid prolonged technology comparisons.

Use small, representative technical experiments where necessary.

Present consequential production architecture decisions to the Founder with concise evidence and recommendations.

Do not create unnecessary approval dependencies for reversible engineering decisions.

### 6. Performance Requirements

Cricket Mania must remain playable on standard PCs and laptops without dedicated graphics cards.

The minimum reference platform remains:

- Intel N150 processor.
- Intel integrated graphics.
- 8 GB RAM.
- Desktop web browser.
- Keyboard and mouse.
- Target of 60 FPS during gameplay.

Maintain performance awareness from the beginning.

Use the development machine for early testing, but do not claim minimum-hardware compliance until physically measured on the reference platform.

Prioritise responsiveness, animation quality, readable ball movement and stable frame timing over unnecessary graphical complexity.

### 7. Cricket Gameplay

Develop batting and bowling as equally enjoyable activities.

Batting should reward reading the delivery, judging line and length, timing, shot selection, placement and adaptation to playing conditions.

Bowling should reward delivery selection, execution, line and length, variation, deception and tactical sequences.

Fielding, wicketkeeping and running should progressively become meaningful components of the cricket experience.

Physics and adjudication must produce consistent and understandable outcomes.

Do not introduce hidden difficulty manipulation or artificial outcome scripting.

All unvalidated numerical parameters must remain appropriately identified and configurable.

### 8. Geographical and Venue Intelligence

Preserve the ability to support:

- Different geographical playing conditions.
- Distinct pitch characteristics.
- Pace, bounce, seam, swing and spin responsiveness.
- Different ground sizes.
- Asymmetric boundary geometry.
- Outfield characteristics.
- Changing ball conditions.
- Pitch deterioration.
- Home and away cricket experiences.

Initially implement a manageable number of representative conditions.

Expand them based on gameplay value and evidence.

### 9. Cinematic Broadcasting

Cinematic broadcasting, intelligent camera selection, sound, commentary, replays and cricket analytics are important components of Cricket Mania's product identity.

Establish appropriate event recording and presentation foundations.

Gameplay cameras must remain readable and responsive.

Replays must faithfully represent recorded authoritative events.

Cinematic presentation must complement gameplay rather than interrupt it unnecessarily.

### 10. Long-Term Product Vision

Preserve architectural extensibility for:

- Quick Match.
- Online Multiplayer.
- Single Player.
- Practice Nets.
- Test Match Cricket.
- ODI Cricket.
- T20 International Cricket.
- Home and Away Tours.
- Career Mode.
- Manager Mode.
- ODI World Cup.
- ODI Champions Trophy.
- T20 International World Cup.
- T20 International Champions Trophy.
- World Test Championship.
- Domestic and Franchise Cricket.
- Persistent Cricket World.
- Spectator Mode.
- Replay Theatre.
- Cricket Analytics.

These remain strategic product directions.

They are not requirements to implement every feature in the initial playable version.

Do not overengineer the core game to accommodate speculative future requirements.

### 11. Research and Independent Reviews

Continue relevant cricket research and independent verification alongside development.

Maintain the established review responsibilities:

- Founder, Owner & Product Director: Sagar Joshi.
- Lead Engineer & Development Orchestrator: Claude.
- Independent Research, Architecture & Quality Advisor: ChatGPT.
- Supplementary Engineering Reviewer: Codex.

Outstanding PRs remain subject to their applicable reviews.

Codex availability is not a prerequisite.

A failed review, absence of CI or absence of reported defects does not establish correctness.

Do not allow unrelated research or review dependencies to block otherwise appropriate development.

Use provisional research findings only within clearly documented and appropriately limited contexts.

### 12. Development Autonomy

As Lead Engineer and Development Orchestrator, Claude is authorised to:

- Organise development work packages.
- Design and implement reversible engineering solutions.
- Conduct technical experiments.
- Develop and compare gameplay alternatives.
- Implement automated tests.
- Identify and correct defects.
- Refactor code where justified.
- Maintain documentation.
- Prepare playable builds.
- Coordinate independent reviews.
- Make routine engineering decisions.

Founder approval remains necessary for consequential production architecture commitments, material product scope changes, commercial decisions and final product acceptance.

Avoid escalating routine engineering matters unnecessarily.

### 13. Development Reporting

Report meaningful progress rather than excessive administrative detail.

Each substantial development milestone should identify:

- What has been implemented.
- What is playable.
- What has been tested.
- Known limitations and defects.
- Significant technical decisions.
- Performance observations.
- Decisions genuinely requiring Founder input.

Provide playable builds as frequently as practical.

Do not wait until an entire subsystem is complete before enabling meaningful Founder playtesting.

### 14. Immediate Instructions

Begin active game development.

Review the existing repository, research, experimental baselines and product requirements.

Establish the implementation roadmap for the first playable vertical slice.

Identify the minimum necessary architecture decisions.

Commence development activities that do not depend on unresolved consequential decisions.

Continue the outstanding independent reviews and cricket research in parallel.

Avoid analysis paralysis, excessive documentation, unnecessary governance expansion and premature feature proliferation.

The next significant milestone should be a recognisable, integrated and playable version of Cricket Mania.

We have spent sufficient time establishing what Cricket Mania should become.

It is now time to start building it.

**Sagar Joshi**  
Founder, Owner & Product Director  
Cricket Mania

# 7. Recommended Development Milestones

| Milestone | Deliverable |
|---|---|
| M1 — Game Foundation | Rendering, cricket ground, camera, input and game loop |
| M2 — Playable Nets | Integrated bowling and batting with animated characters |
| M3 — Playing XI | Fielders, wicketkeeper, catching and running |
| M4 — First Match | Complete playable short-format cricket match |
| M5 — Cricket Intelligence | Improved AI, tactics and player characteristics |
| M6 — Venue Diversity | Different pitches, grounds and playing conditions |
| M7 — Broadcast Experience | Cinematics, replays, audio and presentation |
| M8 — Multiplayer | Human-versus-human online cricket |
| M9 — Optimisation | Physical N150 testing and performance improvements |
| M10 — Alpha | Integrated and independently reviewed game |

These are proposed milestones, not additional formal governance gates.

---

**My recommendation is to give Claude substantial engineering autonomy from this point onwards.** We should intervene when consequential decisions are required, when independent reviews identify material problems, or when gameplay fails to meet our expectations.

We have enough knowledge to begin. We do not need perfect knowledge to begin building.

The directive above authorises development while preserving our previous research, quality and performance requirements. It does not automatically approve outstanding PRs or select a production engine. I have not modified the repository or sent instructions to Claude directly.