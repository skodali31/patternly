"""Pick today's lesson: an overdue review first, else the next new pattern, else extra practice."""

from __future__ import annotations

import hashlib
from collections.abc import Iterable
from dataclasses import dataclass
from datetime import date

from .scheduler import Progress


@dataclass(frozen=True)
class Pick:
    scenario: str
    pattern: str
    kind: str  # "review", "new", or "practice"


def learner_order(ids: Iterable[str], learner_id: int) -> list[str]:
    """The ids in an order that differs between learners but never changes for one learner.

    Each id gets its own hash, so adding content later slots it in without reshuffling the rest.
    """
    return sorted(ids, key=lambda i: hashlib.sha256(f"{learner_id}:{i}".encode()).digest())


def pick_scenario(scenarios: list[str], last_seen: dict[str, date]) -> str:
    """The first scenario in the list the learner hasn't seen, else the one seen longest ago."""
    unseen = [s for s in scenarios if s not in last_seen]
    if unseen:
        return unseen[0]
    return min(scenarios, key=lambda s: last_seen[s])


def plan(
    today: date,
    curriculum: list[str],
    scenarios_by_pattern: dict[str, list[str]],
    progress: dict[str, Progress],
    last_seen: dict[str, date],
) -> Pick:
    """`curriculum` is the pattern order for new lessons, and each pattern's scenarios are used in list order.

    `last_seen` maps scenario id -> last lesson date.
    """
    teachable = [p for p in curriculum if scenarios_by_pattern.get(p)]
    if not teachable:
        raise ValueError("no patterns with scenarios")
    due = sorted(
        (p for p in progress.values() if p.due <= today and p.pattern in teachable), key=lambda p: (p.due, p.box)
    )
    if due:
        pattern, kind = due[0].pattern, "review"
    else:
        new = [p for p in teachable if p not in progress]
        if new:
            pattern, kind = new[0], "new"
        else:
            pattern, kind = practice_pattern(teachable, scenarios_by_pattern, progress, last_seen), "practice"
    return Pick(pick_scenario(scenarios_by_pattern[pattern], last_seen), pattern, kind)


def practice_pattern(
    teachable: list[str],
    scenarios_by_pattern: dict[str, list[str]],
    progress: dict[str, Progress],
    last_seen: dict[str, date],
) -> str:
    """The soonest-due pattern that still has an unseen scenario, else the one whose scenario was seen longest ago.

    Going by due date alone would keep returning to one weak pattern and repeat its scenarios within days.
    """
    unseen = [p for p in teachable if any(s not in last_seen for s in scenarios_by_pattern[p])]
    if unseen:
        return min(unseen, key=lambda p: (progress[p].due, progress[p].box))
    return min(teachable, key=lambda p: min(last_seen[s] for s in scenarios_by_pattern[p]))
