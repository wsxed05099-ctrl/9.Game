"""Claude로 새 퀴즈 문제를 생성해 questions.js와 동일한 스키마로 출력한다.

pros/4.pro.md의 교차 검증 가이드라인을 시스템 프롬프트에 그대로 포함시키고,
기존 문제 목록을 함께 전달해 주제가 겹치지 않도록 한다.

사용법:
    pip install anthropic pydantic
    python tools/generate_questions.py --category 과학 --count 5
    python tools/generate_questions.py --category all --count 8   # 4개 카테고리에 고르게 분배
    python tools/generate_questions.py --category 과학 --count 5 --write   # questions.js에 바로 추가
"""

import argparse
import re
import sys
from pathlib import Path
from typing import List, Literal

import anthropic
from pydantic import BaseModel, Field

ROOT = Path(__file__).resolve().parent.parent
QUESTIONS_JS = ROOT / "questions.js"
GUIDELINES_MD = ROOT / "pros" / "4.pro.md"

CATEGORIES = ["한국사", "과학", "세계사", "상식"]
MODEL = "claude-opus-5"


class GeneratedQuestion(BaseModel):
    category: Literal["한국사", "과학", "세계사", "상식"]
    difficulty: Literal["easy", "medium", "hard"]
    question: str
    options: List[str] = Field(min_length=4, max_length=4)
    correctAnswer: int = Field(ge=0, le=3)
    explanation: str


class GeneratedQuestionSet(BaseModel):
    questions: List[GeneratedQuestion]


def load_existing_questions():
    """questions.js에서 id/category/question만 정규식으로 뽑아온다 (한 문제 = 한 줄 형식 가정)."""
    text = QUESTIONS_JS.read_text(encoding="utf-8")
    rows = []
    for line in text.splitlines():
        m = re.search(
            r'id:\s*(\d+).*?category:\s*"([^"]+)".*?question:\s*"([^"]+)"', line
        )
        if m:
            rows.append(
                {"id": int(m.group(1)), "category": m.group(2), "question": m.group(3)}
            )
    return rows


def build_system_prompt(existing_for_category):
    guidelines = GUIDELINES_MD.read_text(encoding="utf-8")
    existing_list = "\n".join(f"- {q['question']}" for q in existing_for_category) or "(없음)"
    return f"""당신은 한국어 퀴즈 게임의 출제자입니다. 아래 검증 가이드라인을 반드시 지켜서 새 문제를 만드세요.

## 검증 가이드라인 (pros/4.pro.md)
{guidelines}

## 추가 규칙
- 이미 존재하는 아래 문제들과 주제/정답이 겹치지 않게 하세요:
{existing_list}
- options는 정확히 4개, correctAnswer는 그 중 정답의 인덱스(0~3)입니다.
- explanation은 한두 문장으로 정답의 근거(연도, 기준 등)를 포함해 작성하세요.
- difficulty는 easy/medium/hard 중 하나로, 실제 난이도에 맞게 다양하게 배분하세요."""


def generate_for_category(client: anthropic.Anthropic, category: str, count: int, existing_rows):
    existing_for_category = [q for q in existing_rows if q["category"] == category]
    system = build_system_prompt(existing_for_category)

    response = client.messages.parse(
        model=MODEL,
        max_tokens=16000,
        output_config={"effort": "high"},
        system=system,
        messages=[
            {
                "role": "user",
                "content": f"'{category}' 카테고리 문제를 {count}개 새로 만들어 주세요.",
            }
        ],
        output_format=GeneratedQuestionSet,
    )
    return response.parsed_output.questions


def to_js_literal(q: GeneratedQuestion, qid: int) -> str:
    options_js = ", ".join(f'"{o}"' for o in q.options)
    return (
        f'  {{ id: {qid}, category: "{q.category}", difficulty: "{q.difficulty}", '
        f'question: "{q.question}", options: [{options_js}], '
        f'correctAnswer: {q.correctAnswer}, explanation: "{q.explanation}" }},'
    )


def append_to_file(js_lines: List[str]):
    text = QUESTIONS_JS.read_text(encoding="utf-8")
    marker = "];"
    idx = text.rfind(marker)
    if idx == -1:
        raise RuntimeError("questions.js에서 'QUESTIONS' 배열의 닫는 '];'를 찾지 못했습니다.")
    insertion = "\n  // ===== Claude API로 자동 생성 =====\n" + "\n".join(js_lines) + "\n"
    new_text = text[:idx] + insertion + text[idx:]
    QUESTIONS_JS.write_text(new_text, encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description="Claude로 퀴즈 문제 자동 생성")
    parser.add_argument("--category", required=True, choices=CATEGORIES + ["all"])
    parser.add_argument("--count", type=int, default=5)
    parser.add_argument("--write", action="store_true", help="questions.js에 바로 추가 (기본은 미리보기만 출력)")
    args = parser.parse_args()

    existing_rows = load_existing_questions()
    next_id = (max((q["id"] for q in existing_rows), default=0)) + 1

    if args.category == "all":
        per = args.count // 4
        remainder = args.count % 4
        plan = [(cat, per + (1 if i < remainder else 0)) for i, cat in enumerate(CATEGORIES)]
    else:
        plan = [(args.category, args.count)]

    client = anthropic.Anthropic()
    all_generated: List[GeneratedQuestion] = []

    for category, count in plan:
        if count <= 0:
            continue
        try:
            questions = generate_for_category(client, category, count, existing_rows)
        except anthropic.APIStatusError as e:
            print(f"[{category}] API 오류: {e.status_code} {e.message}", file=sys.stderr)
            continue
        except anthropic.APIConnectionError:
            print(f"[{category}] 네트워크 오류로 생성에 실패했습니다.", file=sys.stderr)
            continue
        all_generated.extend(questions)

    if not all_generated:
        print("생성된 문제가 없습니다.", file=sys.stderr)
        sys.exit(1)

    js_lines = []
    for i, q in enumerate(all_generated):
        js_lines.append(to_js_literal(q, next_id + i))

    print(f"// {len(js_lines)}개 문제 생성됨 (id {next_id}부터)")
    print("\n".join(js_lines))

    if args.write:
        append_to_file(js_lines)
        print(f"\n-> questions.js에 {len(js_lines)}개 문제를 추가했습니다.", file=sys.stderr)
    else:
        print("\n(미리보기만 출력했습니다. 파일에 반영하려면 --write 옵션을 추가하세요.)", file=sys.stderr)


if __name__ == "__main__":
    main()
