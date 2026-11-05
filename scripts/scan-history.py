#!/usr/bin/env python3
"""Report potential secrets and identifying locations in added Git history lines.

Run from any directory in the repository. Matches are leads, not findings;
review the output before publication. Binary patches are not inspected.
"""
import json
import re
import subprocess

DNS_NAME = r"(?:[A-Za-z0-9_-]+\.)+[A-Za-z]{2,}"

PATTERNS = {
    "private_key": re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----"),
    "credential": re.compile(r"(?i)\b(?:api[_-]?key|access[_-]?token|secret[_-]?key|password)\b\s*[:=]\s*['\"]?[A-Za-z0-9_./+\-=]{8,}"),
    "token": re.compile(r"\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9_-]{20,}|AKIA[A-Z0-9]{16})\b"),
    # Accept both ordinary Windows separators and escaped paths in source text.
    "personal_path": re.compile(r"(?:/home/|/Users/|[A-Za-z]:\\+Users\\+)[A-Za-z0-9._-]+(?:[/\\]+[A-Za-z0-9._-]+)*"),
    # Private DNS names need no URL scheme. Also inspect arbitrary dotted
    # names in quoted/configuration values without treating every code member
    # access as a hostname. File-name false positives still need review.
    "hostname": re.compile(rf"""
        \b(?:https?://|ssh://|git@){DNS_NAME}(?::[0-9]+)?
        | \b(?:[A-Za-z0-9_-]+\.)+
          (?:internal|localdomain|local|lan|corp|home|intranet|test|invalid|example)
          (?![A-Za-z0-9_.(-])
        | (?<=["']){DNS_NAME}(?=[:/"'])
        | (?<==){DNS_NAME}(?=[:/\s]|$)
        | \b(?:localhost|(?:[0-9]{{1,3}}\.){{3}}[0-9]{{1,3}})\b
    """, re.IGNORECASE | re.VERBOSE),
}

def git(*args):
    return subprocess.check_output(["git", *args]).decode("utf-8", "replace")

def main():
    commits = git("rev-list", "--reverse", "HEAD").splitlines()
    hits = []
    for commit in commits:
        patch = git("diff-tree", "--root", "-m", "--no-commit-id", "--no-renames", "--full-index", "-p", "--no-ext-diff", commit)
        path, line_no = "", 0
        for line in patch.splitlines():
            if line.startswith("+++ b/"):
                path = line[6:]
            elif line.startswith("@@ "):
                match = re.search(r"\+(\d+)(?:,\d+)? @@", line)
                if match:
                    line_no = int(match.group(1))
            elif line.startswith("+") and not line.startswith("+++"):
                for kind, pattern in PATTERNS.items():
                    for match in pattern.finditer(line[1:]):
                        hits.append({"commit": commit, "path": path, "line": line_no,
                                     "category": kind, "match": match.group(0)})
                line_no += 1
            elif line.startswith(" "):
                line_no += 1
    print(json.dumps({"head": git("rev-parse", "HEAD").strip(), "commits_scanned": len(commits), "hits": hits}, indent=2))

if __name__ == "__main__":
    main()
