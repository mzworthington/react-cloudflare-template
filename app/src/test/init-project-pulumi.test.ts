import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const repoRoot = resolve(import.meta.dirname, '../../..');

function writeFixture(root: string): void {
  mkdirSync(join(root, 'bin'), { recursive: true });
  mkdirSync(join(root, 'app/src'), { recursive: true });
  mkdirSync(join(root, 'infra/cloudflare'), { recursive: true });
  mkdirSync(join(root, '.github/workflows'), { recursive: true });
  cpSync(join(repoRoot, 'bin/init-project.sh'), join(root, 'bin/init-project.sh'));
  writeFileSync(join(root, 'app/package.json'), '{"name":"react-cloudflare-template"}\n');
  writeFileSync(
    join(root, 'infra/cloudflare/package.json'),
    '{"name":"react-cloudflare-template-infra"}\n',
  );
  writeFileSync(
    join(root, 'app/src/siteConfig.ts'),
    'export const SITE_NAME = "React Cloudflare Template";\n',
  );
  writeFileSync(
    join(root, 'app/index.html'),
    `<!doctype html><html><head>
<title>React Cloudflare Template</title>
<meta name="description" content="template" />
<link rel="canonical" href="https://example.com/" />
<meta property="og:url" content="https://example.com/" />
<meta property="og:title" content="React Cloudflare Template" />
<meta property="og:description" content="template" />
<meta property="og:image" content="https://example.com/assets/social-share.png" />
<meta name="twitter:title" content="React Cloudflare Template" />
<meta name="twitter:description" content="template" />
<meta name="twitter:image" content="https://example.com/assets/social-share.png" />
</head><body></body></html>`,
  );
  writeFileSync(
    join(root, 'SECURITY.md'),
    'Report via https://github.com/mzworthington/react-cloudflare-template/security/advisories/new\n',
  );
  writeFileSync(join(root, 'wrangler.toml'), 'name = "react-cloudflare-template"\n');
  writeFileSync(
    join(root, '.github/workflows/ci.yml'),
    "command: pages deploy app/dist --project-name=${{ vars.PULUMI_PAGES_PROJECT_NAME || 'react-cloudflare-template' }}\n",
  );
  writeFileSync(
    join(root, 'infra/cloudflare/Pulumi.yaml'),
    'name: react-cloudflare-template\nruntime:\n  name: nodejs\n',
  );
  writeFileSync(
    join(root, 'infra/cloudflare/hosting.yaml'),
    'pagesProjectName: react-cloudflare-template\npagesHostnames:\n  - app.example.com\nenableWebAnalytics: false\n',
  );
  writeFileSync(
    join(root, 'infra/cloudflare/Pulumi.prod.yaml.example'),
    'config:\n  react-cloudflare-template:accountId: YOUR_CLOUDFLARE_ACCOUNT_ID\n  react-cloudflare-template:zoneId: YOUR_CLOUDFLARE_ZONE_ID\n',
  );
}

describe('init-project pulumi identity', () => {
  it('gives the clone its own Pulumi project and committed hosting config', () => {
    const root = mkdtempSync(join(tmpdir(), 'init-project-'));
    writeFixture(root);

    execFileSync(
      'bash',
      [
        'bin/init-project.sh',
        '--name',
        'Yusur',
        '--slug',
        'yusur',
        '--origin',
        'https://yusur.co.uk',
      ],
      {
        cwd: root,
        env: { ...process.env, CI: '1' },
      },
    );

    expect(readFileSync(join(root, 'infra/cloudflare/Pulumi.yaml'), 'utf8')).toMatch(
      /^name: yusur$/m,
    );
    expect(readFileSync(join(root, 'infra/cloudflare/hosting.yaml'), 'utf8')).toMatch(
      /^pagesProjectName: yusur$/m,
    );
    const example = readFileSync(join(root, 'infra/cloudflare/Pulumi.prod.yaml.example'), 'utf8');
    expect(example).toContain('yusur:accountId:');
    expect(example).not.toContain('react-cloudflare-template:');
  });

  it('replaces the template Cloudflare account and zone with placeholders', () => {
    const root = mkdtempSync(join(tmpdir(), 'init-project-'));
    writeFixture(root);
    writeFileSync(
      join(root, 'infra/cloudflare/hosting.yaml'),
      [
        'pagesProjectName: react-cloudflare-template',
        'pagesHostnames:',
        '  - react-cloudflare-template.mzworthington.co.uk',
        'enableWebAnalytics: false',
        'accountId: fe0bb0a89551958509fe4d65883026cc',
        'zoneId: a60606cf6d3627b9100e2b430dbe0870',
        '',
      ].join('\n'),
    );

    execFileSync(
      'bash',
      [
        'bin/init-project.sh',
        '--name',
        'Yusur',
        '--slug',
        'yusur',
        '--origin',
        'https://yusur.co.uk',
      ],
      {
        cwd: root,
        env: { ...process.env, CI: '1' },
      },
    );

    const hosting = readFileSync(join(root, 'infra/cloudflare/hosting.yaml'), 'utf8');
    expect(hosting).toContain('accountId: YOUR_CLOUDFLARE_ACCOUNT_ID');
    expect(hosting).toContain('zoneId: YOUR_CLOUDFLARE_ZONE_ID');
    expect(hosting).toContain('  - app.example.com');
    expect(hosting).not.toContain('fe0bb0a89551958509fe4d65883026cc');
    expect(hosting).not.toContain('a60606cf6d3627b9100e2b430dbe0870');
    expect(hosting).not.toContain('react-cloudflare-template.mzworthington.co.uk');
  });

  it('points the clone at the template Pages workflow and drops the copied graph', () => {
    const root = mkdtempSync(join(tmpdir(), 'init-project-'));
    writeFixture(root);
    writeFileSync(
      join(root, '.github/workflows/ci.yml'),
      'jobs:\n  ci:\n    uses: ./.github/workflows/product-pages-ci.yml\n',
    );
    writeFileSync(join(root, '.github/workflows/product-pages-ci.yml'), 'on:\n  workflow_call:\n');

    execFileSync(
      'bash',
      [
        'bin/init-project.sh',
        '--name',
        'Yusur',
        '--slug',
        'yusur',
        '--origin',
        'https://yusur.co.uk',
      ],
      {
        cwd: root,
        env: { ...process.env, CI: '1' },
      },
    );

    expect(readFileSync(join(root, '.github/workflows/ci.yml'), 'utf8')).toContain(
      'uses: mzworthington/react-cloudflare-template/.github/workflows/product-pages-ci.yml@main',
    );
    expect(existsSync(join(root, '.github/workflows/product-pages-ci.yml'))).toBe(false);
  });
});

describe('template Pages deploy', () => {
  it('reads the account id from hosting.yaml in the shared workflow', () => {
    const workflow = readFileSync(join(repoRoot, '.github/workflows/product-pages-ci.yml'), 'utf8');
    expect(workflow).toContain('on:\n  workflow_call:');
    expect(workflow).not.toContain('\n  pull_request:');
    expect(workflow).not.toContain('\n  push:');
    expect(workflow).toContain('infra/cloudflare/hosting.yaml');
    expect(workflow).toContain('YOUR_*');
    expect(workflow).toContain("github.ref == 'refs/heads/main'");
    expect(workflow).toContain('pages deploy app/dist');
    expect(workflow).toContain('pages-project-from-hosting');
    expect(workflow).toContain('extra-test-command');
    expect(workflow).toContain('test-command');
    expect(workflow).not.toContain('secrets.CLOUDFLARE_ACCOUNT_ID');
    expect(workflow).not.toContain('secrets.CLOUDFLARE_ZONE_ID');
    expect(workflow).not.toContain('mzworthington/edge-dns');
  });

  it('keeps a thin caller and leaves Pulumi on the edge-dns workflow', () => {
    const caller = readFileSync(join(repoRoot, '.github/workflows/ci.yml'), 'utf8');
    expect(caller).toContain('uses: ./.github/workflows/product-pages-ci.yml');
    expect(caller).not.toContain('pnpm format:check');
    expect(caller).not.toContain('mzworthington/edge-dns');
    const pulumi = readFileSync(join(repoRoot, '.github/workflows/pulumi-cloudflare.yml'), 'utf8');
    expect(pulumi).toContain(
      'uses: mzworthington/edge-dns/.github/workflows/product-pulumi-cloudflare.yml@main',
    );
    expect(pulumi).not.toContain('product-pages-ci.yml');
  });
});
