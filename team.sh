#!/usr/bin/env bash
# Recipe Finder team Git helper
# Usage (from the repo folder in your Codespace):  bash team.sh

MAIN="main"
REPO_URL="https://github.com/bn-goesboki/CS624-Team-Project-Recipe-Finder-REACT"

bold=$(tput bold 2>/dev/null); green=$(tput setaf 2 2>/dev/null)
yellow=$(tput setaf 3 2>/dev/null); red=$(tput setaf 1 2>/dev/null); reset=$(tput sgr0 2>/dev/null)

say()  { echo "${green}==>${reset} $*"; }
warn() { echo "${yellow}!!${reset} $*"; }
fail() { echo "${red}xx${reset} $*"; }
confirm() { read -rp "$1 [y/N] " a; [[ "$a" =~ ^[Yy]$ ]]; }
current_branch() { git rev-parse --abbrev-ref HEAD; }
has_changes() { [[ -n "$(git status --porcelain)" ]]; }

on_main_guard() {
  if [[ "$(current_branch)" == "$MAIN" ]]; then
    fail "You're on $MAIN. Start a task first (option 1) so your work goes on its own branch."
    return 1
  fi
}

start_task() {
  if has_changes && [[ "$(current_branch)" != "$MAIN" ]]; then
    warn "You have uncommitted changes on $(current_branch)."
    git status --short
    confirm "Commit them there first (recommended)?" && save_work || { fail "Stopped. Save or discard changes first."; return; }
  fi
  echo "Type of work:  1) feature   2) fix"
  read -rp "Choose 1 or 2: " t
  [[ "$t" == "2" ]] && prefix="fix" || prefix="feature"
  read -rp "Short name (e.g. recipe-search): " name
  name=$(echo "$name" | tr '[:upper:] ' '[:lower:]-' | tr -cd 'a-z0-9-')
  [[ -z "$name" ]] && { fail "Name can't be empty."; return; }
  branch="$prefix/$name"
  if has_changes && [[ "$(current_branch)" == "$MAIN" ]]; then
    warn "You changed files while on $MAIN. Moving those changes to $branch."
    git checkout -b "$branch" || { fail "Could not create $branch."; return; }
    say "You're now on ${bold}$branch${reset} with your changes."
    confirm "Save (commit) them now?" && save_work
    say "Run option 4 (CATCH UP) next to get any new work from the team."
    return
  fi
  say "Updating $MAIN"
  git checkout "$MAIN" && git pull || { fail "Could not update $MAIN."; return; }
  git checkout -b "$branch" && say "You're now on ${bold}$branch${reset}. Make your changes, then use option 2."
}

save_work() {
  on_main_guard || return
  if ! has_changes; then say "Nothing to commit."; return; fi
  git status --short
  read -rp "Commit message (e.g. Add search bar to RecipeList): " msg
  [[ -z "$msg" ]] && { fail "Message can't be empty."; return; }
  git add . && git commit -m "$msg" && say "Committed on $(current_branch)."
}

push_and_pr() {
  on_main_guard || return
  if has_changes; then
    warn "You have uncommitted changes."
    confirm "Commit them now?" && save_work || return
  fi
  branch=$(current_branch)
  say "Pushing $branch"
  git push -u origin "$branch" || { fail "Push failed."; return; }
  if gh pr view "$branch" >/dev/null 2>&1; then
    say "PR already open; it now includes your latest commits:"
    gh pr view "$branch" --json url -q .url
    return
  fi
  read -rp "PR title: " title
  echo "Describe what changed and how to test it (finish with an empty line):"
  body=""
  while IFS= read -r line && [[ -n "$line" ]]; do body+="$line"$'\n'; done
  read -rp "Reviewer's GitHub username (blank to pick later on GitHub): " reviewer
  args=(--base "$MAIN" --head "$branch" --title "${title:-$branch}" --body "${body:-No description.}")
  [[ -n "$reviewer" ]] && args+=(--reviewer "$reviewer")
  gh pr create "${args[@]}" && say "PR created. Share the link above with your reviewer."
}

sync_main() {
  on_main_guard || return
  if has_changes; then
    warn "Commit your changes before syncing."
    confirm "Commit them now?" && save_work || return
  fi
  say "Pulling latest $MAIN into $(current_branch)"
  if git pull --no-rebase origin "$MAIN"; then
    say "Up to date with $MAIN."
  else
    fail "Merge conflict. Open the files listed below in VS Code, pick Accept Current / Incoming / Both, save,"
    fail "then run option 2 (save work) and option 3 (push)."
    git diff --name-only --diff-filter=U
  fi
}

review_pr() {
  say "Open pull requests:"
  gh pr list || return
  read -rp "PR number to check out and test (blank to cancel): " n
  [[ -z "$n" ]] && return
  if has_changes; then fail "Commit your own changes first (option 2)."; return; fi
  gh pr checkout "$n" && npm install && say "You're on PR #$n's branch. Test it, then approve or request changes on GitHub:" \
    && gh pr view "$n" --json url -q .url
}

finish_task() {
  branch=$(current_branch)
  if [[ "$branch" == "$MAIN" ]]; then
    git pull; say "$MAIN updated."; return
  fi
  state=$(gh pr view "$branch" --json state -q .state 2>/dev/null)
  if [[ "$state" != "MERGED" ]]; then
    fail "PR for $branch is not merged yet (state: ${state:-none}). Merge it on GitHub first."
    return
  fi
  git checkout "$MAIN" && git pull && git branch -D "$branch" \
    && say "Done. $branch removed, $MAIN is current. Start your next task with option 1."
}

status() {
  echo "Branch: ${bold}$(current_branch)${reset}"
  git status --short
  gh pr view "$(current_branch)" --json number,state,reviewDecision,url \
    -q '"PR #\(.number): \(.state)  review: \(.reviewDecision // "pending")  \(.url)"' 2>/dev/null \
    || echo "No PR for this branch."
}

cd "$(git rev-parse --show-toplevel 2>/dev/null)" || { fail "Run this inside the repo folder."; exit 1; }
command -v gh >/dev/null || warn "GitHub CLI (gh) not found; PR options won't work outside Codespaces."

while true; do
  echo
  echo "${bold}Recipe Finder Git helper${reset}  (on: $(current_branch))"
  echo
  echo " 1) START something new"
  echo "      Use before you begin any new feature or fix."
  echo " 2) SAVE my work"
  echo "      Use whenever something works. Do this often."
  echo " 3) SEND my work for review"
  echo "      Use when your task is done. Opens a pull request."
  echo " 4) CATCH UP with the team"
  echo "      Use if teammates merged changes while you were working."
  echo " 5) REVIEW a teammate's work"
  echo "      Use when someone asks you to review their pull request."
  echo " 6) FINISH my task"
  echo "      Use after your pull request is merged on GitHub."
  echo " 7) WHERE am I?"
  echo "      Shows your branch, unsaved changes, and review status."
  echo " q) Quit"
  echo
  read -rp "Choose: " c
  case "$c" in
    1) start_task ;; 2) save_work ;; 3) push_and_pr ;; 4) sync_main ;;
    5) review_pr ;; 6) finish_task ;; 7) status ;; q|Q) exit 0 ;;
    *) warn "Unknown choice." ;;
  esac
done
