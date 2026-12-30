"""Tek işçili doğruluk ve süre deneyini başlatır."""

import argparse

from core import case_list, selection, stream
from experiment import Experiment
from reporting import normal

PROFILES = dict(quick=60, standard=300, extended=900, full=3600, hardware=None)


def menu():
    print("""PELL TERMINAL — PERFORMANS TESTİ

1. Hızlı test           (~1 dakika)
2. Standart test        (~5 dakika)
3. Genişletilmiş test   (~15 dakika)
4. Kapsamlı test        (~60 dakika)
5. Standart donanım karşılaştırma testi
6. Yarım kalan teste devam et
0. Çıkış
""")
    while True:
        choice = input("Test türünü seçiniz: ").strip()
        if choice == "0":
            raise SystemExit
        if choice == "6":
            return None, True
        if choice in ("1", "2", "3", "4", "5"):
            return list(PROFILES)[int(choice) - 1], False


def main():
    parser = argparse.ArgumentParser()
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--profile", choices=PROFILES)
    group.add_argument("--resume", action="store_true")
    parser.add_argument("--minutes", type=float)
    args = parser.parse_args()
    if not (args.profile or args.resume):
        args.profile, args.resume = menu()
    duration = PROFILES.get(args.profile)
    if args.minutes is not None:
        if args.minutes <= 0 or not duration:
            parser.error("--minutes sadece süreli yeni koşular için pozitif olmalı")
        duration = args.minutes * 60
    e = Experiment(args.profile, resume=args.resume, seconds=duration)
    fixed = e.meta["profil"] == "hardware"
    if fixed:
        e.goal = len(list(case_list()))
    print("Koşu", e.meta["id"], e.meta["profil"], flush=True)
    try:
        for name, c in case_list() if fixed else stream():
            if not fixed and e.ids and e.elapsed() >= e.meta["hedef_s"]:
                break
            e.case("test", name, c, {"old": selection.V1, "auto": selection.ACTIVE})
        e.finish(normal)
    except KeyboardInterrupt:
        e.stop()
    finally:
        e.guard.close()


if __name__ == "__main__":
    main()
