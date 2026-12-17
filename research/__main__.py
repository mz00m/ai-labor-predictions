"""Use python3 -m research COMMAND '{"argument":"value"}' or pipe one object to COMMAND -."""

import inspect
import json
import sys

from .analysis import compare_models, hiring, occupations
from .corpus import audit, search, simulate, status, sync, trace
from .db import now
from .documents import candidates, extract
from .export import bundle, export
from .monitor import capture, events, scan, schedule
from .review import decide, preview, propose, queue, recall, remember


def brief() -> dict:
    """Run an offline research pass. Rank proxy-sensitive charts, flag low coverage and show review work."""
    charts = simulate(exclude_proxies=True)
    sensitive = [r for r in charts if r["removed"]]
    for item in sensitive:
        item["delta"] = None if item["after"] is None else round(item["after"] - item["before"], 2)
    sensitive.sort(key=lambda r: -abs(r["delta"]) if r["delta"] is not None else float("-inf"))
    return {
        "created": now(),
        "coverage": status(),
        "integrity": audit(),
        "due": schedule(),
        "recentChecks": events(limit=10),
        "pending": queue(limit=10),
        "fewDirectPoints": [r["chart"] for r in charts if r["remaining"] < 3],
        "proxySensitivity": sensitive,
        "largestModelGaps": compare_models(limit=5),
    }


def daily() -> dict:
    """One scheduled pass. Check due publishers, then produce a review brief and exit."""
    checked = scan()
    return {**brief(), "checksThisRun": checked}


READ = (
    status,
    search,
    trace,
    simulate,
    audit,
    queue,
    preview,
    recall,
    schedule,
    events,
    candidates,
    hiring,
    occupations,
    compare_models,
    brief,
)
CONTRIBUTE = (propose, remember)
LOCAL = (daily, sync, extract, capture, scan, decide, export, bundle)
COMMANDS = {fn.__name__: fn for fn in READ + CONTRIBUTE + LOCAL}


def serve(contribute):
    from mcp.server.fastmcp import FastMCP

    server = FastMCP("JobsData Research")
    for fn in READ + (CONTRIBUTE if contribute else ()):
        server.add_tool(fn, structured_output=False)
    server.run(transport="stdio")


def main():
    args = sys.argv[1:]
    if not args or args[0] in ("--help", "help", "-h"):
        print(__doc__)
        for fn in COMMANDS.values():
            print(fn.__name__ + str(inspect.signature(fn)), "\n ", fn.__doc__)
        print("mcp [--contribute]    Start stdio MCP. The default is read only.")
        return
    if args in (["mcp"], ["mcp", "--contribute"]):
        serve("--contribute" in args)
        return
    try:
        if len(args) > 2 or args[0] not in COMMANDS:
            raise ValueError("Unknown command or extra arguments. See --help")
        raw = args[1] if len(args) == 2 else "{}"
        params = json.load(sys.stdin) if raw == "-" else json.loads(raw)
        result = COMMANDS[args[0]](**params)
        if args[0] == "export":
            sys.stdout.write(result["patch"])
        else:
            print(json.dumps(result, ensure_ascii=False, allow_nan=False, indent=2))
        checks = result if args[0] == "scan" else result["checksThisRun"] if args[0] == "daily" else []
        if any(r["event"] == "unverified" for r in checks):
            sys.exit(2)
    except (KeyError, TypeError, ValueError, OSError, ImportError) as exc:
        print(json.dumps({"error": str(exc)}), file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
