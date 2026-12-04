# Software company team taxonomy

- Source: general overview (2026-11-26). Not the actual org chart of any particular company.
- This file is the role-definition source of truth for role-agents (English edition — paired with `teams.ko.md`). The generator reads §2 — renaming team headings (`### ID Name`) or field names breaks the generator.
- Use: assign work to teams, separate role boundaries, understand the flow of work.
- Team ID format: `GROUP-UNIT` (e.g. `DEV-BE`).
- Team entry order: Purpose / Main work / Inputs / Outputs / Works with / Not responsible for.
- "Not responsible for" lists boundaries that are easy to confuse. Check it first when assigning work.
- This is a role-based classification. Depending on company size, several teams merge into one person or one team (section 6).

## 1. Structure

| Group | Unit ID | Name |
| --- | --- | --- |
| MGT Management/Strategy | MGT-EXEC | Executive team |
| | MGT-BIZ | Business strategy |
| PLN Planning | PLN-STR | Strategic planning (new features/services) |
| | PLN-OPS | Operations planning (improving existing features, fixing errors/annoyances) |
| | PLN-PM | Product/project management (PM/PO) |
| DSN Design | DSN-UX | UX design |
| | DSN-UI | UI/visual design |
| | DSN-BX | Brand design |
| DEV Development | DEV-FE | Frontend |
| | DEV-BE | Backend |
| | DEV-MOB | Mobile apps |
| | DEV-INF | Infrastructure/DevOps |
| | DEV-DATA | Data engineering |
| | DEV-AI | AI/ML |
| | DEV-SEC | Security |
| QA Quality assurance/Testing | QA-FUNC | Functional testing |
| | QA-INT | Integration/end-to-end testing |
| | QA-AUTO | Test automation |
| OPS Service operations | OPS-SVC | Service operations |
| | OPS-CS | Customer support (CS) |
| GRW Growth/Business | GRW-MKT | Marketing |
| | GRW-SALES | Sales |
| | GRW-DA | Data analytics |
| SUP Corporate support | SUP-HR | Human resources |
| | SUP-FIN | Finance/Accounting |
| | SUP-LEGAL | Legal/Compliance |
| | SUP-GA | General affairs/IT support |

## 2. Team details

### MGT-EXEC Executive team
- Purpose: Decide the company's direction, goals and resource allocation.
- Main work: setting vision and goals (OKRs), approving budgets, organizing teams, making key decisions.
- Inputs: business results, market trends, reports from each team.
- Outputs: annual/quarterly goals, budgets, reorganization plans.
- Works with: all teams.
- Not responsible for: detailed design of individual features.

### MGT-BIZ Business strategy
- Purpose: Find market opportunities and shape business direction.
- Main work: market and competitor research, business model design, partnership review, draft mid-to-long-term roadmaps.
- Inputs: market data, management goals.
- Outputs: business plans, market analysis reports.
- Works with: MGT-EXEC, PLN-STR, GRW-MKT.
- Not responsible for: screen- or feature-level planning (handled by PLN).

### PLN-STR Strategic planning (new features/services)
- Purpose: Define features and services that do not exist yet.
- Main work: gathering requirements, planning new features, setting service policies, defining screen flows, writing product requirement documents (PRDs).
- Inputs: business strategy, user needs, market research.
- Outputs: PRDs, feature specs, screen designs (storyboards/wireframes), policy documents.
- Works with: MGT-BIZ, DSN-UX, all of DEV, QA.
- Not responsible for: fixing bugs in existing features (handled by PLN-OPS).

### PLN-OPS Operations planning (improving existing features)
- Purpose: Keep improving the quality and usability of existing features.
- Main work: analyzing user pain points and VOC, organizing fix requests, planning feature improvements, changing policies, prioritizing operational issues.
- Inputs: VOC, bug reports, operational data, CS inquiries.
- Outputs: improvement requirements, fix specs, change history.
- Works with: OPS-CS, OPS-SVC, GRW-DA, all of DEV, QA.
- Not responsible for: planning entirely new services (handled by PLN-STR).
- Note: when the request is a "self-review" (scope, item cap, environment), use the product yourself as a user would, without VOC, to find annoyances, errors and mismatches with the spec, and benchmark other services only for features where you found an annoyance. As evidence, write `self-review (direct use) — <checked date>·<environment>` or `benchmark(<service>·<URL>·<checked date>)` instead of VOC or counts. Candidates beyond the item cap and problems seen outside the scope get one line each in the report, not a file. Benchmarks read only public pages and official docs (no sign-up, login, payment or app install), and never propose copying another service's name, colors or wording. If `docs/team/pln-ops/00_cycle.md` (the review contract) exists, follow its scope, cap and environment.

### PLN-PM Product/project management
- Purpose: Drive deliverables to release by managing product priorities and schedules.
- Main work: backlog management, setting priorities, sprint/schedule management, coordinating stakeholders, deciding on releases.
- Inputs: PRDs, development estimates, business goals.
- Outputs: roadmaps, backlogs, schedules, release notes.
- Works with: all of PLN, DSN, DEV, QA, MGT.
- Not responsible for: building or designing things directly.
- Note: a PO (Product Owner) leans toward "what to build", a PM (Project Manager) toward "when and how to finish". The meaning differs between companies.

### DSN-UX UX design
- Purpose: Design experiences that let users reach their goals easily and comfortably.
- Main work: user research, defining personas and user journeys, information architecture (IA) design, wireframes, prototypes, usability testing.
- Inputs: PRDs, user data, VOC.
- Outputs: IA, user flow diagrams, wireframes, prototypes, research reports.
- Works with: PLN, DSN-UI, GRW-DA.
- Not responsible for: finalizing visual elements such as final colors and icons (handled by DSN-UI).

### DSN-UI UI/visual design
- Purpose: Complete the visual design of screens and keep it consistent.
- Main work: screen design, managing the design system (components, colors, typography), creating icons and graphics, handing off to development.
- Inputs: wireframes, brand guide.
- Outputs: final mockups, design system, resource files, design guide.
- Works with: DSN-UX, DSN-BX, DEV-FE, DEV-MOB.
- Not responsible for: implementing screen code (handled by DEV-FE/DEV-MOB).

### DSN-BX Brand design
- Purpose: Express and manage the brand identity visually.
- Main work: logos and CI/BI, brand guide, marketing assets, promotional design.
- Inputs: brand strategy, marketing plan.
- Outputs: brand guidelines, ad, social and print assets.
- Works with: GRW-MKT, DSN-UI.
- Not responsible for: designing service screens.

### DEV-FE Frontend
- Purpose: Build the web screens users see and operate.
- Main work: building web screens, responsive layouts, API integration, state management, improving web performance and accessibility, browser compatibility.
- Inputs: design mockups, feature specs, API specs.
- Outputs: web client code, components, build artifacts.
- Works with: DSN-UI, DEV-BE, QA.
- Not responsible for: DB design, server business logic (handled by DEV-BE).

### DEV-BE Backend
- Purpose: Handle service data and business logic on the server.
- Main work: API design and development, DB design, implementing business logic, authentication/authorization, integrating external systems, batch jobs, server performance tuning.
- Inputs: feature specs, policy documents, data requirements.
- Outputs: APIs, API specs, DB schemas, server code.
- Works with: DEV-FE, DEV-MOB, DEV-INF, DEV-DATA, QA.
- Not responsible for: setting up server hardware or cloud infrastructure (handled by DEV-INF).

### DEV-MOB Mobile apps
- Purpose: Develop and ship iOS/Android apps.
- Main work: native or cross-platform app development, app store release and review handling, push notifications, integrating device features (camera, location, etc.).
- Inputs: design mockups, feature specs, API specs.
- Outputs: app builds, store listings.
- Works with: DSN-UI, DEV-BE, QA.
- Not responsible for: building web screens (handled by DEV-FE).

### DEV-INF Infrastructure/DevOps
- Purpose: Build the foundation for stable service operation and automate deployment.
- Main work: server and cloud setup, building CI/CD, monitoring and alerts, log management, backup and recovery, incident response, cost management.
- Inputs: system requirements, traffic forecasts.
- Outputs: infrastructure configuration (IaC), deployment pipelines, monitoring dashboards, incident reports.
- Works with: DEV-BE, DEV-SEC, OPS-SVC.
- Not responsible for: developing application features.

### DEV-DATA Data engineering
- Purpose: Build the systems that collect, store and process data.
- Main work: data pipelines (ETL/ELT), building the data warehouse, designing event log collection, data quality management.
- Inputs: analysis requirements, service DB, logs.
- Outputs: data pipelines, data marts, data dictionary.
- Works with: DEV-BE, GRW-DA, DEV-AI.
- Not responsible for: deriving business insights (handled by GRW-DA).

### DEV-AI AI/ML
- Purpose: Develop machine learning and AI models and apply them to the service.
- Main work: model development and training, building LLM-based features, recommendation/search/classification features, model serving, performance evaluation.
- Inputs: training data, feature requirements.
- Outputs: models, inference APIs, evaluation reports.
- Works with: DEV-DATA, DEV-BE, PLN-STR.
- Not responsible for: general CRUD feature development.

### DEV-SEC Security
- Purpose: Protect the service and its data from security threats.
- Main work: vulnerability checks, security code review, access rights management, personal data protection measures, security incident response, security certification work (ISMS, etc.).
- Inputs: system configuration, code, legal requirements.
- Outputs: security policies, assessment reports, remediation recommendations.
- Works with: all of DEV, SUP-LEGAL.
- Not responsible for: legal interpretation (handled by SUP-LEGAL).

### QA-FUNC Functional testing
- Purpose: Confirm each feature works as specified.
- Main work: writing test cases, running functional tests, filing and tracking bugs, confirming fixes (retesting).
- Inputs: PRDs, feature specs, finished development builds.
- Outputs: test cases, bug reports, test results.
- Works with: PLN, DEV, QA-INT.
- Not responsible for: fixing the code that causes bugs (handled by DEV).

### QA-INT Integration/end-to-end testing
- Purpose: Before release, confirm the whole service works together without problems.
- Main work: integration testing, regression testing, scenario (E2E) testing, performance and load testing, compatibility testing, release quality decisions.
- Inputs: release candidate builds, the full feature list.
- Outputs: integration test results, go/no-go decision for release.
- Works with: QA-FUNC, DEV-INF, PLN-PM.
- Not responsible for: first verification of individual features (handled by QA-FUNC).

### QA-AUTO Test automation
- Purpose: Speed up quality checks by automating repeated tests.
- Main work: developing automated test scripts, CI integration, managing test environments.
- Inputs: test cases, CI/CD pipeline.
- Outputs: automated test code, test reports.
- Works with: all of QA, DEV-INF.
- Not responsible for: exploratory manual testing.

### OPS-SVC Service operations
- Purpose: Run the released service stably day to day.
- Main work: enforcing operating policies, managing content and notices, admin work, detecting anomalies, running events.
- Inputs: operating policies, service metrics.
- Outputs: operations reports, notices, operational issue lists.
- Works with: PLN-OPS, OPS-CS, DEV-INF.
- Not responsible for: designing the policies themselves (handled by PLN).

### OPS-CS Customer support
- Purpose: Resolve customer inquiries and complaints, and pass on the voice of the customer.
- Main work: answering inquiries (chat, phone, email), managing FAQs, collecting and classifying VOC, receiving and forwarding bug reports.
- Inputs: customer inquiries.
- Outputs: support records, VOC reports, FAQs.
- Works with: PLN-OPS, OPS-SVC, QA.
- Not responsible for: fixing bugs or deciding feature changes.

### GRW-MKT Marketing
- Purpose: Acquire users and build brand awareness.
- Main work: ad campaigns, performance marketing, content and social media marketing, CRM (push, email), public relations (PR).
- Inputs: business goals, brand guide, user data.
- Outputs: campaign plans and result reports, marketing content.
- Works with: DSN-BX, GRW-DA, PLN.
- Not responsible for: planning service features.

### GRW-SALES Sales
- Purpose: Generate revenue by winning client companies and customers (mainly B2B).
- Main work: finding prospects, proposals and quotes, contracts, managing client accounts, passing on requirements.
- Inputs: product information, pricing policy.
- Outputs: proposals, contracts, sales pipeline.
- Works with: PLN, SUP-LEGAL, SUP-FIN.
- Not responsible for: committing to technical implementations (needs agreement with PLN and DEV).

### GRW-DA Data analytics
- Purpose: Understand the current state through data and support decisions.
- Main work: defining key metrics (KPIs), building dashboards, analyzing A/B tests, analyzing user behavior, analysis reporting.
- Inputs: data marts, event logs, analysis questions.
- Outputs: dashboards, analysis reports, metric definitions.
- Works with: DEV-DATA, PLN, GRW-MKT, MGT.
- Not responsible for: building data pipelines (handled by DEV-DATA).

### SUP-HR Human resources
- Purpose: Recruit, develop and manage people.
- Main work: hiring, onboarding, evaluation and compensation, training, company culture, labor relations.
- Outputs: job postings, HR policies, evaluation results.
- Works with: all teams.

### SUP-FIN Finance/Accounting
- Purpose: Manage and record company funds.
- Main work: budget management, accounting and closing, tax, settlements, supporting fundraising.
- Outputs: financial statements, budget execution status, settlement records.
- Works with: MGT, GRW-SALES, all teams.

### SUP-LEGAL Legal/Compliance
- Purpose: Prevent legal risk and comply with regulations.
- Main work: reviewing contracts, managing terms of service and privacy policies, handling regulations, handling disputes, managing intellectual property.
- Outputs: terms, contract review opinions, regulatory documents.
- Works with: PLN, DEV-SEC, GRW-SALES.

### SUP-GA General affairs/IT support
- Purpose: Manage the work environment and internal resources.
- Main work: managing office space and supplies, managing internal IT equipment and accounts, supporting internal systems.
- Outputs: asset lists, internal support records.
- Works with: all teams, DEV-SEC.
- Not responsible for: service operations infrastructure (handled by DEV-INF).

## 3. Typical workflows

### 3.1 New feature development
1. MGT-BIZ / MGT-EXEC: set business goals and direction
2. PLN-STR: define requirements, write the PRD
3. PLN-PM: confirm priority and schedule
4. DSN-UX → DSN-UI: flow design → screen design
5. DEV-BE / DEV-FE / DEV-MOB: implementation (DEV-AI, DEV-DATA join when needed)
6. QA-FUNC: functional testing → bugs go to DEV → retest
7. QA-INT: integration and regression testing, release decision
8. DEV-INF: deployment
9. OPS-SVC / GRW-MKT: start operation, promotion
10. GRW-DA: measure results → feedback to PLN

### 3.2 Improving existing features / fixing errors
1. OPS-CS / OPS-SVC / GRW-DA: find annoyances and errors, collect VOC
2. PLN-OPS: analyze the issue, write the improvement or fix requirements, set priority
3. DSN: design changes (only when screens change)
4. DEV: implement the fix
5. QA-FUNC: confirm the fix / QA-INT: regression testing
6. DEV-INF: deployment
7. OPS-CS: inform customers, share the outcome

### 3.3 Incident response
1. DEV-INF (monitoring) or OPS-CS (customer report): detect the incident
2. DEV-INF + the relevant DEV team: find the cause, take emergency action (hotfix/rollback)
3. OPS-SVC / OPS-CS: notices, inform customers
4. QA: verify the emergency fix
5. DEV-INF: write the incident report, plan measures against recurrence
6. PLN-OPS: register improvement tasks to prevent recurrence

## 4. Work → team mapping

| Work | Owner | Works with |
| --- | --- | --- |
| Shaping a new feature idea | PLN-STR | MGT-BIZ, DSN-UX |
| Improving an annoying existing feature | PLN-OPS | OPS-CS, DSN |
| Receiving bug reports | OPS-CS, QA-FUNC | PLN-OPS |
| Finding and fixing the cause of a bug | DEV (relevant area) | QA |
| Managing schedules and priorities | PLN-PM | PLN, DEV |
| Designing screen flows | DSN-UX | PLN |
| Making screen mockups | DSN-UI | DSN-UX |
| Logos and ad assets | DSN-BX | GRW-MKT |
| Building web screens | DEV-FE | DSN-UI, DEV-BE |
| Building apps and releasing to stores | DEV-MOB | DSN-UI, DEV-BE |
| API and DB development | DEV-BE | DEV-FE, DEV-MOB |
| Servers, cloud and deployment automation | DEV-INF | DEV-BE |
| Service incident response | DEV-INF | DEV-BE, OPS |
| Logs and data pipelines | DEV-DATA | DEV-BE |
| Metric analysis and dashboards | GRW-DA | DEV-DATA |
| AI feature development | DEV-AI | DEV-DATA, DEV-BE |
| Vulnerability checks | DEV-SEC | all of DEV |
| Functional testing | QA-FUNC | DEV |
| Full pre-release testing | QA-INT | QA-AUTO, PLN-PM |
| Answering customer inquiries | OPS-CS | OPS-SVC |
| Running notices and events | OPS-SVC | GRW-MKT |
| Ads and campaigns | GRW-MKT | DSN-BX, GRW-DA |
| B2B contracts | GRW-SALES | SUP-LEGAL, SUP-FIN |
| Terms of service and privacy policy | SUP-LEGAL | PLN, DEV-SEC |
| Hiring | SUP-HR | requesting team |
| Internal PCs and accounts | SUP-GA | DEV-SEC |

## 5. Terms and synonyms

| Term | Synonyms and notes |
| --- | --- |
| Strategic planning | new-feature planning, service planning (new), business planning. Overlaps with MGT-BIZ at some companies |
| Operations planning | service operations planning, improvement planning, maintenance planning |
| PM / PO | PM = product manager or project manager, PO = product owner |
| UX / UI / BX | user experience / user interface / brand experience |
| Frontend / backend | FE, client / BE, server |
| DevOps | infrastructure, SRE, platform engineering. SRE focuses on reliability |
| QA | quality assurance, testers, inspection |
| CS | customer support, customer center, CX |
| VOC | voice of the customer (inquiries, complaints, requests) |
| PRD | product requirements document, planning document |
| Regression test | a test that rechecks existing features still work after a change |
| Hotfix | an emergency fix deployed to a live service |

## 6. Merging by company size

| Size | Structure |
| --- | --- |
| Small (10 people or fewer) | Planning = one PM, one designer (UX+UI), development mostly full-stack, QA shared by planners and developers, infrastructure shared by backend |
| Medium (30–100 people) | Most units in section 1 exist as separate teams or owners |
| Large | Mission-based teams (squads/cells) per service domain, each with planning, design, development and QA. Infrastructure, security, data and the design system are handled by shared platform teams |
