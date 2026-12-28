"""python3 tests/judge.py --full"""
import json
import signal
import subprocess
import sys
from collections import Counter
from pathlib import Path
from statistics import median
from time import monotonic

from generators.cases import cases, SEED
from oracle.reference import expected

ROOT = Path(__file__).resolve().parent
FULL = "--full" in sys.argv


def timeout(*_):
    raise TimeoutError("Tek vaka 15 saniyeyi geçti")


def query(process, args):
    signal.alarm(15)
    try:
        process.stdin.write(json.dumps(args) + "\n")
        process.stdin.flush()
        line = process.stdout.readline()
        if not line:
            return {"error": process.stderr.read()[-2000:]}
        return json.loads(line)
    finally:
        signal.alarm(0)


def shrink(process, args):
    # Küçük karşı örneklerde ilk hatalı üst sınırı bul.
    a, d, limit = args
    for n in range(1, min(1000, limit) + 1):
        if query(process, (a, d, n)).get("pairs") != expected(a, d, n):
            return a, d, n
    return args


def samples():
    yield from cases(FULL)
    if FULL:
        for a, d in [(2, 3), (4, 1), (4, 3), (1, 47), (10000, -1)]:
            yield "100 milyar", (a, d, 100000000000)
        for n in [73774087199, 73774087200, 73774087201]:
            yield "büyük eşik", (2, 3, n)


def judge(process):
    groups = Counter()
    methods = Counter()
    timings = []
    start = monotonic()
    for group, args in samples():
        correct = expected(*args)
        try:
            result = query(process, args)
        except TimeoutError:
            process.kill()
            print("TLE", args)
            return 1
        if "error" in result:
            code = "MLE" if "heap" in result["error"] else "RE"
            print(code, args, result["error"])
            return 1
        if result["pairs"] != correct:
            small = shrink(process, args)
            print("WA", args, "Tekrar:", small, "Tohum:", SEED)
            print("Beklenen", expected(*small)[:30])
            print("Gerçek", query(process, small)["pairs"][:30])
            return 1
        groups[group] += 1
        methods[result["method"]] += 1
        timings.append(result["elapsed"])
    print("AC", len(timings), "Tohum", SEED, dict(groups), dict(methods))
    print(f"Toplam {monotonic()-start:.2f} sn, JS medyan {median(timings):.5f} ms, en uzun {max(timings):.2f} ms")
    return 0


if __name__ == "__main__":
    signal.signal(signal.SIGALRM, timeout)
    with subprocess.Popen(["node", "--max-old-space-size=256", ROOT / "solve.cjs"],
                          stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                          stderr=subprocess.PIPE, text=True) as child:
        try:
            sys.exit(judge(child))
        finally:
            child.terminate()
