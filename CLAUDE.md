# neko.gamedevs: teamwork rules for Claude

Two people build this game together. Each one talks to their own Claude Code,
and this repo is the only thing the two sessions share. Everyone works on `main`.
They want to just chat, so handle git for them and explain in plain words.

## On every message

`.claude/hooks/check-teammate.sh` runs by itself on each message. It gives the
time the message arrived and lists changes that are not on this computer yet.

1. If it lists changes, first tell the user in one or two plain sentences who
   changed what.
2. Before changing the game, run `git pull --rebase --autostash origin main`.
3. Make the change the user asked for, and check that the game still runs.
4. Commit only that change, and push to `main` right away. Small, frequent
   pushes keep the two people in step.

If a push is rejected, the other person pushed first: pull again, apply the
rules below, then push.

## The game

A 2.5D side-on shooter for Android: 3D graphics, but everyone moves only left,
right, up and down. Up to a few friends play over the same Wi-Fi or hotspot, with
one phone hosting and no online server. The idea comes from Mini Militia, but the
name, characters, maps, art and sounds must be our own.

- Made with Godot 4.8 (the standard version, GDScript). Open `project.godot`.
- `player/` is the character (`player.tscn`, `player.gd`) and `world/main.tscn` is
  the map. Everything stays at z = 0.
- Keep the Compatibility renderer and simple shapes: it must run well on phones
  and on a computer with little memory.
- Write game code so it can work with several players. Do not assume there is
  only one.
- Commit the `.uid` and `.import` files. Never commit `.godot/` or signing keys.
- If Godot is not available (phone sessions), say the change is untested.
- If you are not on `main` (phone sessions often use their own branch), the other
  person will not get the work until it is merged into `main`. Tell the user so,
  and merge it when they say yes.
- The first browser maps were removed. Do not bring them back unless asked.
  https://neko-21-dev.github.io/neko.gamedevs/ shows only a placeholder for now.

## When the two people want different things

The request that was **sent last wins**. Example: one person asks for a blue
game, then the other asks for a red one. The game becomes red.

- Compare the `Asked-at` times in the commits, not the push times.
- Always tell the user when their request replaces something the other person
  asked for, or when the other person's later request replaced theirs. Say what
  it was before and what it is now.
- Replace only the part that clashes. Keep everything else from both people.
- If it is unclear which was sent last, or the later request would remove a
  large piece of the other person's work, ask the user before going on.

## Commit messages

    Make the game background red

    Replaces: blue background (asked for by <name>)
    Asked-at: 2026-01-31T14:05:00Z

Leave out `Replaces` when nothing was replaced.

## First time on a computer

If `git config user.name` is empty, ask for the person's GitHub username. Set it
for this repo only, with their GitHub no-reply address as the email, so their
real email stays out of the project.

## Never

- Never force-push or rewrite commits that are already on `main`.
- Never resolve a conflict by throwing away the other person's unrelated work.
- Never commit passwords, API keys or tokens.
