#!/usr/bin/env python3
"""Inert since M107: the report line of M62 is removed (`docs/workflow/README.md` §5 "Stop-loss").

`.claude/settings.json` no longer names this hook, but a session started before M107 keeps the hooks it loaded and
runs this path after each tool call; without the file that call fails with exit 2, which every running worker would
see as a hook error. It reads nothing and prints nothing. Remove it at the end-of-stage review of `ferrum-view`'s
specification, when no session started before M107 is running (E241).
"""
