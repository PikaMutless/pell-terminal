"""Repo bakım komutu. Kullanıcı paketi yalnızca Python dosyaları içerir."""

import json
from zipfile import ZipFile, ZIP_DEFLATED
from core import ROOT, PACKED
from experiment import version

if __name__ == "__main__":
    if PACKED:
        raise SystemExit("Depo kökünde çalıştırın.")
    dest = ROOT.parent / "Pell_Terminal_Benchmark.zip"
    stamp = version()
    with ZipFile(dest, "w", ZIP_DEFLATED) as z:
        base = "Pell_Terminal_Benchmark/"
        for file in sorted(ROOT.iterdir()):
            if (
                file.is_file()
                and file.suffix in {".py", ".json", ".sh", ".bat", ".txt", ".md"}
                and file.name != "package.py"
            ):
                z.write(file, base + file.name)
        for file in [
            "python/pell.py",
            "python/hybrid.py",
            "python/selection.py",
            "tests/oracle/reference.py",
        ]:
            z.write(ROOT.parent / file, base + "engine/" + file.split("/")[-1])
        z.writestr(
            base + "source.json", json.dumps(stamp, ensure_ascii=False, indent=2)
        )
        z.writestr(base + "results/", "")
    print(dest)
