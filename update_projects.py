#!/usr/bin/env python3
"""Sync projects.yaml with current GitHub public repository data."""

import json
import subprocess
import sys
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
        description
        root: object(expression: "HEAD:") {
          ... on Tree { entries { name type } }
        }
        latestRelease { url }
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


def documents(repo):
    if repo["name"] == "dl_landing":
        return ["README.md", "CHANGELOG.md"]
    names = {"readme", "changelog", "changes", "history", "license", "licence",
             "contributing", "security", "install", "usage", "authors", "news"}
    files = [entry["name"] for entry in (repo["root"] or {}).get("entries", [])
             if entry["type"] == "blob" and Path(entry["name"]).stem.lower() in names
             and Path(entry["name"]).suffix.lower() in {"", ".md", ".txt", ".rst", ".markdown"}]
    return sorted(files, key=lambda name: (not name.lower().startswith("readme"), name))


def dynamic_fields(gh_repo):
    return {
        "documents": documents(gh_repo),
        "release": (gh_repo["latestRelease"] or {}).get("url"),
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
        "description": gh_repo.get("description") or "",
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
            new_projects_map[name] = entry
            updated += 1
        else:
            removed.append(name)

    for name, gh_repo in gh_by_name.items():
        if name not in existing_by_name:
            new_projects_map[name] = new_entry(gh_repo)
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
