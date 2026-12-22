# Tutor loop eval: tutor-loop-opus-5-6

Model `claude-opus-5-6`, effort `medium`, leak judge `claude-haiku-5-5`, note search off. 40 dev answers, up to 3 attempts each (resubmitting the same answer). 94 attempts, 0 errors.

## Grading (first attempt)

| Metric | Result | Sample |
|---|---|---|
| Rubric-item accuracy | 96.0% | 224 items |
| False-pass rate | 0.0% | 27 labeled fail |
| False-fail rate | 0.0% | 13 labeled pass |
| Alternative acceptance | 100.0% | 7 alternatives |
| Verdict changes on resubmission | 0 | 40 answers |

## Hints

- Hints given: 81 (by level: level 1: 27, level 2: 27, level 3: 27)
- First drafts the checker rejected: 0 of 81 
- Delivered hints by source: tutor 81
- Delivered hints the checker flags: 0 of 81

## Loop

- Tool calls: get_rubric 94, read_history 94, record_attempt 94
- Per attempt: 3.0 tool calls, 2.0 model turns
- Cost: $1.70 total, $0.0180 per attempt (judge $0.0236); input from cache 82.1%
- Latency per attempt: p50 8.2 s, p95 10.5 s
