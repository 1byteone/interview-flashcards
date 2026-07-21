#!/usr/bin/env python3
"""
Build script: transform questions/*.json into app.js-compatible BANK array.
Outputs: dist/bank.generated.js
"""
import json, os, re
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
QUESTIONS_DIR = BASE / "questions" / "modules"
OUT_DIR = BASE / "dist"
OUT_DIR.mkdir(exist_ok=True)

MODULE_TOPIC_MAP = {
    "core": "Java 基础",
    "collection": "集合框架",
    "concurrency": "并发编程",
    "jvm": "JVM",
    "spring": "Spring",
    "mysql": "MySQL",
    "redis": "Redis",
    "mq": "消息队列",
    "design": "设计模式",
    "algorithm": "算法",
}

DIFFICULTY_MAP = {"easy": "简单", "medium": "中等", "hard": "困难"}

def esc(s):
    return json.dumps(s, ensure_ascii=False)

def transform(q):
    module = q.get("module", "core")
    topic = MODULE_TOPIC_MAP.get(module, module)
    difficulty = DIFFICULTY_MAP.get(q.get("difficulty", "medium"), "中等")
    qtype = q.get("type", "choice")
    options = q.get("options", [])
    choices = json.dumps(options, ensure_ascii=False)
    answer = q.get("answer", "")
    if qtype == "choice":
        if isinstance(answer, str):
            try:
                answer = int(answer)
            except ValueError:
                answer = 0
    else:
        answer = esc(str(answer))
    tags = json.dumps(q.get("tags", []), ensure_ascii=False)
    explanation = esc(q.get("explanation", ""))
    estimated = q.get("estimatedMinutes", 3)
    ref_links = json.dumps(q.get("referenceLinks", []), ensure_ascii=False)
    test_cases = json.dumps(q.get("testCases", []), ensure_ascii=False)
    code_hint = esc(q.get("codeHint", ""))
    ref_solution = esc(q.get("referenceSolution", ""))
    prereqs = json.dumps(q.get("prerequisites", []), ensure_ascii=False)
    qid = esc(q.get("id", ""))
    question = esc(q.get("question", ""))
    type_field = f',\n    type: "{qtype}"' if qtype != "choice" else ""
    code_hint_field = f',\n    codeHint: {code_hint},\n    referenceSolution: {ref_solution},\n    testCases: {test_cases}' if qtype == "code" else ""
    short_answer_field = f',\n    shortAnswer: {answer}' if qtype == "short" else ""
    return (
        f"  {{\n"
        f"    id: {qid},\n"
        f"    topic: {esc(topic)},\n"
        f"    difficulty: {esc(difficulty)},\n"
        f"    question: {question},\n"
        f"    choices: {choices},\n"
        f"    correct: {answer}{type_field}{code_hint_field}{short_answer_field},\n"
        f"    explanation: {explanation},\n"
        f"    tags: {tags},\n"
        f"    prerequisites: {prereqs},\n"
        f"    estimatedMinutes: {estimated},\n"
        f"    referenceLinks: {ref_links}\n"
        f"  }}"
    )

# Load all module questions
all_questions = []
for path in sorted(QUESTIONS_DIR.glob("*.json")):
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        if isinstance(data, list):
            all_questions.extend(data)
        elif isinstance(data, dict) and "questions" in data:
            all_questions.extend(data["questions"])
    except Exception as e:
        print(f"WARN: failed to load {path}: {e}")

# Deduplicate by id
seen = set()
unique = []
for q in all_questions:
    qid = q.get("id")
    if qid and qid not in seen:
        seen.add(qid)
        unique.append(q)

bank_items = [transform(q) for q in unique]
bank_js = "const BANK = [\n" + ",\n".join(bank_items) + "\n];\n"

out_path = OUT_DIR / "bank.generated.js"
out_path.write_text(bank_js, encoding="utf-8")
print(f"Generated {len(unique)} questions -> {out_path}")
print("Modules:", sorted(set(q.get("module","") for q in unique)))
print("Types:", {t: sum(1 for q in unique if q.get("type")==t) for t in set(q.get("type","choice") for q in unique)})
