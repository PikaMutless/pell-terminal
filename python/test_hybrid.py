import unittest
from pell import solve, baslangiclar
from hybrid import roots, BudgetExceeded


class Hybrid(unittest.TestCase):
    def test_roots(self):
        for h in range(2,35):
            for D in range(2,45):
                self.assertEqual(sorted(z%(h*h) for z in roots(D,h)),
                                 [z for z in range(h*h) if (z*z-D)%(h*h)==0])

    def test_paths(self):
        for A,d,N in [(2,3,78408),(1,3,8000),(1,1,300),(4,3,1000),(1,6,1000),
                      (1,5,500),(4,1,100),(-2,1,1000),(1,47,100000),
                      *((a,23,14743) for a in (33,36,40))]:
            expected = solve(A,d,N,'brute')
            for source in ('auto','lmm','scan'):
                for generator in ('pair','cheb'):
                    stats = {}
                    if source=='scan' and B>100000:
                        continue
                    actual = solve(A,d,N,'hybrid',source=source,generator=generator,stats=stats)
                    B = stats['B']
                    self.assertEqual(expected,actual)
                    if source!='auto':
                        self.assertEqual(stats['source'],source)
                    if B<5000:
                        self.assertEqual(stats['families'],[(x,y) for x,y in
                            baslangiclar(2*d,2*A-d,B) if y%2==0])
                    if d==47:
                        self.assertEqual((stats['H'],stats['roots'],len(stats['families'])),(77,14,13))

    def test_period(self):
        from hybrid import pqa
        stats = {"steps":0}
        self.assertIsNone(pqa(8,0,4,stats,100))
        self.assertGreater(stats["steps"],0)

    def test_boundary(self):
        for n in (78407,78408,78409):
            self.assertEqual(solve(2,3,n,"hybrid"),solve(2,3,n,"brute"))
        for args in [(3,0,150),(2,4,150),(4,-2,150),(3,8,150),(-20,1,3),(2,3,7)]:
            self.assertEqual(solve(*args,"hybrid"),solve(*args,"brute"))

    def test_budget(self):
        with self.assertRaises(BudgetExceeded):
            solve(1,47,100000,'hybrid',source='lmm',limit=0)
        stats = {}
        self.assertEqual(solve(1,47,100000,'hybrid',limit=0,stats=stats),solve(1,47,100000))
        self.assertEqual(stats['source'],'squarefree')
