"""Lesson logic against a scratch Postgres database, with a fake tutor."""

from __future__ import annotations

import asyncio
from datetime import UTC, date, datetime, timedelta

import psycopg
import pytest

from patternly.learning.scheduler import Outcome
from patternly.service.auth import hash_password
from patternly.service.db import apply_schema
from patternly.service.lessons import (
    MAX_ATTEMPTS,
    Learner,
    LessonError,
    get_progress,
    get_streak,
    local_today,
    show_answer,
    submit_attempt,
    todays_lesson,
)

from .conftest import fake_grader, two_pattern_content

NOON = datetime(2026, 11, 11, 12, tzinfo=UTC)


@pytest.fixture
def content(content_dir):
    return two_pattern_content(content_dir)


def run(clean_db, fn):
    async def go():
        async with await psycopg.AsyncConnection.connect(clean_db, autocommit=True) as conn:
            cur = await conn.execute(
                "INSERT INTO learners (email, password_hash, timezone) VALUES ('a@x.test', %s, 'UTC') RETURNING id",
                (hash_password("pw"),),
            )
            learner = Learner((await cur.fetchone())[0], "a@x.test", "UTC")
            return await fn(conn, learner)

    return asyncio.run(go())


def test_local_today_uses_learner_time_zone():
    late = datetime(2026, 11, 11, 3, tzinfo=UTC)  # 10 pm on the 10th in New York
    assert local_today(late, "America/New_York") == date(2026, 11, 10)
    assert local_today(late, "Asia/Tokyo") == date(2026, 11, 11)


def test_todays_lesson_is_stable_within_a_day(clean_db, content):
    async def fn(conn, learner):
        first = await todays_lesson(conn, content, learner, NOON)
        again = await todays_lesson(conn, content, learner, NOON + timedelta(hours=3))
        return first, again

    first, again = run(clean_db, fn)
    assert first == again
    assert (first["kind"], first["status"]) == ("new", "open")


def test_learners_start_with_different_lessons(clean_db, content):
    async def fn(conn, learner):
        others = [Learner(learner.id + n, "", "UTC") for n in range(1, 30)]
        for o in others:
            await conn.execute(
                "INSERT INTO learners (id, email, password_hash, timezone) VALUES (%s, %s, 'x', 'UTC')",
                (o.id, f"{o.id}@x.test"),
            )
        return {(await todays_lesson(conn, content, o, NOON))["scenario_id"] for o in [learner, *others]}

    assert run(clean_db, fn) == {"s-a1", "s-a2", "s-b1", "s-b2"}


def test_pass_after_a_hint_finishes_and_schedules(clean_db, content):
    async def fn(conn, learner):
        await todays_lesson(conn, content, learner, NOON)
        a1, lesson = await submit_attempt(conn, content, learner, "wrong idea", NOON, fake_grader)
        assert (a1["verdict"], a1["hint_level"], lesson["status"]) == ("fail", 1, "open")
        assert "evidence" not in a1  # stays on the server: it can describe the hidden rubric
        cur = await conn.execute("SELECT evidence FROM attempts WHERE lesson_id = %s", (lesson["id"],))
        evidence = (await cur.fetchone())[0]
        assert evidence == {r: f"says {r}" for r in content.scenarios[lesson["scenario_id"]].rubric_ids}
        a2, lesson = await submit_attempt(conn, content, learner, "right idea", NOON, fake_grader)
        assert (a2["attempt"], a2["verdict"], lesson["status"], lesson["outcome"]) == (2, "pass", "passed", "hinted")
        with pytest.raises(LessonError) as e:
            await submit_attempt(conn, content, learner, "again", NOON, fake_grader)
        assert e.value.status == 409
        return await get_progress(conn, learner.id), await get_streak(conn, learner, NOON)

    progress, streak = run(clean_db, fn)
    assert progress["pat-a"].box == 1 and progress["pat-a"].due == date(2026, 11, 16)
    assert (streak.current, streak.done_today) == (1, True)


def test_missed_pattern_comes_back_as_review(clean_db, content):
    async def fn(conn, learner):
        first = await todays_lesson(conn, content, learner, NOON)
        for _ in range(MAX_ATTEMPTS):
            _, lesson = await submit_attempt(conn, content, learner, "wrong", NOON, fake_grader)
        assert (lesson["status"], lesson["outcome"]) == ("revealed", "missed")
        tomorrow = await todays_lesson(conn, content, learner, NOON + timedelta(days=1))
        later = await todays_lesson(conn, content, learner, NOON + timedelta(days=5))
        return first, tomorrow, later

    first, tomorrow, later = run(clean_db, fn)
    # Not the next day: a new pattern comes first.
    assert tomorrow["kind"] == "new" and tomorrow["pattern_id"] != first["pattern_id"]
    # Five days later, the same pattern with a scenario the learner hasn't seen.
    assert (later["pattern_id"], later["kind"]) == (first["pattern_id"], "review")
    assert later["scenario_id"] != first["scenario_id"]


def ungraded(scenario, answer, history, learner_id):
    """The backup grader, on an answer it can't confirm."""
    r = fake_grader(scenario, answer, history, learner_id)
    if r.verdict == "fail":
        r.verdict = "ungraded"
    return r


def test_ungraded_tries_dont_count_once_the_tutor_is_back(clean_db, content):
    async def fn(conn, learner):
        await todays_lesson(conn, content, learner, NOON)
        for _ in range(MAX_ATTEMPTS):
            _, lesson = await submit_attempt(conn, content, learner, "my idea", NOON, ungraded, "offline")
        assert lesson["status"] == "open"
        # The tutor's pass is the first graded try, so it's a clean solve.
        a, lesson = await submit_attempt(conn, content, learner, "right", NOON, fake_grader)
        assert (a["attempt"], lesson["status"], lesson["outcome"]) == (MAX_ATTEMPTS + 1, "passed", "clean")

        # Next day: the tutor's fails still use up all four tries, whatever happens in between.
        day2 = NOON + timedelta(days=1)
        await todays_lesson(conn, content, learner, day2)
        for n in range(MAX_ATTEMPTS):
            await submit_attempt(conn, content, learner, "my idea", day2, ungraded, "offline")
            _, lesson = await submit_attempt(conn, content, learner, "wrong", day2, fake_grader)
            assert lesson["status"] == ("open" if n < MAX_ATTEMPTS - 1 else "revealed")
        assert lesson["outcome"] == "missed"

    run(clean_db, fn)


def test_showing_the_answer_leaves_the_review_schedule_alone(clean_db, content):
    async def fn(conn, learner):
        first = await todays_lesson(conn, content, learner, NOON)
        await submit_attempt(conn, content, learner, "right", NOON, fake_grader)  # box 2, back in 7 days
        before = (await get_progress(conn, learner.id))[first["pattern_id"]]

        # The day it's due, the tutor is out.
        due = NOON + timedelta(days=7)
        review = await todays_lesson(conn, content, learner, due)
        assert (review["pattern_id"], review["kind"]) == (first["pattern_id"], "review")
        with pytest.raises(LessonError) as e:
            await show_answer(conn, learner, due)
        assert e.value.status == 409
        await submit_attempt(conn, content, learner, "my idea", due, ungraded, "offline")
        lesson = await show_answer(conn, learner, due)
        assert (lesson["status"], lesson["outcome"]) == ("ungraded", None)
        after = (await get_progress(conn, learner.id))[first["pattern_id"]]
        assert after == before and (after.box, after.last_outcome) == (2, Outcome.CLEAN)
        assert (await get_streak(conn, learner, due)).done_today

        # Still due, so it's the next day's lesson.
        again = await todays_lesson(conn, content, learner, due + timedelta(days=1))
        assert (again["pattern_id"], again["kind"]) == (first["pattern_id"], "review")

    run(clean_db, fn)


def test_an_ungraded_new_pattern_stays_new(clean_db, content):
    async def fn(conn, learner):
        first = await todays_lesson(conn, content, learner, NOON)
        await submit_attempt(conn, content, learner, "my idea", NOON, ungraded, "offline")
        await show_answer(conn, learner, NOON)
        assert await get_progress(conn, learner.id) == {}
        tomorrow = await todays_lesson(conn, content, learner, NOON + timedelta(days=1))
        assert (tomorrow["pattern_id"], tomorrow["kind"]) == (first["pattern_id"], "new")
        assert tomorrow["scenario_id"] != first["scenario_id"]  # with a question they haven't seen

    run(clean_db, fn)


def test_the_answer_cant_be_skipped_to_after_a_graded_fail(clean_db, content):
    async def fn(conn, learner):
        await todays_lesson(conn, content, learner, NOON)
        await submit_attempt(conn, content, learner, "my idea", NOON, ungraded, "offline")
        await submit_attempt(conn, content, learner, "wrong", NOON, fake_grader)
        with pytest.raises(LessonError) as e:
            await show_answer(conn, learner, NOON)
        assert e.value.status == 409

    run(clean_db, fn)


def test_schema_upgrade_allows_ungraded(clean_db):
    """A database created before ungraded tries gets the wider checks, and applying the schema twice is fine."""

    async def fn(conn, learner):
        async with conn.transaction(force_rollback=True):
            await conn.execute("ALTER TABLE attempts DROP CONSTRAINT attempts_verdict_check")
            await conn.execute("ALTER TABLE attempts ADD CHECK (verdict IN ('pass', 'fail'))")
            await conn.execute("ALTER TABLE lessons DROP CONSTRAINT lessons_status_check")
            await conn.execute("ALTER TABLE lessons ADD CHECK (status IN ('open', 'passed', 'revealed'))")
            await apply_schema(conn)
            await apply_schema(conn)
            cur = await conn.execute(
                """SELECT conname, pg_get_constraintdef(oid) LIKE '%ungraded%' FROM pg_constraint
                   WHERE conname IN ('attempts_verdict_check', 'lessons_status_check') ORDER BY conname"""
            )
            assert await cur.fetchall() == [("attempts_verdict_check", True), ("lessons_status_check", True)]

    run(clean_db, fn)


def test_clean_pass_moves_on_to_a_new_pattern_and_extends_streak(clean_db, content):
    async def fn(conn, learner):
        await todays_lesson(conn, content, learner, NOON)
        await submit_attempt(conn, content, learner, "right", NOON, fake_grader)
        day2 = NOON + timedelta(days=1)
        lesson = await todays_lesson(conn, content, learner, day2)
        await submit_attempt(conn, content, learner, "right", day2, fake_grader)
        return lesson, await get_streak(conn, learner, day2)

    lesson, streak = run(clean_db, fn)
    assert (lesson["pattern_id"], lesson["kind"]) == ("pat-b", "new")
    assert streak.current == 2


def test_submit_without_lesson_and_tutor_errors(clean_db, content):
    def broken(scenario, answer, history, learner_id):
        r = fake_grader(scenario, answer, history, learner_id)
        r.error, r.items = "RuntimeError: boom", None
        return r

    async def fn(conn, learner):
        with pytest.raises(LessonError) as e:
            await submit_attempt(conn, content, learner, "x", NOON, fake_grader)
        assert e.value.status == 404
        lesson = await todays_lesson(conn, content, learner, NOON)
        with pytest.raises(LessonError) as e:
            await submit_attempt(conn, content, learner, "x", NOON, broken)
        assert e.value.status == 502
        cur = await conn.execute("SELECT count(*) FROM attempts WHERE lesson_id = %s", (lesson["id"],))
        return (await cur.fetchone())[0]

    assert run(clean_db, fn) == 0  # nothing saved
