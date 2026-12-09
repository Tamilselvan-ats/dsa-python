# Curriculum Audit & Source Fidelity Notes

## Honest Gaps & Observations

1. **Printed Page Numbers Unavailable in Plain-Text Extract**:
   - The workspace contained no binary `.docx` file on disk; the authoritative plain-text export of `Python_Foundations_for_DSA.docx` was supplied directly without page-break markers.
   - Per Rule 7 (*"Do not invent source quotations or page references"*) and Rule 10 (*"If a source extraction is incomplete, flag it instead of pretending that the curriculum is complete"*), every `sourceRef` records exact chapter number, section number, and section title, while `pageNumber` is set to `null` with `pageNote: "Page numbers unavailable in plain-text extract of Python_Foundations_for_DSA.docx"`.

2. **Chapter 11 Quiz Count Discrepancy (22 vs 23)**:
   - The Table of Contents and Chapter 11 title mention a *"22-question quiz"*, whereas Section `11.2 Quick-fire quiz` in the source text actually contains **23** Q&A rows (from *"Why is `[[0]*3]*3` wrong?"* through *"Why mark visited when pushing in BFS?"*).
   - All 23 original source Q&A entries were extracted and labeled `isOriginalSource: true`.

3. **Distinction Between Original Source Content and Supplementary Platform Content**:
   - **Original Source**: All 11 chapters, 71 subsections, original prose excerpts, tables, callout boxes (`KEY IDEA`, `INTERVIEW ANGLE`, `WATCH OUT`, `TIP`, `PRACTICE`, `OUTPUT`), verbatim code examples & real outputs, 26 pitfalls, 21 checklist items, 23 quiz questions, and 15 foundation-to-problem map rows.
   - **Supplementary Platform Content (Explicitly Labeled)**:
     - 14 supplementary prediction/error/complexity questions in `quizzes.json` (`isOriginalSource: false`) to broaden practice coverage.
     - Full LeetCode-style problem statements, visible/hidden test cases, and 4-tier progressive hints in `exercises.json` (`statementSourceNote` explicitly notes which problem names came from Chapter 11.3 vs authored problem statements).
     - Interactive visualizers and per-lesson Check-Your-Understanding questions (`checkQuestions`) authored to reinforce the original explanations.

4. **Remaining Unverified Items**:
   - In `exercises.json`, all Beginner, Intermediate, and Advanced challenges listed in the specification are implemented with visible and hidden assertions; full end-to-end browser execution of every Pyodide test depends on downloading Pyodide WASM in a live browser session (not mocked in jsdom unit tests).
