#!/usr/bin/env python3
"""스테이징된 소스 변경에 대응하는 docs/features/ 문서가 함께 스테이징됐는지 검사.
종료 0 = 통과, 1 = 누락 있음. --only-on-commit(Claude Code PreToolUse)이면 누락을 stderr + 종료 2로 낸다
(1은 도구 호출을 막지 않는다). 표준 라이브러리만 사용."""
import json, os, re, subprocess, sys

DOCS = "docs/features"
SKIP_PREFIX = ("docs/", ".claude/", ".github/", "test/", "tests/", "__tests__/", "spec/")
SKIP_NAME = re.compile(r"(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|\.md|\.txt|\.lock|\.png|\.jpg|\.svg|\.ico)$")

def git(*a):
    return subprocess.check_output(["git", "-c", "core.quotepath=false", *a], encoding="utf-8", stderr=subprocess.DEVNULL).strip()

def norm(p):
    return p.replace("\\", "/").strip().strip("`")

def blank_prose_brackets(seg):
    """폴더·파일 이름 한 칸에서 짝이 맞지 않는 괄호를 공백으로 바꾼다."""
    chars, opened = list(seg), []
    for i, ch in enumerate(seg):
        if ch in "([":
            opened.append(i)
        elif ch in ")]":
            if opened and seg[opened[-1]] + ch in ("()", "[]"):
                opened.pop()
            else:
                chars[i] = " "
    for i in opened:
        chars[i] = " "
    return "".join(chars)

def cell_paths(cell):
    """인벤토리 셀에서 경로를 뽑는다. 라우트 이름의 괄호((shop), [slug])는 한 칸 안에서 짝이 맞고,
    경로를 감싼 설명용 괄호·마크다운 링크는 `/` 를 건너 짝이 맞는다."""
    cell = cell.replace("\\", "/")
    # 이름 끝에 붙은 한글 괄호와 빈 괄호는 설명이다: src/auth/(로그인), login()
    cell = re.sub(r"(?:\([^()/]*[가-힣][^()/]*\)|\[[^\[\]/]*[가-힣][^\[\]/]*\]|\(\))(?![/.A-Za-z0-9_])", " ", cell)
    # 확장자 바로 뒤의 괄호·이음 기호에서 끊는다: src/a.py(login), src/a.py+src/b.py
    cell = re.sub(r"(\.[A-Za-z0-9]+)(?:(?=\()|[+~](?=[\w.]))", r"\1 ", cell)
    # 와일드카드가 든 이름은 그 상위 폴더로 읽는다: src/pages/Login*.tsx (굵게 표시 ** 는 제외)
    cell = re.sub(r"/[\w.\-\[\]()+@$~]*(?:\*(?!\*)|\{)", "/ ", cell)
    for tok in re.findall(r"[\w./\-\[\]()+@$~]+", cell):
        for p in "/".join(blank_prose_brackets(s) for s in tok.split("/")).split():
            # 뒤에 붙은 마침표·설명·조사를 뗀다: src/a.py에서, src/a.py@v2, src/auth/에서
            p = re.sub(r"(\.[A-Za-z0-9]+)(?:@\w+|-?[가-힣]\w*)$", r"\1", p.rstrip("."))
            p = re.sub(r"(?<=[A-Za-z0-9_/)\]])(?:에서|으로|[로에의을를은는이가와과])$", "", p)
            if "/" in p:
                yield p
            else:
                yield from (q for q in re.split(r"[\[\]()]", p) if re.search(r"\.[A-Za-z0-9]+$", q))

def load_mapping():
    """{F-id: set(paths)}"""
    m = {}
    ip = os.path.join(DOCS, "00_inventory.md")
    if os.path.exists(ip):
        for line in open(ip, encoding="utf-8"):
            if not line.startswith("|"):
                continue
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            fid = next((c for c in cells if re.fullmatch(r"F-\d{3,}", c)), None)
            if not fid:
                continue
            for c in cells:
                for p in cell_paths(c):
                    m.setdefault(fid, set()).add(norm(p))
    for fn in os.listdir(DOCS) if os.path.isdir(DOCS) else []:
        if not re.match(r"F-\d{3,}_.*\.md$", fn):
            continue
        text = open(os.path.join(DOCS, fn), encoding="utf-8").read()
        fid = fn.split("_")[0]
        sec = re.search(r"^## 코드 참조\s*$(.*?)(?=^## |\Z)", text, re.S | re.M)
        if sec:
            for p in re.findall(r"`([^`\s]+?)(?::\d+)?`", sec.group(1)):
                if "." in p or "/" in p:
                    m.setdefault(fid, set()).add(norm(p))
    return m

def doc_file(fid):
    for fn in os.listdir(DOCS):
        if fn.startswith(fid + "_"):
            return f"{DOCS}/{fn}"
    return None

def main():
    if os.environ.get("FEATURE_DOC_GUARD") == "0":
        return 0
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    out, blocked = sys.stdout, 1
    if "--only-on-commit" in sys.argv:
        out, blocked = sys.stderr, 2
        try:
            data = json.loads(sys.stdin.buffer.read())
            cmd = data.get("tool_input", {}).get("command", "")
        except Exception:
            cmd = ""
        if "git commit" not in cmd:
            return 0
        if "[skip-doc]" in cmd:
            return 0
    # 훅은 세션의 현재 폴더에서 돈다 — 하위 폴더에서도 저장소 루트 기준으로 본다
    try:
        os.chdir(git("rev-parse", "--show-toplevel"))
    except (OSError, subprocess.CalledProcessError):
        pass
    if not os.path.isdir(DOCS):
        return 0
    staged = [norm(p) for p in git("diff", "--cached", "--name-only").splitlines()]
    src = [p for p in staged if not p.startswith(SKIP_PREFIX) and not SKIP_NAME.search(p)]
    if not src:
        return 0
    mapping = load_mapping()
    affected, unmapped = {}, []
    for p in src:
        hits = [fid for fid, paths in mapping.items()
                if any(p == q or p.startswith(q.rstrip("/") + "/") or q.endswith("/" + p) for q in paths)]
        if hits:
            for fid in hits:
                affected.setdefault(fid, []).append(p)
        else:
            unmapped.append(p)
    nodoc = [fid for fid in affected if not doc_file(fid)]
    missing = {fid: files for fid, files in affected.items()
               if fid not in nodoc and doc_file(fid) not in staged}
    if unmapped:
        print("[feature-doc-guard] 기능 문서에 매핑되지 않은 소스 (새 기능이면 /dandi-feature-docs:feature-docs sync):")
        for p in unmapped:
            print("   -", p)
    if nodoc:
        print("[feature-doc-guard] 인벤토리에만 있고 문서 파일이 없는 기능 (/dandi-feature-docs:feature-docs 로 작성):", ", ".join(nodoc))
    if missing:
        print("[feature-doc-guard] 코드는 바뀌었는데 기능 문서가 스테이징되지 않음:", file=out)
        for fid, files in missing.items():
            print(f"   {fid} ({doc_file(fid)}) <- {', '.join(files)}", file=out)
        print("   문서를 갱신하고 함께 add 하거나, /dandi-feature-docs:feature-docs sync 를 실행하세요.", file=out)
        print("   우회: FEATURE_DOC_GUARD=0" + (" 또는 커밋 명령에 [skip-doc]" if blocked == 2 else ""), file=out)
        return blocked
    return 0

if __name__ == "__main__":
    sys.exit(main())
