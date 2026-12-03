#!/usr/bin/env python3
"""Write product identity files for a template clone. Invoked by bin/init-project.sh."""

from __future__ import annotations

import argparse
import json
import os
import pathlib
import re
import sys


class PathOutsideProject(ValueError):
    """A filesystem path resolved outside the chosen project root."""


def q(value: str) -> str:
    return value.replace("\\", "\\\\").replace("'", "\\'")


def project_root(raw: str) -> pathlib.Path:
    if "\x00" in raw:
        raise PathOutsideProject("null byte in project root")
    root = pathlib.Path(raw).expanduser().resolve()
    if ".." in root.parts or not root.is_dir():
        raise PathOutsideProject(str(root))
    return root


def contained(root: pathlib.Path, relative: str) -> pathlib.Path:
    """Resolve `relative` and reject anything that escapes `root` after resolve."""
    if "\x00" in relative:
        raise PathOutsideProject(relative)
    relative_path = pathlib.Path(relative)
    if relative_path.is_absolute() or ".." in relative_path.parts:
        raise PathOutsideProject(relative)
    candidate = (root / relative_path).resolve()
    if ".." in candidate.parts:
        raise PathOutsideProject(str(candidate))
    if os.path.commonpath((str(root), str(candidate))) != str(root):
        raise PathOutsideProject(str(candidate))
    return candidate


def is_file_inside(root: pathlib.Path, relative: str) -> bool:
    return contained(root, relative).is_file()


def read_inside(root: pathlib.Path, relative: str) -> str:
    path = contained(root, relative)
    return path.read_text()


def write_inside(root: pathlib.Path, relative: str, text: str) -> None:
    path = contained(root, relative)
    path.write_text(text)


def unlink_inside(root: pathlib.Path, relative: str) -> None:
    path = contained(root, relative)
    path.unlink()


def rmdir_if_empty(root: pathlib.Path, relative: str) -> None:
    path = contained(root, relative)
    if path.is_dir() and not any(path.iterdir()):
        path.rmdir()


def write_package_names(root: pathlib.Path, slug: str) -> None:
    for rel, name in (
        ("app/package.json", slug),
        ("infra/cloudflare/package.json", f"{slug}-infra"),
    ):
        if not is_file_inside(root, rel):
            continue
        data = json.loads(read_inside(root, rel))
        data["name"] = name
        write_inside(root, rel, json.dumps(data, indent=2) + "\n")


def set_yaml_key(source: str, key: str, value: str) -> str:
    line = f"{key}: {value}"
    pattern = rf"^{re.escape(key)}:.*$"
    if re.search(pattern, source, flags=re.M):
        return re.sub(pattern, line, source, count=1, flags=re.M)
    suffix = "" if source.endswith("\n") else "\n"
    return f"{source}{suffix}{line}\n"


def write_hosting_placeholders(root: pathlib.Path, from_slug: str, slug: str) -> None:
    rel = "infra/cloudflare/hosting.yaml"
    if not is_file_inside(root, rel):
        return
    text = read_inside(root, rel)
    text = text.replace(f"pagesProjectName: {from_slug}", f"pagesProjectName: {slug}")
    template_host = f"{from_slug}.mzworthington.co.uk"
    text = re.sub(
        rf"^  - {re.escape(template_host)}$",
        "  - app.example.com",
        text,
        count=1,
        flags=re.M,
    )
    text = set_yaml_key(text, "accountId", "YOUR_CLOUDFLARE_ACCOUNT_ID")
    text = set_yaml_key(text, "zoneId", "YOUR_CLOUDFLARE_ZONE_ID")
    write_inside(root, rel, text if text.endswith("\n") else text + "\n")


def replace_in_file(root: pathlib.Path, relative: str, old: str, new: str) -> None:
    if old == new or not is_file_inside(root, relative):
        return
    text = read_inside(root, relative)
    if old not in text:
        return
    write_inside(root, relative, text.replace(old, new))


def write_infra_names(root: pathlib.Path, from_slug: str, slug: str) -> None:
    replace_in_file(root, "wrangler.toml", f'name = "{from_slug}"', f'name = "{slug}"')
    replace_in_file(
        root, "infra/cloudflare/Pulumi.yaml", f"name: {from_slug}", f"name: {slug}"
    )
    replace_in_file(
        root,
        "infra/cloudflare/Pulumi.prod.yaml.example",
        f"{from_slug}:",
        f"{slug}:",
    )
    replace_in_file(
        root,
        "mise.toml",
        f"# Toolchain for {from_slug}.",
        f"# Toolchain for {slug}.",
    )
    replace_in_file(
        root,
        "bin/setup-dev-env.sh",
        f"# {from_slug} mise activation",
        f"# {slug} mise activation",
    )


def write_html_head(
    root: pathlib.Path, *, name: str, description: str, origin: str
) -> None:
    rel = "app/index.html"
    if not is_file_inside(root, rel):
        return
    origin = origin.rstrip("/")
    html = read_inside(root, rel)
    html = re.sub(r"<title>[^<]*</title>", f"<title>{name}</title>", html, count=1)
    html = re.sub(
        r'(<meta\s+name="description"\s+content=")[^"]*(")',
        rf"\1{description}\2",
        html,
        count=1,
    )
    html = re.sub(
        r'(<link\s+rel="canonical"\s+href=")[^"]*(")',
        rf"\1{origin}/\2",
        html,
        count=1,
    )
    for prop, value in (
        ("og:url", f"{origin}/"),
        ("og:title", name),
        ("og:description", description),
        ("og:image", f"{origin}/assets/social-share.png"),
    ):
        html = re.sub(
            rf'(<meta\s+property="{re.escape(prop)}"\s+content=")[^"]*(")',
            rf"\1{value}\2",
            html,
            count=1,
        )
    for name_attr, value in (
        ("twitter:title", name),
        ("twitter:description", description),
        ("twitter:image", f"{origin}/assets/social-share.png"),
    ):
        html = re.sub(
            rf'(<meta\s+name="{re.escape(name_attr)}"\s+content=")[^"]*(")',
            rf"\1{value}\2",
            html,
            count=1,
        )
    write_inside(root, rel, html)


def write_readme(root: pathlib.Path, *, name: str, description: str) -> None:
    rel = "README.md"
    if not is_file_inside(root, rel):
        return
    summary = description.strip() or "TODO: one-line summary of what this project does."
    write_inside(
        root,
        rel,
        f"""# {name}

{summary}

## Overview

TODO: describe the product, who it is for, and the problem it solves.

## Getting started

```bash
bin/setup-dev-env.sh
cd app && pnpm dev
```

## Docs

Edit Markdown under `docs/` (rendered in-app at `/docs`).

TODO: add product-specific docs as you go.

## Design

Starter UI tokens and assets live in `design-pack/` and `app/src/index.css`.

TODO: rebrand marks and tokens for this product.

## License

See [LICENSE](./LICENSE).
""",
    )


def write_sonar_project(
    root: pathlib.Path, from_slug: str, slug: str, repo_url: str
) -> None:
    rel = "sonar-project.properties"
    if not is_file_inside(root, rel):
        return
    text = read_inside(root, rel)
    updated = re.sub(
        rf"(?m)^(sonar\.projectKey=[^_\n]+_){re.escape(from_slug)}$",
        rf"\g<1>{slug}",
        text,
        count=1,
    )
    match = re.search(r"github\.com[:/]([^/]+)/[^/]+", repo_url)
    if match:
        owner = match.group(1)
        updated = re.sub(
            r"(?m)^sonar\.organization=.*$",
            f"sonar.organization={owner}",
            updated,
            count=1,
        )
        updated = re.sub(
            r"(?m)^sonar\.projectKey=[^_\n]+_",
            f"sonar.projectKey={owner}_",
            updated,
            count=1,
        )
    if updated != text:
        write_inside(root, rel, updated)


def write_security_advisory(root: pathlib.Path, repo_url: str) -> None:
    rel = "SECURITY.md"
    if not repo_url or not is_file_inside(root, rel):
        return
    url = repo_url.rstrip("/")
    text = read_inside(root, rel)
    write_inside(
        root,
        rel,
        re.sub(
            r"https://github\.com/[^/]+/[^/]+/security/advisories/new",
            f"{url}/security/advisories/new",
            text,
            count=1,
        ),
    )


def write_site_config(
    root: pathlib.Path,
    *,
    name: str,
    slug: str,
    description: str,
    tagline: str,
    origin: str,
    repo_url: str,
    template_ref: str,
) -> None:
    write_inside(
        root,
        "app/src/siteConfig.ts",
        f"""/** Product identity: customize with `bin/init-project.sh` after creating from the template. */
export const SITE_SLUG = '{q(slug)}';
export const SITE_NAME = '{q(name)}';
export const SITE_DESCRIPTION =
  '{q(description)}';
export const SITE_TAGLINE =
  '{q(tagline)}';
/** Public site origin (no trailing slash). Used for canonical/SEO when enabled. */
export const SITE_ORIGIN = '{q(origin)}';
/** GitHub repository for this product. */
export const SITE_REPO_URL = '{q(repo_url)}';
/** Upstream template used by `scripts/create.sh` / `gh repo create --template …`. */
export const SITE_TEMPLATE_REF = '{q(template_ref)}';
/** Author credit shown in the site footer. */
export const SITE_AUTHOR_NAME = 'Matthew Z Worthington';
export const SITE_AUTHOR_URL = 'https://mzworthington.co.uk';

/** One-line create script (prompts for name/slug). Prefer `| bash` (not `| sh`).
 *  Trailing `cd` uses the path the script wrote after a successful create. */
export const SITE_CREATE_COMMAND = `curl -fsSL https://raw.githubusercontent.com/${{SITE_TEMPLATE_REF}}/main/scripts/create.sh | bash && cd "$(cat "\\${{TMPDIR:-/tmp}}/react-cloudflare-template-last-dir")"`;

/** Short hosting teaser; full walkthrough lives in docs/custom-domains. */
export function hostingBootstrapSnippet(): string {{
  return [
    'cp .env.example .env   # DOMAIN, PAGES_HOSTNAMES, BWS_* or token',
    'setup-cloudflare-hosting',
  ].join('\\n');
}}
""",
    )


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Customize a template-family product.")
    parser.add_argument("--root", default=".")
    parser.add_argument("--name", required=True)
    parser.add_argument("--slug", required=True)
    parser.add_argument("--description", required=True)
    parser.add_argument("--tagline", required=True)
    parser.add_argument("--origin", required=True)
    parser.add_argument("--repo-url", required=True)
    parser.add_argument("--template-ref", required=True)
    parser.add_argument("--from-slug", default="")
    args = parser.parse_args(argv)
    try:
        root = project_root(args.root)
    except PathOutsideProject as exc:
        print(f"refusing project root: {exc}", file=sys.stderr)
        return 1
    from_slug = args.from_slug or args.slug
    try:
        write_site_config(
            root,
            name=args.name,
            slug=args.slug,
            description=args.description,
            tagline=args.tagline,
            origin=args.origin,
            repo_url=args.repo_url,
            template_ref=args.template_ref,
        )
        write_package_names(root, args.slug)
        write_hosting_placeholders(root, from_slug, args.slug)
        write_infra_names(root, from_slug, args.slug)
        write_html_head(
            root, name=args.name, description=args.description, origin=args.origin
        )
        write_readme(root, name=args.name, description=args.description)
        write_security_advisory(root, args.repo_url)
        write_sonar_project(root, from_slug, args.slug, args.repo_url)
        create_rel = "scripts/create.sh"
        if is_file_inside(root, create_rel):
            unlink_inside(root, create_rel)
            rmdir_if_empty(root, "scripts")
    except PathOutsideProject as exc:
        print(f"refusing path outside project root: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
