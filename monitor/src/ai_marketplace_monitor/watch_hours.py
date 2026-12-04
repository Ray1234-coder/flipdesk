"""Local watch hours, using Eastern time including daylight saving changes."""
from datetime import datetime
from zoneinfo import ZoneInfo


def watch_is_open(now=None):
    current = datetime.now(ZoneInfo("America/New_York")) if now is None else now.astimezone(ZoneInfo("America/New_York"))
    return 7 <= current.hour < 23
