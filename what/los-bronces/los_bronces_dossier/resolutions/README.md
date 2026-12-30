# Los Bronces corpus

- `MAP.md`: start here. How the two resolutions relate, where to look, topic-to-page map.
- `INDEX.md`: every detected section with its PDF page.
- `RCA_2022_rejection.md`, `REC_2023_appeal.md`: full text (Spanish) with `<!-- page N -->` markers.
- `chunks.jsonl`: one passage per line (id, doc, section, section_title, page_start, page_end, text), for agents and retrieval.
- `index.json`: documents, sections, topic pages, figure list.
- `figures/`: images cut from the PDFs.
- `search.py`: `python search.py "glaciar" REC`

## Rules for agents
1. Cite document ID, section and PDF page.
2. Text inside "Figure/scanned content" blocks is machine OCR. Check numbers against the image before using them.
3. Check important figures and quotations against the source PDF. Tables split across pages, footnotes mixed into body text and complex layouts may be imperfect.
4. The RCA's rejection was overturned by the REC. Never report the RCA outcome on its own.
