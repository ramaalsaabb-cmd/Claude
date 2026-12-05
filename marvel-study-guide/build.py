#!/usr/bin/env python3
"""Bundle the study guide into one self-contained dist/index.html.

Content files (src/content/*.txt) start with `key: value` metadata lines,
then a line `---`, then the body written in the guide's block syntax.
Quiz files (src/quiz/*.txt) are plain quiz-DSL text.
"""
import json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / "src"


def js_str(obj):
    # JSON is valid JS; neutralise "</" so no </script> can close the tag early.
    return json.dumps(obj, ensure_ascii=False).replace("</", "<\\/")


def load_chapter(path):
    text = path.read_text(encoding="utf-8")
    head, body = text.split("\n---\n", 1)
    meta = {}
    for line in head.splitlines():
        if ":" in line:
            k, v = line.split(":", 1)
            meta[k.strip()] = v.strip()
    meta["body"] = body
    return meta


def main():
    chapters = [load_chapter(p) for p in sorted((SRC / "content").glob("*.txt"))]
    quizzes = [p.read_text(encoding="utf-8") for p in sorted((SRC / "quiz").glob("*.txt"))]
    css = (SRC / "style.css").read_text(encoding="utf-8")
    heroes = "\n".join((SRC / f).read_text(encoding="utf-8") for f in ("heroes.js", "heroes2.js", "story.js"))
    engine = (SRC / "engine.js").read_text(encoding="utf-8")
    shell = (SRC / "shell.html").read_text(encoding="utf-8")
    data = "window.CH=" + js_str(chapters) + ";\nwindow.QUIZ_SRC=" + js_str(quizzes) + ";"
    html = (shell.replace("/*CSS*/", css)
                 .replace("/*DATA*/", data)
                 .replace("/*HEROES*/", heroes)
                 .replace("/*ENGINE*/", engine))
    out = ROOT / "dist" / "index.html"
    out.parent.mkdir(exist_ok=True)
    out.write_text(html, encoding="utf-8")
    units = sum(len(re.findall(r"^@[SQ] ", c["body"], re.M)) for c in chapters)
    print(f"wrote {out} ({len(html)//1024} KB, {len(chapters)} chapters, {units} units)")


if __name__ == "__main__":
    main()
