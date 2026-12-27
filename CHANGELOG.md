# Changelog

## 2026-08-07

### 🚀 Features

- Initial react-cloudflare-template
- Teamplte for typescript react apps, deployed to cloudflare
- Enhance Cloudflare setup and documentation
- Add hosting bootstrap snippet and enhance HomePage layout
- Enhance design system and branding features
- *(cloudflare)* Add Web Analytics and Observatory scheduled tests to infrastructure

### 🐛 Bug Fixes

- Include scripts and configs in knip entry points

### ⚙️ Refactoring & Performance

- Subdomain-only hosting and drop em dashes

### 🧰 Maintenance & Dependencies

- Format docs and mark setup-dev-env executable
- Update Pulumi actions in Cloudflare workflow to use custom action for preview and apply

## 2026-08-08

### 🧰 Maintenance & Dependencies

- Refactor Cloudflare setup to use edge-dns for bootstrap and remove deprecated action
- Update .gitignore to include environment files and secrets

## 2026-08-09

### 🚀 Features

- Add author credit link to DocsShell component

## 2026-08-10

### 🚀 Features

- Implement copyable snippets for create and hosting commands in HomePage
- Enhance documentation structure with ADR support and improve Markdown rendering
- Add Mermaid.js support for diagram rendering in documentation

### ⚙️ Refactoring & Performance

- Update project initialization and documentation for improved clarity and usability
- Streamline project initialization script and enhance README structure with placeholders

### 🧰 Maintenance & Dependencies

- Tighten quality gates
- *(deps-dev)* Bump @types/node in /infra/cloudflare
- *(deps-dev)* Bump typescript in /infra/cloudflare

### 📚 Documentation

- Note Dependabot skip for Pulumi secrets

## 2026-09-01

### 🚀 Features

- *(cloudflare)* Add optional Web Analytics integration and CI injection

### ⚙️ Refactoring & Performance

- *(cloudflare)* Remove CI injection for Web Analytics and update documentation for zone ownership

### 🧰 Maintenance & Dependencies

- Dependabot pins

## 2026-09-02

### 🧰 Maintenance & Dependencies

- Update references from agent-lifecycle-kit to Waykit in documentation and setup scripts

### 🎨 Styling

- Align Waykit table cells with Prettier

## 2026-09-03

### 🚀 Features

- Integrate PostHog for analytics tracking and add privacy routing

### 🐛 Bug Fixes

- Skip core-js postinstall and format PostHog secrets docs

### 🧰 Maintenance & Dependencies

- Update documentation for Waykit integration and clarify setup instructions
- Update .gitignore and AGENTS.md for MCP configuration and workspace clarity
- Add pulumi to toolchain installation in mise.toml
- Update core-js setting in pnpm-workspace.yaml to false

## 2026-09-06

### 🧰 Maintenance & Dependencies

- *(deps)* Bump @pulumi/pulumi in /infra/cloudflare (#26)
- *(deps-dev)* Bump @types/node in /infra/cloudflare (#25)
- *(deps-dev)* Bump @types/react-dom from 19.2.4 to 19.2.5 in /app (#24)
- *(deps-dev)* Bump oxlint from 1.77.0 to 1.80.0 in /app (#23)
- *(deps-dev)* Bump vite from 8.2.1 to 8.2.2 in /app (#21)
- *(deps-dev)* Bump wrangler from 4.120.0 to 4.126.0 in /app (#15)
- *(deps)* Bump mermaid from 11.12.0 to 11.17.2 in /app (#20)
- *(deps)* Bump @pulumi/cloudflare in /infra/cloudflare (#17)
- *(deps-dev)* Bump vitest from 4.1.10 to 4.1.11 in /app (#9)
- *(deps-dev)* Bump knip from 6.32.0 to 6.34.0 in /app (#22)

## 2026-09-11

### 🧰 Maintenance & Dependencies

- Dependabot fixes
- *(deps-dev)* Bump @vitejs/plugin-react from 6.0.5 to 6.1.1 in /app (#19)
- *(deps)* Bump app and Pulumi packages to latest current majors

## 2026-09-12

### 🐛 Bug Fixes

- *(deps)* Clear js-yaml and extract-zip Dependabot alerts (#27)

### 🧰 Maintenance & Dependencies

- Improve dependendabot & codeQL

## 2026-09-17

### 🧰 Maintenance & Dependencies

- Use local setup-pnpm-node composite

### 📚 Documentation

- Render readme status badges via shields.io

## 2026-09-20

### 🧰 Maintenance & Dependencies

- *(deps)* Batch dependabot updates (#40)
- Update MCP configuration and add SonarQube integration

## 2026-09-21

### 🧰 Maintenance & Dependencies

- Exclude workflows from sonar
- Publish existing Vitest coverage to SonarCloud
- Use SONARQUBE_API_TOKEN and SONARQUBE_ORG for SonarCloud
- Keep test files out of coverage reports
- Omit test folders, scripts, and Vite from coverage

## 2026-09-22

### 🧰 Maintenance & Dependencies

- Drop SonarCloud scan so automatic analysis can run

## 2026-09-24

### 🧰 Maintenance & Dependencies

- Code quality improvements

## 2026-10-01

### 🐛 Bug Fixes

- *(deps)* Apply Dependabot bumps and patch open advisories
- *(deps)* Raise transitive pins past the remaining advisories

## 2026-10-17

### 🐛 Bug Fixes

- *(deps)* Land open dependency updates and patched advisories

### 🧰 Maintenance & Dependencies

- Keep Dependabot lockfile updates with the manifest
- *(deps)* Bump the npm-minor-patch group across 1 directory with 2 updates

### 🎨 Styling

- Format Dependabot config for the pre-commit check

## 2026-10-18

### 🐛 Bug Fixes

- *(deps)* Pin sharp to 0.35.5 for the librsvg advisory
- *(deps)* Add source-map-js to dependencies and set version constraint
- *(deps)* Update source-map-js to version 1.2.2 in pnpm-lock.yaml

### 🧰 Maintenance & Dependencies

- *(deps)* Bump the npm-minor-patch group across 1 directory with 15 updates

## 2026-10-25

### 🧰 Maintenance & Dependencies

- *(deps)* Bump the npm-minor-patch group in /app with 8 updates
- *(deps)* Bump the npm-minor-patch group

## 2026-11-01

### 🐛 Bug Fixes

- *(deps)* Pin transitive packages past open dependabot advisories

### 🧰 Maintenance & Dependencies

- *(deps)* Bump the npm-minor-patch group in /app with 5 updates
- *(deps)* Bump the npm-minor-patch group

## 2026-11-08

### 🧰 Maintenance & Dependencies

- *(deps)* Bump the npm-minor-patch group in /app with 11 updates
- *(deps)* Bump @pulumi/pulumi

## 2026-11-15

### 🧰 Maintenance & Dependencies

- *(deps)* Bump the npm-minor-patch group in /app with 12 updates
- *(deps)* Bump the npm-minor-patch group
- *(deps-dev)* Bump jsdom from 30.1.3 to 31.0.0 in /app

## 2026-11-22

### 🧰 Maintenance & Dependencies

- *(deps)* Bump the npm-minor-patch group in /app with 11 updates
- *(deps)* Bump the npm-minor-patch group

## 2026-11-27

### 🚀 Features

- Update bin
- Enhance GitHub deploy secrets setup

### 🐛 Bug Fixes

- Read Cloudflare account and zone ids from hosting.yaml (MZW-195)
- Deploy the template when the account id is still a placeholder (MZW-195)
- Read the template account id from hosting.yaml (MZW-195)
- Commit template Cloudflare ids and clear them on init (MZW-195)

### ⚙️ Refactoring & Performance

- Remove CopyableSnippet component and associated tests; clean up index.css styles

### 📚 Documentation

- Update README and cloudflare-secrets documentation
- Update README and CI workflows to reflect changes in GitHub deploy

## 2026-11-28

### ⚙️ Refactoring & Performance

- Call setup-cloudflare-hosting on PATH
- *(init)* Share one product customizer (MZW-197)

### 🧰 Maintenance & Dependencies

- *(deps)* Update glob and minimatch versions to address security vulnerabilities
- Share template-family verify workflow (MZW-200)

### 📚 Documentation

- Point hosting bootstrap comments at the shared command
- Stop telling clones to set Cloudflare ids in GitHub

### 🧪 Testing

- *(ci)* Skip sibling repo checks on a lone checkout (MZW-200)

## 2026-11-29

### 🐛 Bug Fixes

- Contain customizer paths and linearize docs scans

### 🧰 Maintenance & Dependencies

- *(deps)* Bump the npm-minor-patch group
- *(deps-dev)* Bump @testing-library/jest-dom in /app
- *(deps)* Bump the npm-minor-patch group across 1 directory with 9 updates

## 2026-12-03

### 🚀 Features

- Update sonar project key on install

### 🧰 Maintenance & Dependencies

- Fix deps

## 2026-12-06

### 🧰 Maintenance & Dependencies

- *(deps)* Bump the npm-minor-patch group in /app with 11 updates
- *(deps)* Bump the npm-minor-patch group

## 2026-12-07

### 🐛 Bug Fixes

- *(deps)* Override minimatch >= 11.0.10

### 🧪 Testing

- Update minimatch override expectation to >= 11.0.10

## 2026-12-08

### 🧰 Maintenance & Dependencies

- Update gitignore

## 2026-12-13

### 🧰 Maintenance & Dependencies

- *(deps)* Bump the npm-minor-patch group in /app with 8 updates
- *(deps)* Bump the npm-minor-patch group

## 2026-12-14

### 🧪 Testing

- Allow lockfile without minimatch when overrides cover it (#96)

## 2026-12-15

### 🐛 Bug Fixes

- *(agents)* Keep the handshake to project notes

### 🧰 Maintenance & Dependencies

- *(hooks)* Check conventional subject before the slow pre-commit gate

## 2026-12-20

### 🚀 Features

- *(loops)* Track quality-loop DSL and ignore session state

### 🐛 Bug Fixes

- *(deps)* Pin semver past the range-parsing ReDoS

### 🧰 Maintenance & Dependencies

- *(deps)* Bump the npm-minor-patch group
- *(deps)* Bump the npm-minor-patch group in /app with 11 updates
- *(deps)* Bump mermaid from 12.4.1 to 13.0.0 in /app (#99)
- Auto-merge Dependabot development dependency PRs
- *(deps)* Bump posthog-js in /app in the npm-prod-minor-patch group (#100)
- Ignore backup files
- Wk mcp update

## 2026-12-21

### 🧰 Maintenance & Dependencies

- *(loops)* Let security updates cover transitive deps (#101)
- *(deps)* Bump posthog-js in /app in the npm-prod-minor-patch group (#103)
- *(deps-dev)* Bump the npm-dev-minor-patch group (#102)
- Move Dependabot eligibility into a tested script
- Ignore Python bytecode from pipeline script tests
