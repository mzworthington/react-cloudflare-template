#!/usr/bin/env python3
"""Functional checks for customize-product.py filesystem containment."""

from __future__ import annotations

import pathlib
import subprocess
import sys
import tempfile

SCRIPT = pathlib.Path(__file__).resolve().parent / "customize-product.py"

ARGS = [
    "--name",
    "Yusur",
    "--slug",
    "yusur",
    "--description",
    "Yusur on Cloudflare Pages",
    "--tagline",
    "Ship Yusur.",
    "--origin",
    "https://yusur.co.uk",
    "--repo-url",
    "https://github.com/mzworthington/yusur",
    "--template-ref",
    "mzworthington/react-cloudflare-template",
]


def customize(root: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        [sys.executable, str(SCRIPT), "--root", root, *ARGS],
        check=False,
        capture_output=True,
        text=True,
    )


def test_rejects_write_through_symlink_outside_project_root() -> None:
    with (
        tempfile.TemporaryDirectory() as root_raw,
        tempfile.TemporaryDirectory() as outside_raw,
    ):
        root = pathlib.Path(root_raw).resolve()
        outside = pathlib.Path(outside_raw).resolve()
        secret = outside / "secret.txt"
        secret.write_text("do-not-touch")
        (root / "app").mkdir()
        (root / "app" / "src").symlink_to(outside, target_is_directory=True)

        result = customize(str(root))

        assert result.returncode != 0, result.stdout + result.stderr
        assert secret.read_text() == "do-not-touch"
        assert not (outside / "siteConfig.ts").exists()
        assert "refusing path outside project root" in result.stderr


def test_customizes_when_root_uses_parent_segments_that_stay_inside() -> None:
    with tempfile.TemporaryDirectory() as root_raw:
        root = pathlib.Path(root_raw).resolve()
        (root / "app" / "src").mkdir(parents=True)
        (root / "nested").mkdir()
        result = customize(str(root / "nested" / ".."))
        assert result.returncode == 0, result.stdout + result.stderr
        written = root / "app" / "src" / "siteConfig.ts"
        assert written.is_file()
        assert "export const SITE_SLUG = 'yusur';" in written.read_text()


if __name__ == "__main__":
    test_rejects_write_through_symlink_outside_project_root()
    test_customizes_when_root_uses_parent_segments_that_stay_inside()
    print("ok")
