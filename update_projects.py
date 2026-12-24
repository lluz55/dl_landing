#!/usr/bin/env python3
"""Sync projects.yaml with current GitHub public repository data."""

import json
import subprocess
import sys
import urllib.request
import urllib.error
from datetime import date
from pathlib import Path

def _resolve_projects_file():
    if len(sys.argv) > 1:
        return Path(sys.argv[1])
    cwd_candidate = Path.cwd() / "projects.yaml"
    if cwd_candidate.exists():
        return cwd_candidate
    return Path(__file__).parent / "projects.yaml"

PROJECTS_FILE = _resolve_projects_file()
OWNER = "lluz55"

GRAPHQL_QUERY = """
query($owner: String!, $after: String) {
  user(login: $owner) {
    repositories(first: 100, privacy: PUBLIC, after: $after) {
      nodes {
        name
        url
        stargazerCount
        forkCount
        watchers { totalCount }
        isFork
        isArchived
        createdAt
        updatedAt
        primaryLanguage { name }
        languages(first: 20, orderBy: {field: SIZE, direction: DESC}) {
          nodes { name }
        }
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
}
"""


def fetch_repos(owner):
    repos = []
    after = None
    while True:
        args = [
            "gh", "api", "graphql",
            "-f", f"query={GRAPHQL_QUERY}",
            "-f", f"owner={owner}",
        ]
        if after:
            args += ["-f", f"after={after}"]

        try:
            result = subprocess.run(args, capture_output=True, text=True, check=True)
        except subprocess.CalledProcessError as e:
            print(f"Error calling gh: {e.stderr.strip()}", file=sys.stderr)
            sys.exit(1)

        data = json.loads(result.stdout)

        errors = data.get("errors")
        if errors:
            print(f"GraphQL errors: {errors}", file=sys.stderr)
            sys.exit(1)

        page = data["data"]["user"]["repositories"]
        repos.extend(page["nodes"])

        if not page["pageInfo"]["hasNextPage"]:
            break
        after = page["pageInfo"]["endCursor"]

    return repos


def dynamic_fields(gh_repo):
    return {
        "languages": [lang["name"] for lang in gh_repo["languages"]["nodes"]],
        "primaryLanguage": gh_repo["primaryLanguage"]["name"] if gh_repo["primaryLanguage"] else None,
        "stars": gh_repo["stargazerCount"],
        "forks": gh_repo["forkCount"],
        "watchers": gh_repo["watchers"]["totalCount"],
        "isFork": gh_repo["isFork"],
        "isArchived": gh_repo["isArchived"],
        "createdAt": gh_repo["createdAt"],
        "updatedAt": gh_repo["updatedAt"],
    }


def new_entry(gh_repo):
    return {
        "name": gh_repo["name"],
        "url": gh_repo["url"],
        "description": "",
        "summary": "",
        "category": "",
        **dynamic_fields(gh_repo),
    }


def write_projects_yaml(data, path):
    lines = ["{\n"]
    lines.append(f'  "generatedAt": {json.dumps(data["generatedAt"])},\n')
    lines.append(f'  "owner": {json.dumps(data["owner"])},\n')
    lines.append(f'  "oldCutoff": {json.dumps(data["oldCutoff"])},\n')
    lines.append('  "projects": [\n')

    projects = data["projects"]
    for i, project in enumerate(projects):
        sep = "," if i < len(projects) - 1 else ""
        lines.append(f'    {json.dumps(project, ensure_ascii=False)}{sep}\n')

    lines.append("  ]\n")
    lines.append("}\n")
    path.write_text("".join(lines), encoding="utf-8")


def fetch_readme(owner, name):
    branches = ["main", "master"]
    for branch in branches:
        url = f"https://raw.githubusercontent.com/{owner}/{name}/{branch}/README.md"
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "dl_landing-sync/1.0"})
            with urllib.request.urlopen(req, timeout=10) as resp:
                if resp.status == 200:
                    return resp.read().decode("utf-8")
        except (urllib.error.HTTPError, urllib.error.URLError):
            continue
    return None

def main():
    print(f"Fetching public repos for {OWNER}...")
    gh_repos = fetch_repos(OWNER)
    gh_by_name = {r["name"]: r for r in gh_repos}

    data = json.loads(PROJECTS_FILE.read_text(encoding="utf-8"))
    existing_by_name = {p["name"]: p for p in data["projects"]}

    added = []
    removed = []
    updated = 0

    # Update existing, collect new
    new_projects_map = {}
    for name, entry in existing_by_name.items():
        if name in gh_by_name:
            entry.update(dynamic_fields(gh_by_name[name]))
            if "readme" not in entry:
                readme = fetch_readme(OWNER, name)
                if readme:
                    entry["readme"] = readme
            new_projects_map[name] = entry
            updated += 1
        else:
            removed.append(name)

    for name, gh_repo in gh_by_name.items():
        if name not in existing_by_name:
            entry = new_entry(gh_repo)
            readme = fetch_readme(OWNER, name)
            if readme:
                entry["readme"] = readme
            new_projects_map[name] = entry
            added.append(name)

    # Preserve original order, append new repos at the end
    ordered = [new_projects_map[p["name"]] for p in data["projects"] if p["name"] in new_projects_map]
    for name in added:
        ordered.append(new_projects_map[name])

    data["projects"] = ordered
    data["generatedAt"] = date.today().isoformat()

    write_projects_yaml(data, PROJECTS_FILE)

    print(f"Updated:  {updated} repos")
    if added:
        print(f"Added:    {len(added)} -> {', '.join(added)}")
        print("          (fill in description/summary/category manually)")
    if removed:
        print(f"Removed:  {len(removed)} -> {', '.join(removed)}")
    if not added and not removed:
        print("No structural changes.")


if __name__ == "__main__":
    main()
