"""The word-matching graders: `patternly serve --offline`, and the backup for when the tutor isn't available."""

from __future__ import annotations

from pathlib import Path

from patternly.content.loader import load_content
from patternly.content.models import Verdict
from patternly.service.offline import backup_grader, offline_grader
from patternly.tutor.history import AttemptRecord, InMemoryHistory

from .conftest import scenario


def test_word_overlap_grading_and_hand_written_hints(content_dir):
    content_dir.patterns([{"id": "p", "name": "P"}])
    s = scenario("s1", "p")
    s["rubric"] = [
        {"id": "count", "idea": "Counts the failures inside the window."},
        {"id": "shrink", "idea": "Shrinks from the left when there are too many."},
    ]
    content_dir.scenario(s)
    sc = load_content(content_dir.root).scenarios["s1"]
    history = InMemoryHistory()

    r = offline_grader(sc, "I count failures in a window", history, "u")
    assert [c.hit for c in r.items] == [True, False]
    assert (r.verdict, r.hint_level, r.hint) == ("fail", 1, sc.hints[0])

    history.add(AttemptRecord("u", "s1", 1, "fail", {}, sc.hints[0], 1))
    r = offline_grader(sc, "count failures in the window; shrink from the left when too many", history, "u")
    assert r.verdict == "pass" and r.hint == "" and r.attempt == 2


def test_minor_items_can_be_missed(content_dir):
    content_dir.patterns([{"id": "p", "name": "P"}])
    s = scenario("s1", "p")
    s["rubric"] = [
        {"id": "count", "idea": "Counts the failures inside the window."},
        {"id": "cost", "idea": "Linear time overall.", "minor": True},
    ]
    content_dir.scenario(s)
    sc = load_content(content_dir.root).scenarios["s1"]
    r = offline_grader(sc, "I count failures in a window", InMemoryHistory(), "u")
    assert [c.hit for c in r.items] == [True, False]
    assert r.verdict == "pass" and r.hint == ""


def test_backup_grader_never_fails_an_answer(content_dir):
    content_dir.patterns([{"id": "p", "name": "P"}])
    s = scenario("s1", "p")
    s["rubric"] = [{"id": "count", "idea": "Counts the failures inside the window."}]
    content_dir.scenario(s)
    sc = load_content(content_dir.root).scenarios["s1"]
    history = InMemoryHistory()

    assert offline_grader(sc, "tally the bad ones", history, "u").verdict == "fail"
    r = backup_grader(sc, "tally the bad ones", history, "u")
    assert (r.verdict, r.hint_level, r.hint) == ("ungraded", 1, sc.hints[0])
    # The next hint is still a stronger one.
    history.add(AttemptRecord("u", "s1", 1, "ungraded", {}, sc.hints[0], 1))
    r = backup_grader(sc, "tally the bad ones again", history, "u")
    assert (r.verdict, r.hint_level, r.hint) == ("ungraded", 2, sc.hints[1])
    r = backup_grader(sc, "I count failures in a window", history, "u")
    assert (r.verdict, r.hint) == ("pass", "")


def test_backup_grader_on_the_real_questions():
    """No correct answer is failed, and nothing wrong or empty of ideas passes."""
    content = load_content(Path(__file__).parents[2] / "content")
    scenarios = list(content.scenarios.values())
    assert len(scenarios) >= 60

    def verdict(scenario, text):
        return backup_grader(scenario, text, InMemoryHistory(), "u").verdict

    assert {verdict(s, s.reference_solution) for s in scenarios} == {"pass", "ungraded"}
    wrong = [a for a in content.dev_answers() if a.answer.verdict == Verdict.FAIL]
    assert wrong and {verdict(a.scenario, a.answer.text) for a in wrong} == {"ungraded"}
    # Repeating the question back.
    assert {verdict(s, s.prompt) for s in scenarios} == {"ungraded"}
