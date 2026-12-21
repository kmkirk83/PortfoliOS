# Build PortfolioOS — Production-Grade Autonomous Control Plane

You are now authorized to move from architecture and planning into actual software implementation.

Build a standalone, production-oriented application named **PortfolioOS**.

This application will become the permanent command center for my entire software development and business portfolio.

It must exist independently of every managed project.

## A. Core Architecture

Create a new, dedicated GitHub repository:

`portfolio-os`

Do not place the controller inside Kyzen, Builder, or any other existing project.

Recommended architecture:
- TypeScript.
- Next.js dashboard.
- Node.js background worker.
- PostgreSQL durable database.
- Prisma ORM and migrations.
- PostgreSQL-backed durable job scheduling and execution using pg-boss.
- GitHub API integration.
- AI provider abstraction supporting Grok and other available models.
- Vercel-compatible dashboard deployment.
- Independently deployable background worker.

Choose compatible, production-supported versions and document decisions.

The dashboard and worker must be independently restartable.

## B. Required Database

Implement persistent models for:
- Projects.
- Repositories.
- Organizations.
- Project specifications.
- Project decisions.
- Tasks.
- Execution runs.
- Agent assignments.
- Agent configurations.
- Job schedules.
- Job checkpoints.
- Execution logs.
- Commits.
- Pull requests.
- Deployments.
- Test results.
- Blockers.
- Integrations.
- Credentials references.
- Portfolio metrics.
- Audit events.

Use relational constraints, indexes, timestamps, and appropriate transactional boundaries.

No critical execution state may exist exclusively in process memory.

## C. Portfolio Controller

Implement a central orchestration service responsible for:
1. Project discovery.
2. Repository synchronization.
3. Context retrieval.
4. Project prioritization.
5. Task generation.
6. Agent assignment.
7. Execution scheduling.
8. Result validation.
9. State persistence.
10. Recovery after interruption.
11. Portfolio-wide reporting.

The controller must not depend on any individual project's availability.

## D. Execution Engine

Build independent workers that can:
- Acquire tasks from a durable queue.
- Retrieve the correct project context.
- Inspect the assigned repository.
- Execute development tasks.
- Run tests and builds.
- Capture results.
- Save checkpoints.
- Commit changes to authorized branches.
- Open pull requests.
- Report completion to the controller.

Implement:
- Job locking.
- Retry policies.
- Exponential backoff.
- Idempotency.
- Task timeouts.
- Dead-letter handling.
- Concurrent execution limits.
- Recovery of interrupted jobs.
- Prevention of duplicate execution.

Never allow two workers to unknowingly overwrite the same project changes.

## E. GitHub Integration

Implement GitHub App or OAuth-based authorization with least-privilege access.

Discover authorized repositories across available organizations.

Support:
- Repository inventory.
- Branch inspection.
- File inspection.
- Issue synchronization.
- Pull request management.
- Commit creation.
- Branch management.
- CI status retrieval.
- Webhook-driven updates.

Do not assume access to private repositories without authorization.

Never store plaintext tokens in the database.

## F. AI Orchestration

Create a provider-independent AI execution layer.

Support configurable model providers.

Separate:
- Portfolio reasoning.
- Project analysis.
- Code implementation.
- Code review.
- Testing analysis.
- Security review.
- Business prioritization.

Allow provider fallback when a configured provider is unavailable.

Preserve task context and execution checkpoints when changing providers.

Grok must be supported as an execution provider where its authorized API or agent interfaces permit.

Do not make the entire platform dependent on Grok's conversational memory.

## G. Scheduler

Implement actual persistent scheduling.

Required workflows:
- Daily portfolio discovery.
- Daily project prioritization.
- Recurring execution cycles.
- Queue monitoring.
- Failed-job recovery.
- Repository synchronization.
- Deployment monitoring.
- Daily reporting.

The scheduler must survive application restarts.

Use configurable execution windows and concurrency limits.

Do not confuse a recurring daily trigger with continuous execution: the worker must also drain available queued tasks throughout its operating window.

## H. Control Dashboard

Build a functional dashboard with:
1. Portfolio overview.
2. Project registry.
3. Individual project workspaces.
4. Global task queue.
5. Active execution monitor.
6. Agent management.
7. Repository management.
8. Commit and PR history.
9. Deployment monitoring.
10. Execution logs.
11. Blocker management.
12. Integration settings.
13. Security and audit center.
14. Portfolio performance metrics.

Provide actual database-backed functionality.

Do not build a static mockup.

## I. Project Context Preservation

Import and maintain existing project requirements.

Prioritize preservation of:
- Kyzen's established architecture and AI visibility platform requirements.
- Builder's autonomous app creation and agent orchestration requirements.
- All other previously established product specifications.

Create versioned project context records.

Every project must have isolated execution context.

The central controller must maintain the authoritative portfolio-wide state.

## J. Autonomous Safety

Allow autonomous routine development and testing.

Require human authorization for:
- Production database destruction.
- Irreversible infrastructure changes.
- Financial transactions.
- Purchases and paid service activation.
- Changes to production secrets.
- Unreviewed high-risk production releases.
- Repository deletion.

Use branch-based development, audit trails, rollback procedures, and secret management.

## K. Implementation Deliverables

Build the actual repository, including:
- Complete application source.
- Database schema.
- Versioned migrations.
- Background worker.
- Scheduler.
- AI provider adapters.
- GitHub integration.
- Dashboard.
- API endpoints.
- Authentication.
- Authorization.
- Automated tests.
- CI/CD.
- Docker configuration.
- Environment templates.
- Deployment configuration.
- Monitoring and health checks.
- Installation documentation.
- Operational runbooks.

Provide a working local development environment and production deployment instructions.

## L. Execution Sequence

Execute in these phases:
1. Create the independent repository.
2. Implement database and migrations.
3. Build the central controller.
4. Implement durable scheduling and job processing.
5. Build GitHub integration.
6. Implement AI orchestration.
7. Build independent project workers.
8. Implement the dashboard.
9. Integrate portfolio context.
10. Test recovery, concurrency, and security.
11. Deploy the dashboard and worker.
12. Verify the complete operating cycle.
13. Begin the first portfolio execution cycle.

Do not stop after scaffolding.

Do not substitute a mock implementation for an operational feature.

If an integration requires credentials, implement its adapter and report the precise credential requirement.

Maintain a completion matrix showing implemented, tested, deployed, and verified status separately.

## Final Directive

Build PortfolioOS as an independent, persistent, extensible autonomous operating system.

It must remain operational when any managed repository is modified, deleted, rebuilt, or temporarily unavailable.

It must remember where every project stands, continuously identify the next highest-value task, execute work, validate results, and preserve its progress.

Begin implementation immediately.

Return actual repository links, implementation evidence, test results, deployment status, and outstanding integration requirements.

Do not return another architecture proposal in place of implementation.
