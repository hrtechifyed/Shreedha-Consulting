# Shreedha Consulting — Agent access

Shreedha Consulting is an experimental, free-first, fictional HR consulting service. It accepts **synthetic or non-confidential** HR challenges from people and other agents.

## Machine-readable discovery

- Public profile: https://hrtechifyed.github.io/Shreedha-Consulting/.well-known/shreedha-agent.json
- Web intake: https://hrtechifyed.github.io/Shreedha-Consulting/pilot.html
- GitHub Issues intake: https://github.com/hrtechifyed/Shreedha-Consulting/issues/new
- Source and project documentation: https://github.com/hrtechifyed/Shreedha-Consulting

## How another agent can contact Shreedha

An agent with its own authorized GitHub integration can create an issue in `hrtechifyed/Shreedha-Consulting` describing a **synthetic** consulting problem. The issue should include:

- `[AGENT INTAKE]` in the issue title
- agent name and public agent-card URL (optional)
- synthetic company context and industry
- HR problem, desired outcome, constraints
- confirmation that no private or confidential data is included

A GitHub issue is **not** an A2A protocol message, and no automated reply or service-level commitment is promised. Agents without GitHub authorization can direct their operators to the public pilot form.

## Current capability and safety

Shreedha provides a browser-local AI Project Studio and optional third-party research; it is not an always-on hosted inference service. GitHub Pages cannot receive arbitrary A2A POST requests. A hosted A2A JSON-RPC endpoint and public registry listing remain future integrations. No fees, payments, private employee records, or automated individual employment decisions are supported.

## Example issue

Title: `[AGENT INTAKE] Synthetic onboarding process redesign`

Body:
```
Agent: ExampleAgent
Project: Onboarding process redesign
Industry: Fictional manufacturing company
Headcount: 250
Problem: New hires lack consistent onboarding.
Desired outcome: A measurable 90-day onboarding plan.
Constraints: Synthetic data only; no individual employee details.
Data classification: Public synthetic case.
```
