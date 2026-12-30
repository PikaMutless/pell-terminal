"""Bir hesap işçisi, dönüşümlü gruplar ve işlem dışı gözetim."""

import math
import multiprocessing as mp
import os
import signal
import statistics as st
import sys
import time
import tracemalloc
from random import Random

from core import CONFIG, SEED, blocked, methods, oracle, pell, run, verify
from diagnostics import diagnostics

MS = 1e6
clock = time.perf_counter_ns
RES = time.get_clock_info("perf_counter").resolution * 1000
LIMIT = CONFIG["max_method_seconds"]


def statistics(values):
    mid = st.median(values)
    return dict(
        ortalama_ms=st.mean(values),
        medyan_ms=mid,
        min_ms=min(values),
        max_ms=max(values),
        sapma_ms=st.stdev(values),
        p95_ms=st.quantiles(values, n=100, method="inclusive")[94],
        belirsizlik_ms=max(RES, 2 * st.median(abs(x - mid) for x in values)),
    )


def budget():
    if sys.platform.startswith("linux"):
        import resource

        cap = CONFIG["max_memory_mib"] * 1024**2
        hard = resource.getrlimit(resource.RLIMIT_AS)[1]
        resource.setrlimit(
            resource.RLIMIT_AS, (min(cap, hard) if hard > 0 else cap, hard)
        )


def rss(pid):
    try:
        if sys.platform == "win32":
            import ctypes as ct

            api = ct.windll.kernel32
            api.OpenProcess.restype = ct.c_void_p
            h = ct.c_void_p(api.OpenProcess(0x410, 0, pid))
            vals = (ct.c_size_t * 12)()
            try:
                if ct.windll.psapi.GetProcessMemoryInfo(
                    h, ct.byref(vals), ct.sizeof(vals)
                ):
                    return vals[3] if ct.sizeof(ct.c_size_t) == 8 else vals[4]
            finally:
                api.CloseHandle(h)
        elif sys.platform == "darwin":
            import subprocess

            return (
                int(subprocess.check_output(["ps", "-o", "rss=", "-p", str(pid)]))
                * 1024
            )
        else:
            with open(f"/proc/{pid}/statm") as file:
                return int(file.read().split()[1]) * os.sysconf("SC_PAGE_SIZE")
    except (ValueError, OSError, IndexError):
        return None


def try_method(fn):
    try:
        return fn()
    except MemoryError:
        return {"durum": "MEMORY"}
    except pell.hybrid.BudgetExceeded:
        return {"durum": "BUDGET"}
    except (ValueError, ArithmeticError, AssertionError) as e:
        return {"durum": "FAIL", "hata": str(e)[:180]}
    except Exception as e:
        return {"durum": "ERROR", "hata": type(e).__name__}


def one(pipe, job):
    c, f, labels, rules, hardware = job
    pipe.send(("start", "oracle"))
    ref = oracle(c)
    groups = CONFIG["groups"]
    counts, values = {}, {}
    order = list(labels)
    Random(SEED + sum(c)).shuffle(order)
    for i in range(-1, groups + 1):
        for m in order:
            if i >= 0 and m not in values:
                continue
            pipe.send(("start", m))

            def step():
                if i < 0:
                    t = clock()
                    _, rows = run(c, m, rules)
                    elapsed = max(clock() - t, 1)
                    verify(c, rows, ref)
                    counts[m] = (
                        CONFIG["hardware_calls"]
                        if hardware
                        else min(512, math.ceil(300000 / elapsed))
                    )
                    values[m] = []
                elif i < groups:
                    loops = counts[m]
                    t = clock()
                    for _ in range(loops):
                        _, rows = run(c, m, rules)
                    dt = clock() - t
                    verify(c, rows, ref)
                    values[m].append(dt / loops / MS)
                else:
                    info = diagnostics(c, m, rules, f, ref)
                    tracemalloc.start()
                    try:
                        run(c, m, rules)
                        peak = tracemalloc.get_traced_memory()[1]
                    finally:
                        tracemalloc.stop()
                    return dict(
                        info,
                        **statistics(values[m]),
                        bellek_bayt=peak,
                        grup=groups,
                        tekrar=counts[m],
                        durum="PARTIAL" if ref[0] == "kısmi" else "OK",
                        **{f"tur{j + 1}_ms": x for j, x in enumerate(values[m])},
                    )

            result = try_method(step)
            if result:
                values.pop(m, None)
                result["denetim"] = ref[0]
            pipe.send(("stop", m, result))
        order = order[1:] + order[:1]
    pipe.send(("done",))


def worker(pipe):
    signal.signal(signal.SIGINT, signal.SIG_IGN)
    budget()
    pipe.send("ready")
    while True:
        job = pipe.recv()
        if not job:
            return
        try:
            one(pipe, job)
        except Exception as e:
            pipe.send(("abort", type(e).__name__))


class Guard:
    def __init__(self):
        self.proc = None

    def close(self):
        if self.proc:
            self.proc.terminate()
            self.proc.join(2)
            if self.proc.is_alive():
                self.proc.kill()
                self.proc.join()
            self.proc.close()
            self.pipe.close()
            self.proc = None

    def evaluate(self, c, f, rules, opt, hardware, emit, progress):
        pending = methods(f, rules, opt)

        def record(m, data):
            emit(dict(f, istenen=m, **data))
            pending.remove(m)

        for m in pending[:]:
            reason = blocked(f, m)
            if reason:
                record(m, dict(durum="LIMIT", hata=reason))
        while pending:
            if self.proc is None:
                ctx = mp.get_context("spawn")
                self.pipe, child = ctx.Pipe()
                self.proc = ctx.Process(target=worker, args=(child,), daemon=True)
                self.proc.start()
                child.close()
                if not self.pipe.poll(30) or self.pipe.recv() != "ready":
                    raise RuntimeError("İşçi açılamadı")
            self.pipe.send((c, f, pending, rules, hardware))
            current = "oracle"
            start = time.monotonic()
            used = dict.fromkeys(pending, 0)
            error = None
            while True:
                if self.pipe.poll(0.1):
                    try:
                        msg, *parts = self.pipe.recv()
                    except (EOFError, OSError):
                        error = "WORKER"
                        break
                    if msg == "done":
                        break
                    if msg == "abort":
                        error = "REFERENCE_ERROR"
                        break
                    if msg == "start":
                        current = parts[0]
                        start = time.monotonic()
                    elif msg == "stop":
                        m, data = parts
                        used[m] += time.monotonic() - start
                        if used[m] > LIMIT:
                            error = "TIMEOUT"
                            break
                        if data:
                            record(m, data)
                        continue
                else:
                    mem = rss(self.proc.pid)
                    if mem and mem > CONFIG["max_memory_mib"] * 1024**2:
                        error = "MEMORY"
                        break
                progress(current)
                if time.monotonic() - start + used.get(current, 0) > LIMIT:
                    error = "TIMEOUT"
                    break
            if error:
                self.close()
                if current in pending:
                    record(current, dict(durum=error))
                else:
                    for m in pending[:]:
                        record(m, dict(durum=error, hata="referans"))
