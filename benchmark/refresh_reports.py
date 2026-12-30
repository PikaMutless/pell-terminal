"""Koşunun ölçüm ve zamanlarını değiştirmeden, kayıtlı verileri yeniden sun."""

import argparse
import json
import sqlite3
import zipfile
from collections import Counter
from pathlib import Path

from experiment import Experiment
from reporting import normal, optimization


def refresh(folder):
    e = Experiment.__new__(Experiment)
    e.folder = folder
    e.meta = json.loads((folder / "DENEY_METADATA.json").read_text(encoding="utf8"))
    if e.meta["durum"] != "bitti" or not (folder / "checkpoint.sqlite").is_file():
        raise ValueError("Yalnız bitmiş yerel koşu raporlanır")
    e.opt = e.meta["tur"] == "opt"
    e.db = sqlite3.connect(
        (folder / "checkpoint.sqlite").resolve().as_uri() + "?mode=ro", uri=True
    )
    e.ids = {k for (k,) in e.db.execute("SELECT id FROM history")}
    e.status = Counter(r["durum"] for r in e.rows())
    (optimization if e.opt else normal)(e)
    e.db.close()
    [archive] = folder.parent.glob("*_" + e.meta["id"] + ".zip")
    temp = archive.with_suffix(".tmp")
    with (
        zipfile.ZipFile(archive) as old,
        zipfile.ZipFile(temp, "w", zipfile.ZIP_DEFLATED) as z,
    ):
        for name in old.namelist():
            if Path(name).name != name:
                raise ValueError("Dosya adı")
            z.write(folder / name, name)
    temp.replace(archive)


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("folder", type=Path)
    refresh(cli.parse_args().folder)
