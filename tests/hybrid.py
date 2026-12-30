import json
import subprocess
import sys
from pathlib import Path
from oracle.reference import expected

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'python'))
from pell import solve

cases = [(2,3,78408),(2,3,78407),(2,3,78409),(1,3,8000),(1,1,300),(4,3,1000),(1,6,1000),
         (1,5,500),(4,1,100),(-2,1,1000),(1,47,100000),
         *((a,23,14743) for a in (33,36,40)),
         *((a,d,10**11) for a,d in [(2,3),(1,47),(4,3),(4,1),(1,9999)])]
with subprocess.Popen(['node','tests/solve.cjs'],stdin=subprocess.PIPE,
                      stdout=subprocess.PIPE,text=True) as proc:
    for args in cases:
        ref = expected(*args)
        for source in ('auto','lmm','scan'):
            for generator in ('pair','cheb'):
                stats = {}
                if source=="scan" and B>100000:
                    continue
                pairs = solve(*args,'hybrid',source=source,generator=generator,stats=stats)
                B = stats['B']
                assert list(map(list,pairs))==ref,args
                print(json.dumps([*args,None,dict(source=source,generator=generator)]),
                      file=proc.stdin,flush=True)
                result = json.loads(proc.stdout.readline())
                assert result['pairs']==ref and result['source']==stats['source'],(args,result)
    proc.stdin.close()
print('Hybrid çapraz kontrol geçti')
