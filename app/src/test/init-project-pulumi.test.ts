import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const repoRoot = resolve(import.meta.dirname, '../../..');

/** Clone repos sit beside this checkout locally. GitHub Actions checks out one repo. */
function siblingFile(repo: string, relativePath: string): string | null {
  const path = resolve(repoRoot, '..', repo, relativePath);
  return existsSync(path) ? path : null;
}

function writeFixture(root: string): void {
  mkdirSync(join(root, 'bin'), { recursive: true });
  mkdirSync(join(root, 'app/src'), { recursive: true });
  mkdirSync(join(root, 'infra/cloudflare'), { recursive: true });
  mkdirSync(join(root, '.github/workflows'), { recursive: true });
  cpSync(join(repoRoot, 'bin/init-project.sh'), join(root, 'bin/init-project.sh'));
  cpSync(join(repoRoot, 'bin/customize-product.py'), join(root, 'bin/customize-product.py'));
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

  it('exits non-zero for a non-https origin and leaves files unchanged', () => {
    const root = mkdtempSync(join(tmpdir(), 'init-project-'));
    writeFixture(root);
    const packageBefore = readFileSync(join(root, 'app/package.json'), 'utf8');
    const hostingBefore = readFileSync(join(root, 'infra/cloudflare/hosting.yaml'), 'utf8');
    const htmlBefore = readFileSync(join(root, 'app/index.html'), 'utf8');

    const result = spawnSync(
      'bash',
      [
        'bin/init-project.sh',
        '--name',
        'Yusur',
        '--slug',
        'yusur',
        '--origin',
        'http://yusur.co.uk',
      ],
      {
        cwd: root,
        encoding: 'utf8',
        env: { ...process.env, CI: '1' },
      },
    );

    expect(result.status).not.toBe(0);
    expect(readFileSync(join(root, 'app/package.json'), 'utf8')).toBe(packageBefore);
    expect(readFileSync(join(root, 'infra/cloudflare/hosting.yaml'), 'utf8')).toBe(hostingBefore);
    expect(readFileSync(join(root, 'app/index.html'), 'utf8')).toBe(htmlBefore);
  });
});

describe('shared product customizer', () => {
  it('writes identity from one customize-product.py instead of embedding rewrites', () => {
    const customizer = join(repoRoot, 'bin/customize-product.py');
    expect(existsSync(customizer)).toBe(true);
    const init = readFileSync(join(repoRoot, 'bin/init-project.sh'), 'utf8');
    expect(init).toMatch(/customize-product\.py/);
    expect(init).not.toContain('pathlib.Path("app/src/siteConfig.ts").write_text');
  });

  it('writes package names and cleared hosting placeholders from customize-product.py', () => {
    const root = mkdtempSync(join(tmpdir(), 'customize-product-'));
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
      'python3',
      [
        'bin/customize-product.py',
        '--root',
        root,
        '--name',
        'Yusur',
        '--slug',
        'yusur',
        '--description',
        'Yusur on Cloudflare Pages',
        '--tagline',
        'Ship Yusur.',
        '--origin',
        'https://yusur.co.uk',
        '--repo-url',
        'https://github.com/mzworthington/yusur',
        '--template-ref',
        'mzworthington/react-cloudflare-template',
        '--from-slug',
        'react-cloudflare-template',
      ],
      { cwd: root },
    );

    expect(JSON.parse(readFileSync(join(root, 'app/package.json'), 'utf8')).name).toBe('yusur');
    expect(JSON.parse(readFileSync(join(root, 'infra/cloudflare/package.json'), 'utf8')).name).toBe(
      'yusur-infra',
    );
    const hosting = readFileSync(join(root, 'infra/cloudflare/hosting.yaml'), 'utf8');
    expect(hosting).toContain('pagesProjectName: yusur');
    expect(hosting).toContain('accountId: YOUR_CLOUDFLARE_ACCOUNT_ID');
    expect(hosting).toContain('zoneId: YOUR_CLOUDFLARE_ZONE_ID');
    expect(hosting).toContain('  - app.example.com');
  });

  it('removes the template-only create script from a product clone', () => {
    const root = mkdtempSync(join(tmpdir(), 'customize-create-'));
    writeFixture(root);
    mkdirSync(join(root, 'scripts'), { recursive: true });
    writeFileSync(join(root, 'scripts/create.sh'), '#!/bin/bash\necho template-only\n');

    execFileSync(
      'python3',
      [
        'bin/customize-product.py',
        '--root',
        root,
        '--name',
        'Yusur',
        '--slug',
        'yusur',
        '--description',
        'Yusur on Cloudflare Pages',
        '--tagline',
        'Ship Yusur.',
        '--origin',
        'https://yusur.co.uk',
        '--repo-url',
        'https://github.com/mzworthington/yusur',
        '--template-ref',
        'mzworthington/react-cloudflare-template',
        '--from-slug',
        'react-cloudflare-template',
      ],
      { cwd: root },
    );

    expect(existsSync(join(root, 'scripts/create.sh'))).toBe(false);
  });

  it('rewrites the HTML head from the shared customizer', () => {
    const root = mkdtempSync(join(tmpdir(), 'customize-html-'));
    writeFixture(root);

    execFileSync(
      'python3',
      [
        'bin/customize-product.py',
        '--root',
        root,
        '--name',
        'Yusur',
        '--slug',
        'yusur',
        '--description',
        'Yusur on Cloudflare Pages',
        '--tagline',
        'Ship Yusur.',
        '--origin',
        'https://yusur.co.uk',
        '--repo-url',
        'https://github.com/mzworthington/yusur',
        '--template-ref',
        'mzworthington/react-cloudflare-template',
        '--from-slug',
        'react-cloudflare-template',
      ],
      { cwd: root },
    );

    const html = readFileSync(join(root, 'app/index.html'), 'utf8');
    expect(html).toContain('<title>Yusur</title>');
    expect(html).toContain('content="Yusur on Cloudflare Pages"');
    expect(html).toContain('href="https://yusur.co.uk/"');
    expect(html).toContain('content="https://yusur.co.uk/"');
  });

  it('gives the clone its own Pulumi and wrangler names from the shared customizer', () => {
    const root = mkdtempSync(join(tmpdir(), 'customize-pulumi-'));
    writeFixture(root);

    execFileSync(
      'python3',
      [
        'bin/customize-product.py',
        '--root',
        root,
        '--name',
        'Yusur',
        '--slug',
        'yusur',
        '--description',
        'Yusur on Cloudflare Pages',
        '--tagline',
        'Ship Yusur.',
        '--origin',
        'https://yusur.co.uk',
        '--repo-url',
        'https://github.com/mzworthington/yusur',
        '--template-ref',
        'mzworthington/react-cloudflare-template',
        '--from-slug',
        'react-cloudflare-template',
      ],
      { cwd: root },
    );

    expect(readFileSync(join(root, 'wrangler.toml'), 'utf8')).toContain('name = "yusur"');
    expect(readFileSync(join(root, 'infra/cloudflare/Pulumi.yaml'), 'utf8')).toMatch(
      /^name: yusur$/m,
    );
    expect(readFileSync(join(root, 'infra/cloudflare/Pulumi.prod.yaml.example'), 'utf8')).toContain(
      'yusur:accountId:',
    );
  });

  it('writes README and SECURITY advisory URL from the shared customizer', () => {
    const root = mkdtempSync(join(tmpdir(), 'customize-docs-'));
    writeFixture(root);
    writeFileSync(join(root, 'README.md'), '# React Cloudflare Template\n\nTemplate copy.\n');

    execFileSync(
      'python3',
      [
        'bin/customize-product.py',
        '--root',
        root,
        '--name',
        'Yusur',
        '--slug',
        'yusur',
        '--description',
        'Yusur on Cloudflare Pages',
        '--tagline',
        'Ship Yusur.',
        '--origin',
        'https://yusur.co.uk',
        '--repo-url',
        'https://github.com/mzworthington/yusur',
        '--template-ref',
        'mzworthington/react-cloudflare-template',
        '--from-slug',
        'react-cloudflare-template',
      ],
      { cwd: root },
    );

    const readme = readFileSync(join(root, 'README.md'), 'utf8');
    expect(readme).toMatch(/^# Yusur$/m);
    expect(readme).toContain('Yusur on Cloudflare Pages');
    expect(readFileSync(join(root, 'SECURITY.md'), 'utf8')).toContain(
      'https://github.com/mzworthington/yusur/security/advisories/new',
    );
  });

  it('does not keep a second customizer implementation in yusur or steerco', () => {
    const inits = ['yusur', 'steerco']
      .map((repo) => siblingFile(repo, 'bin/init-project.sh'))
      .filter((path): path is string => path !== null);
    expect(inits.length === 0 || inits.length === 2).toBe(true);
    for (const initPath of inits) {
      const init = readFileSync(initPath, 'utf8');
      expect(init).toMatch(/customize-product\.py/);
      expect(init).not.toContain('YOUR_CLOUDFLARE_ACCOUNT_ID');
      expect(init).not.toContain('pathlib.Path("app/src/siteConfig.ts").write_text');
      expect(existsSync(resolve(initPath, '../../bin/customize-product.py'))).toBe(false);
    }
  });
});

describe('template Pages deploy', () => {
  it('reads the account id from hosting.yaml', () => {
    const workflow = readFileSync(join(repoRoot, '.github/workflows/product-verify.yml'), 'utf8');
    expect(workflow).toContain('infra/cloudflare/hosting.yaml');
    expect(workflow).not.toContain('secrets.CLOUDFLARE_ACCOUNT_ID');
    expect(workflow).not.toContain('secrets.CLOUDFLARE_ZONE_ID');
  });
});

describe('product verify workflow', () => {
  it('homes verify and Pages deploy in one reusable workflow with a thin caller', () => {
    const reusable = readFileSync(join(repoRoot, '.github/workflows/product-verify.yml'), 'utf8');
    expect(reusable).toContain('workflow_call:');
    expect(reusable).toMatch(/^  quality:/m);
    expect(reusable).toMatch(/^  unit-tests:/m);
    expect(reusable).toMatch(/^  build:/m);
    expect(reusable).toMatch(/^  deploy:/m);
    const caller = readFileSync(join(repoRoot, '.github/workflows/ci.yml'), 'utf8');
    expect(caller).toContain(
      'uses: mzworthington/react-cloudflare-template/.github/workflows/product-verify.yml@main',
    );
    expect(caller).not.toContain('pnpm format:check');
  });

  it('keeps yusur and steerco as thin callers of the same reusable workflow', () => {
    const uses =
      'uses: mzworthington/react-cloudflare-template/.github/workflows/product-verify.yml@main';
    const callers = ['yusur', 'steerco']
      .map((repo) => siblingFile(repo, '.github/workflows/ci.yml'))
      .filter((path): path is string => path !== null);
    expect(callers.length === 0 || callers.length === 2).toBe(true);
    for (const callerPath of callers) {
      const caller = readFileSync(callerPath, 'utf8');
      expect(caller).toContain(uses);
      expect(caller).not.toContain('pnpm format:check');
      expect(caller).not.toContain('pages deploy app/dist');
    }
  });

  it('leaves Pulumi plan and apply on the edge-dns product workflow', () => {
    const reusable = readFileSync(join(repoRoot, '.github/workflows/product-verify.yml'), 'utf8');
    expect(reusable).not.toContain('product-pulumi-cloudflare.yml');
    expect(reusable).not.toMatch(/^ {2}pulumi:/m);
    const repos = [repoRoot].concat(
      ['yusur', 'steerco']
        .map((repo) => resolve(repoRoot, '..', repo))
        .filter((repo) => existsSync(join(repo, '.github/workflows/pulumi-cloudflare.yml'))),
    );
    for (const repo of repos) {
      const pulumi = readFileSync(join(repo, '.github/workflows/pulumi-cloudflare.yml'), 'utf8');
      expect(pulumi).toContain(
        'uses: mzworthington/edge-dns/.github/workflows/product-pulumi-cloudflare.yml@main',
      );
      const caller = readFileSync(join(repo, '.github/workflows/ci.yml'), 'utf8');
      expect(caller).not.toContain('product-pulumi-cloudflare.yml');
    }
  });
});
