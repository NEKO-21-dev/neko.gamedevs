#!/bin/bash
# Runs each time someone sends Claude a message. What it prints goes to Claude.
# It only looks: it never changes any game files.
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
export GIT_TERMINAL_PROMPT=0 GCM_INTERACTIVE=never

echo "This message arrived at $(date -u +%Y-%m-%dT%H:%M:%SZ) (use this for Asked-at)."

if ! git fetch -q origin main 2>/dev/null; then
  echo "Could not check GitHub for the other person's changes. Tell the user."
  exit 0
fi

new=$(git log --reverse --format='- %an: %s%n%w(0,4,4)%b' HEAD..origin/main 2>/dev/null)
if [ -n "$new" ]; then
  echo "New changes on GitHub that are not on this computer yet:"
  echo "$new"
  echo "Tell the user about these, and pull them before changing the game."
fi
exit 0
