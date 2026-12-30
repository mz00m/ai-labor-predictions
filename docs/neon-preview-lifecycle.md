# Preview database capacity

JobsData uses Vercel-managed Neon preview branching. New Git preview branches may require separate database branches; archived branches still occupy the Free plan's ten branch allocation. A quota rejection occurs before application build logs appear.

## Deployment policy

Automated weekly digest, backfill and fact-check branches retain GitHub's Validate Data & Build workflow but do not automatically consume a Vercel database branch. Main and normal feature branches keep existing deployment behavior. Request a **Preview** deployment explicitly when an automated content change warrants rendered QA (or create a dedicated feature branch). Never promote it merely to work around a preview failure.

## Capacity response

The existing preview inventory workflow is read-only and reports capacity as 7/10 warning and 9/10 critical. The review should include every database branch, including archived branches. For a different plan, update the configured branch alert threshold deliberately; the default is a ten-slot warning baseline, not a claim that paid tiers reject at ten.

Review candidates against exact Git branches and all open pull requests. Retain the default/production branch, protected branches, branches with descendants, shared stewardship branches, and active PR previews. Archive is not deletion. Review for unique test data before explicitly authorizing deletion of named stale previews. Do not automatically delete old databases just because their PRs are closed.

For a sustained load that exceeds Free capacity, request explicit approval to upgrade the Vercel-managed Neon plan; do not change production credentials, branch, or deployment. Keep cleanup review even on paid plans to control usage costs.

## Verification

Check Actions validation on the excluded branch and verify from the Vercel deployment list and Neon console that a Git push to a new excluded branch creates no preview database. Verify a normal feature branch can still deploy. Production remains unchanged.
