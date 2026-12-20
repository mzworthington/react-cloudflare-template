import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const workspaceYaml = readFileSync(
  resolve(import.meta.dirname, '../../pnpm-workspace.yaml'),
  'utf8',
);

const lockfile = readFileSync(resolve(import.meta.dirname, '../../pnpm-lock.yaml'), 'utf8');

describe('pnpm workspace security overrides', () => {
  it('pins sharp to a release that includes the librsvg GHSA-wq5f-xc86-pv6w fix', () => {
    expect(workspaceYaml).toMatch(/^\s+sharp:\s*['"]>=0\.35\.5['"]/m);
    expect(lockfile).toMatch(/^ {2}sharp@0\.35\.5:/m);
    expect(lockfile).not.toMatch(/^ {2}sharp@0\.35\.4:/m);
  });

  it('pins js-yaml to the empty-merge-source CPU DoS fix', () => {
    expect(workspaceYaml).toMatch(/^\s+js-yaml:\s*3\.15\.2\s*$/m);
    expect(lockfile).toMatch(/^ {2}js-yaml@3\.15\.2:/m);
    expect(lockfile).not.toMatch(/^ {2}js-yaml@3\.15\.1:/m);
  });

  it('pins source-map-js past the indexed source-map offset event-loop DoS', () => {
    expect(workspaceYaml).toMatch(/^\s+source-map-js:\s*['"]>=1\.2\.2['"]/m);
    expect(lockfile).toMatch(/^ {2}source-map-js@1\.2\.2:/m);
    expect(lockfile).not.toMatch(/^ {2}source-map-js@1\.2\.1:/m);
  });

  it('replaces glob 13 and minimatch 10 with safe patched versions', () => {
    expect(workspaceYaml).toMatch(/^\s+'glob@13':\s*['"]>=14\.0\.6['"]\s*$/m);
    expect(workspaceYaml).toMatch(/^\s+'minimatch@10':\s*['"]>=11\.0\.10['"]\s*$/m);
    // Vulnerable package entries must stay out. After @lhci/cli 0.17 the tree
    // may omit both packages entirely; that is fine as long as 10/13 do not appear.
    expect(lockfile).not.toMatch(/^ {2}minimatch@10\./m);
    expect(lockfile).not.toMatch(/^ {2}glob@13\./m);
    const minimatchMajors = [...lockfile.matchAll(/^ {2}minimatch@(\d+)\./gm)].map((match) =>
      Number(match[1]),
    );
    expect(minimatchMajors.every((major) => major >= 11)).toBe(true);
  });

  it('replaces @puppeteer/browsers so extract-zip leaves the lockfile', () => {
    expect(workspaceYaml).toMatch(/^\s+'@puppeteer\/browsers':\s*3\.2\.2\s*$/m);
    expect(lockfile).toMatch(/^ {2}'@puppeteer\/browsers@3\.2\.2':/m);
    expect(lockfile).not.toMatch(/^ {2}extract-zip@/m);
  });

  it('pins semver 7.x past the GHSA-rfgr-cjwv-66j6 range-parsing ReDoS', () => {
    expect(workspaceYaml).toMatch(/^\s+'semver@>=7\.0\.0 <7\.8\.6':\s*['"]>=7\.8\.6['"]\s*$/m);
    expect(lockfile).toMatch(/^ {2}semver@7\.8\.6:/m);
    expect(lockfile).not.toMatch(/^ {2}semver@7\.8\.5:/m);
  });
});
