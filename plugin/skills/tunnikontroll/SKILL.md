---
name: tunnikontroll
description: Make a "tunnikontroll" — a 5-minute end-of-lesson phone quiz for an Estonian maths class — from the topic a teacher names. Looks up the topic in the bundled Estonian national curricula (põhikool, gümnaasium kitsas/lai and electives, lihtsustatud õpe, vocational), writes 6 short multiple-choice questions in 3 versions each, every wrong option built from a named typical error, checks the maths with code, and returns one JSON file the teacher loads at https://aivarots.github.io/tunnikontroll/opetaja.html. Use whenever a teacher asks for a tunnikontroll, exit quiz, lõpuviktoriin, kiirkontroll or a short quiz on a maths topic in Estonian.
---

# Tunnikontroll

The teacher names a topic (and usually a grade or course). You return **one JSON file** that the teacher
loads on the teacher page. The page shows a QR code; students play on their phones for 5 minutes; the
teacher downloads the results as Excel. Nothing is stored on a server, so the file you write is the
whole quiz: get it right.

## Steps

1. **Pin down the topic and level.** You need: the topic, the school level (põhikool grade 1–9,
   gümnaasium kitsas or lai matemaatika and the course, or lihtsustatud õpe), and optionally what the
   lesson actually covered (a textbook section, the examples done in class). If the level is missing,
   ask once, in Estonian, in one short line. Do not ask anything else you can decide yourself.
   If the teacher also names earlier topics to repeat, plan 4 questions on today's topic and 2 on those.

2. **Find the curriculum text.** Open `references/oppekavad/README.md`, use its topic index to find
   the file and section for that level, and read that section. Quote the matching learning outcome(s)
   (õpitulemus) verbatim, with their numbers, in the `curriculum` field together with the
   curriculum's name and the stage/course, e.g. `Gümnaasiumi riiklik õppekava, lisa 5, lai
   matemaatika, II kursus „Võrrandid ja võrrandisüsteemid“: „3) lahendab ühe tundmatuga lineaar-,
   ruut-, murd- … võrrandeid …“`. Never paraphrase an outcome and present it as a quote.
   - The curricula in force (2025 wording) list **outcomes only**: the content (õppesisu) is set by
     each school's own syllabus. So the outcome tells you the skill and its ceiling; what the class
     actually did comes from the teacher. Only the gymnasium elective courses
     (`gumnaasium-valikkursused.md`) also list content.
   - Põhikool outcomes are per **kooliaste** (grades 1–3, 4–6, 7–9), not per grade. For a single
     grade, aim at what that stage's outcome needs and stay below the next stage.
   - Levels covered: põhikool I–III kooliaste, gümnaasium kitsas (I–VIII) and lai (I–XIV),
     gymnasium maths electives, lihtsustatud õpe and toimetulekuõpe, vocational upper-secondary maths
     (kutseharidusstandard), ettevalmistav õpe (an advisory framework, not law: say so if you use it).
   - If the topic is not in the curriculum for that level, tell the teacher and ask whether to go on.
     Stay at or below the level the curriculum sets for that grade/course.

3. **Write 2–3 goals** (`goals`): "Ma oskan …" lines a student understands, each a skill the
   questions test, derived from the outcome. Every question points to one goal by index.

4. **Write the questions** following `references/kusimused.md` (read it every time): 6 questions,
   3 versions each with other numbers, 4 options, the right option **first** in the file, each wrong
   option made by a named error and explained in `why`, an `explain` line per version. Each question is
   answerable in **well under a minute**, mostly in the head.

5. **Check every number with code** if you can run code (Python + sympy): compute the right answer and
   compute each distractor from its error, and assert the four options are distinct. Fix anything that
   fails. If you cannot run code, check each version twice by hand and tell the teacher the file was
   not machine-checked.

6. **Validate the file**: run `python scripts/kontrolli.py <file>.json` if you can run code. It checks
   the format and the typography rules. Fix every ERROR; read every WARN.

7. **Hand over a link** — the teacher should not have to upload anything. Save the quiz as a `.json`
   file and run `python scripts/link.py <file>.json`: it checks the file again and prints the teacher's
   link (`https://aivarots.github.io/tunnikontroll/opetaja.html#q=1.…`, about 3 000 characters; the
   quiz is inside the link, compressed). Give that link as **one clickable Markdown link** with the
   text „Ava tunnikontroll“, never broken across lines or shortened. Also attach the `.json` file
   (name it from the topic, e.g. `ruutvorrand-lahendivalem.json`) as a backup.
   If you cannot run code, you cannot make the link: give the `.json` file (or the JSON in one code
   block) and tell the teacher to drop it onto https://aivarots.github.io/tunnikontroll/opetaja.html.
   Then in Estonian, briefly: the curriculum outcome used, the goals, one line per question saying
   what it tests, whether the maths was machine-checked, and how to use it:
   „Klõpsa lingil (projektoriga arvutis), kontrolli küsimusi ja vajuta „Näita QR-koodi“; tunni lõpus
   „Ava tunnikontroll“. Tulemused salvestad nupuga „Salvesta Excel“. Linki ära õpilastele jaga: selles
   on õiged vastused — õpilased saavad oma lingi QR-koodist.“

## Rules that are easy to forget

- Language: Estonian, the register of an Estonian maths textbook. Use the curriculum's and the
  textbook's terms (e.g. *lahendivalem*, *diskriminant*, *nullkoht*, *murru taandamine*), not
  translations of English terms. If unsure whether an Estonian word or form exists, check it with a
  spell-checker or an Estonian morphology tool if you have one; never invent a form.
- Typography (see `references/kusimused.md`): decimal comma `0,25`; minus `−` (U+2212), not a hyphen;
  `·` for multiplication where a sign is needed; no-break spaces inside short formulas so a phone never
  breaks `x = −3` across lines; sets and intervals with semicolons `{1; 2}`, `]2; 5[`.
- Never label a question as a riigieksam or textbook task. These are your own short questions.
- Never ask for or put student data in the file. The file holds questions only.
- Do not add a time limit per question, a bonus rule, or extra fields the format does not have.

## Files

- `references/kusimused.md` — how to write the questions (read every time).
- `references/formaat.md` — the JSON format, field by field, with an example.
- `references/oppekavad/` — the national curricula, maths parts, verbatim; `README.md` is the index.
- `scripts/kontrolli.py` — format and typography check (Python 3, no packages needed).
- `scripts/link.py` — makes the teacher's link from a checked quiz file.
