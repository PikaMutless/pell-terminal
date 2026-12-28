from itertools import product
from random import Random

SEED = 2204


def cases(full):
    for args in product(range(-10, 11), range(-10, 11), range(1, 41)):
        yield "küçük", args

    limits = [1, 7, 8, 9, 799, 800, 801, 89999, 90000, 90001]
    for pair in [(2, 3), (1, 47), (0, 0), (2, 4), (-10000, 10000),
                 (10000, -1), (10000, 10000), (-10000, -10000), (7, 8),
                 (12, 0), (-1, 1), (4, 3), (0, 2), (1, 2)]:
        for n in limits:
            yield "sınır", (*pair, n)

    rng = Random(SEED)
    for _ in range(10000 if full else 300):
        yield "rastgele", (rng.randint(-10000, 10000), rng.randint(-10000, 10000),
                           rng.randint(1, 500 if full else 100))
