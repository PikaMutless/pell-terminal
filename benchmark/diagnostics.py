"""Üretim kodunun yalnız yerel, ayrı bir kopyasını sayaçlarla çalıştır."""

import ast
import inspect
import math
import sys
import types
from collections import Counter
from time import perf_counter_ns as clock

import core
from core import pell, run, verify

COUNTS = (
    "indis",
    "baslangic",
    "aile",
    "kesir",
    "pell",
    "moduler",
    "atlanan",
    "pqa",
    "cheb",
    "kok",
    "carpma",
    "buyuk_carpma",
    "bolme",
    "kalan",
    "dogrulama",
    "en_cok_bit",
    "H",
    "kok_sinifi",
    "aday",
)
count = Counter()
seeds = []


def op(k, a, b):
    bits = max(a.bit_length(), b.bit_length())
    if k == "mul":
        count["carpma"] += 1
        count["buyuk_carpma"] += bits > 64
        result = a * b
        bits = max(bits, result.bit_length())
    elif k == "mod":
        count["kalan"] += 1
        result = a % b
    elif k == "div":
        count["bolme"] += 1
        result = a // b
    else:
        count["bolme"] += 1
        count["kalan"] += 1
        result = divmod(a, b)
    count["en_cok_bit"] = max(count["en_cok_bit"], bits)
    return result


class Instrument(ast.NodeTransformer):
    def visit_BinOp(self, node):
        self.generic_visit(node)
        k = {ast.Mult: "mul", ast.Mod: "mod", ast.FloorDiv: "div"}.get(type(node.op))
        if k:
            return ast.Call(
                ast.Name("_op", ast.Load()),
                [ast.Constant(k), node.left, node.right],
                [],
            )
        return node

    def visit_Call(self, node):
        self.generic_visit(node)
        if isinstance(node.func, ast.Name) and node.func.id == "divmod":
            return ast.Call(
                ast.Name("_op", ast.Load()), [ast.Constant("both"), *node.args], []
            )
        return node

    def visit_FunctionDef(self, node):
        self.generic_visit(node)

        def hit(name):
            return ast.parse(f'_count["{name}"] += 1').body[0]

        if node.name in ("ilerle", "uygun_mu"):
            node.body.append(hit("pell" if node.name == "ilerle" else "moduler"))
            node.body[-1], node.body[-2] = node.body[-2], node.body[-1]
        if node.name in ("temel_cozum", "cheb"):
            for loop in node.body:
                if isinstance(loop, ast.While):
                    loop.body.insert(
                        0, hit("kesir" if node.name == "temel_cozum" else "cheb")
                    )
        if node.name == "baslangiclar":
            node.body[-1].body[-1].body.insert(
                0, ast.parse("_seeds.append((x,y))").body[0]
            )
        return node


class CheckTime(ast.NodeTransformer):
    """Aday kabul koşulunu ayrı tanı koşusunda zamanla."""

    def visit_If(self, node):
        self.generic_visit(node)
        text = ast.unparse(node.test)
        if "kismi_toplam(" in text or text == "m * m == S":
            node.test = ast.Call(
                ast.Name("_check", ast.Load()),
                [
                    ast.Lambda(
                        ast.arguments(
                            posonlyargs=[],
                            args=[],
                            kwonlyargs=[],
                            kw_defaults=[],
                            defaults=[],
                        ),
                        node.test,
                    )
                ],
                [],
            )
        return node


def clone(module, instrument):
    # Bençmark dışından kod veya deney dosyasındaki metin yürütülmez.
    name = "_experiment_" + module.__name__ + str(instrument)
    target = types.ModuleType(name)
    sys.modules[name] = target
    tree = ast.parse(inspect.getsource(module))
    if instrument:
        tree = ast.fix_missing_locations(Instrument().visit(tree))
    elif module is pell:
        tree = ast.fix_missing_locations(CheckTime().visit(tree))
    exec(compile(tree, module.__file__, "exec"), target.__dict__)
    target._op, target._count, target._seeds = op, count, seeds
    return target


def engine(instrument):
    e = clone(pell, instrument)
    e.hybrid = clone(pell.hybrid, instrument)
    e.selection = clone(pell.selection, instrument)
    return e


def sqrt(n):
    count["kok"] += 1
    return math.isqrt(n)


counted = engine(True)
counted.isqrt = counted.hybrid.isqrt = counted.selection.isqrt = sqrt
timed = engine(False)
stages = Counter()


def measured(fn, stage):
    # Sadece next() çalışırken süre topla. Tüketicinin bekleme süresi hariç.
    def call(*args, **kwargs):
        before = sum(stages.values())
        start = clock()
        try:
            return fn(*args, **kwargs)
        finally:
            elapsed = clock() - start
            stages[stage] += max(0, elapsed - (sum(stages.values()) - before))

    if not inspect.isgeneratorfunction(fn):
        return call

    def stream(*args, **kwargs):
        it = fn(*args, **kwargs)
        step = measured(it.__next__, stage)
        while True:
            try:
                yield step()
            except StopIteration:
                return

    return stream


timed._check = measured(lambda check: check(), "dogrulama")


for module, fn, stage in [
    (timed, "temel_cozum", "temel"),
    (timed, "baslangiclar", "arama"),
    (timed.hybrid, "starts", "arama"),
    (timed.selection, "choose", "secim"),
    (timed, "uygun_mu", "moduler"),
    (timed, "aileyi_tara", "uretim"),
    (timed.hybrid, "cheb", "uretim"),
    (timed, "carpan_ciftleri", "uretim"),
    (timed, "sabit_veya_kare", "uretim"),
    (timed, "karesiz_tara", "uretim"),
    (timed, "kokler", "uretim"),
]:
    setattr(module, fn, measured(getattr(module, fn), stage))


def diagnostics(c, m, rules, f, ref):
    count.clear()
    seeds.clear()
    stats = {}
    label, rows = run(c, m, rules, stats, counted)
    verify(c, rows, ref)
    route = core.NAMES.get(label, label.replace(" ", ""))
    if m in ("standard+cheb", "wide+cheb"):
        route = m
    a, d, n = c
    reason = stats.get("reason", f["kosul"]) if m in rules else "sabit deney"
    families = stats.get("families", seeds)
    count.update(
        aile=len(families),
        H=stats.get("H", 0),
        kok_sinifi=stats.get("roots", 0),
        pqa=stats.get("steps", 0),
        baslangic=stats.get("scanned", 0) + stats.get("H", 0),
    )
    if route in ("filter", "jump"):
        count["baslangic"] = f["B"]
    if route=="descendingFree":
        t=min(n,1+2*a//(-d))
        count["indis"]=sum(math.isqrt(t//s) for s in pell.karesiz_bolenler(abs(2*f["q"])))
        count["dogrulama"]=count["indis"]
    elif route in ("brute", "decreasing", "squarefree"):
        count["indis"] = (
            n
            if route == "brute"
            else f["K"]
            if route == "squarefree"
            else max(0, min(n, 1 + 2 * a // (-d)))
        )
        count["dogrulama"] = count["indis"]
    elif route != "closed":
        count["dogrulama"] = len(rows)
    if families and route != "filter":
        end = f["D"] * n + f["q"]
        for x, y in families:
            while x <= end:
                count["atlanan"] += not pell.uygun_mu(x, y, f["q"], f["D"])
                x, y = pell.ilerle((x, y), (f["u"], f["v"]), f["D"])
    if route == "factor":
        count["aday"] = abs(f["q"])
    elif route in ("jump", "filter"):
        count["aday"] = (
            sum(
                1
                for seed in families
                for _ in pell.aileyi_tara(
                    seed,
                    (f["u"], f["v"]),
                    f["D"],
                    f["q"],
                    f["D"] * n + f["q"],
                    route == "jump",
                )
            )
            if route == "jump"
            else count["pell"]
        )
    else:
        count["aday"] = stats.get("candidates", count["indis"])
    stages.clear()
    run(c, m, rules, engine=timed)
    return dict(
        gercek=route,
        gerekce=reason,
        cozum=len(rows),
        yogunluk=len(rows) / n,
        **{k: count[k] for k in COUNTS},
        **{k + "_ms": v / 1e6 for k, v in stages.items()},
    )
