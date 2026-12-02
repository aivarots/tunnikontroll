# How to write tunnikontroll questions

These rules come from a year of using the tunnikontroll in a gymnasium maths class (G1D, 2026). Each
one was added because something went wrong without it.

## The shape

- **6 questions, 5 minutes.** Students play on phones at the end of the lesson. A question must take
  **well under a minute**: recall a definition, spot the right next step, do one short computation in
  the head. A 60–90 s computation is too long — it was replaced by definition and method questions.
- **4 options**, exactly one right. The right option is **first** in the file (`options[0]`); the game
  shuffles the order for every student.
- **3 versions per question** with other numbers or another instance of the same skill. Neighbours get
  different versions, so copying from the next phone does not work. The three versions test the
  **same skill at the same difficulty** — not one easy and one hard.
- **Default mix: 4 questions on today's topic + 2 on earlier topics.** The earlier ones work as spaced
  revision and show what has not stuck. Use earlier topics the teacher names; if none are named, make
  all 6 on today's topic and say so.
- **Every question has a goal** (index into `goals`). The teacher's report adds up the wrong answers
  per goal.

## Kinds of question that work

1. **Definition / concept**: "Millise võrrandi diskriminant on negatiivne?" — recognise, not recall
   word for word.
2. **Method step**: show a line and ask which next line is right ("Võrrandist 3x − 7 = 2 järgmine
   õige rida on …"). Distractors are the next lines that the typical errors produce. These test the
   method, not just the result.
3. **Short computation**: one or two steps, small integers, no calculator. The answer should be a
   short expression or number.
4. **Interpretation**: read a graph description, a table or a word problem and pick the right
   expression or equation (not solve it to the end).

Avoid: "kõik eelnevad", "ükski ei sobi", true/false in disguise, questions that depend on reading a
picture (there is none on the phone), long word problems, anything that needs a calculator.

## Wrong options: each one is a real error

Every wrong option is what a student gets by making **one named, typical error**, and its `why` names
that error in one short sentence the student understands, written to the student:

```
"options": ["x = 4", "x = −4", "x = 16", "x = 2"],
"why":     ["", "Märk muutub, kui liige viiakse teisele poole: 3x = 12, mitte 3x = −12.",
                "Jagada tuleb 3-ga, mitte korrutada.", "12 : 3 = 4, mitte 2."]
```

- `why[0]` is always `""` (the right option needs no reason).
- Compute each distractor from its error (in code, if you can run code), so it is exactly what the
  error gives. Do not make up a random wrong number.
- Typical error families in school maths: sign errors (moving a term, minus before brackets), order
  of operations, `(a + b)² = a² + b²`, cancelling terms instead of factors, dividing by a variable
  that can be 0, forgetting the second root, `√(a + b) = √a + √b`, percent of the wrong base, mixing
  up units (minutes vs hours), mixing up the definitions of neighbouring concepts, reading a strict
  inequality as non-strict, area vs perimeter, `aᵐ · aⁿ = aᵐⁿ`.
- If two errors give the same value, pick another error or other numbers: the four options must be
  distinct (the checker enforces it).
- The options of one question should look alike (same form, similar length), so the right one does
  not stand out.

## `explain`: one line per version

Shown to the student after the deadline, under their answer: the short correct path, e.g.
`"3x = 12, seega x = 12 : 3 = 4."`. One or two sentences, no new theory.

## Typography (the phone shows plain text)

- No LaTeX, no Markdown. Use Unicode: `x²`, `x³`, `√2`, `∛8`, `π`, `≤`, `≥`, `≠`, `·`, `∞`, `°`.
- Fractions: `3/4`, `(x + 1)/(x − 2)` — brackets wherever the numerator or denominator has more than
  one term.
- **Minus is `−` (U+2212)**, never a hyphen `-`. **Decimal comma**: `2,5`. Thousands with a space:
  `12 500`.
- Sets and intervals with semicolons: `{−1; 3}`, `[0; 5]`, `]2; ∞[` — Estonian textbooks write
  `]a; b[` for an open interval; if the teacher's class also uses `(a; b)`, either is fine, but be
  consistent within the quiz.
- Spaces around `=`, `+`, `−`, `<`, `>`. Glue short formulas with **no-break spaces** (U+00A0) so the
  phone does not break `x = −3` or `2 + 3` across lines: in JSON write the character itself.
- Multiplication and division: never set a task whose answer depends on reading `a : b · c` or `8 : 2(2 + 2)`
  one way; use brackets or a fraction.
- Units after numbers with a space: `45 km/h`, `90 min`, `15 %`.

## Level

- Stay inside the curriculum outcome for that grade or course. A gymnasium question may use what the
  põhikool taught; a põhikool question must not use gymnasium content.
- Numbers small and friendly: the question tests the idea, not arithmetic stamina.
- Questions on earlier topics: the commonest errors of those topics, if the teacher has a report from
  an earlier tunnikontroll (the Excel's "Vead" sheet), take the questions with the most wrong answers.

## Before handing over

- Every right answer and distractor computed by code (or checked twice by hand, and said so).
- `python scripts/kontrolli.py quiz.json` passes with no ERROR.
- Read each question once as a 15-year-old on a phone: is it clear what is asked, in under 10 seconds?
