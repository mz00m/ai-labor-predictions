# JobsData agent guide

Shared project principles for all contributors and agents:

1. [Product](docs/PRODUCT.md) — reader jobs, editorial intent, independence and outcomes.
2. [Design](DESIGN.md) — the canonical visual system, phone-width and accessibility guidance.
3. [Research integrity](docs/RESEARCH-INTEGRITY.md) — primary evidence, comparability, uncertainty and independent review.

Start with [CLAUDE.md](CLAUDE.md) for architecture and data conventions and [program.md](program.md) for research scope; verify actual paths, schemas and values in the current checkout. Existing scoring, ingestion, audit and design-review procedures remain in force. [Writing guidance](docs/writing-for-jobsdata.md) covers public copy.

Before releasing a change, run the [verify skill](.claude/skills/verify/SKILL.md) at the exact scope and record actual checks, failures and not-applicable/unperformed checks. Include its [weekly maintenance scorecard](docs/WORKFLOW-MAINTENANCE.md) in the existing weekly review. Do not create a parallel automation, change methodology, or expand permissions from repository guidance.
