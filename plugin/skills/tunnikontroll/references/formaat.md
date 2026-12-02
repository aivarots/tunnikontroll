# The quiz file: `tunnikontroll/1`

One JSON file, UTF-8. The teacher page reads it; nothing else is needed.

```json
{
  "format": "tunnikontroll/1",
  "title": "Ruutvõrrand",
  "level": "Gümnaasium, lai matemaatika, 10. klass",
  "curriculum": "Gümnaasiumi riiklik õppekava, lisa 3, lai matemaatika, 2. kursus: „…“ (verbatim outcome)",
  "minutes": 5,
  "goals": [
    "Ma oskan leida ruutvõrrandi diskriminandi",
    "Ma oskan lahendada taandatud ruutvõrrandi"
  ],
  "questions": [
    {
      "goal": 0,
      "variants": [
        {
          "q": "Leia võrrandi x² − 5x + 6 = 0 diskriminant.",
          "options": ["1", "49", "−49", "−1"],
          "why": ["",
                  "4ac lahutatakse: 25 − 24, mitte 25 + 24.",
                  "(−5)² = 25, mitte −25.",
                  "Valem on b² − 4ac, mitte 4ac − b²."],
          "explain": "D = b² − 4ac = 25 − 24 = 1."
        }
      ]
    }
  ]
}
```

| Field | Required | Meaning |
|---|---|---|
| `format` | yes | Always `"tunnikontroll/1"`. |
| `title` | yes | The topic, short (shown on the projector and the phones). |
| `level` | no | School level, grade or course. Shown to the teacher, written into the Excel. |
| `curriculum` | no (but always fill it) | Curriculum name, stage/course and the verbatim outcome. |
| `minutes` | no | Default time; the teacher can change it. 5 is the norm. |
| `goals` | no (but always fill it) | 2–3 "Ma oskan …" lines. |
| `questions` | yes | 1–20 questions; 6 is the norm. Students get them in random order. |
| `questions[].goal` | no | Index into `goals`. |
| `questions[].variants` | yes | 1–5 versions; 3 is the norm. Each student gets one at random. |
| `variants[].q` | yes | The question, plain text (Unicode maths, no LaTeX). |
| `variants[].options` | yes | 2–4 options, **right one first**; 4 is the norm. All distinct. |
| `variants[].why` | yes | Same length as `options`; `why[0] = ""`, the others name the error. |
| `variants[].explain` | no (but always fill it) | One line: the correct path, shown after the deadline. |

The phones never receive which option is right: the teacher's browser grades every answer.
