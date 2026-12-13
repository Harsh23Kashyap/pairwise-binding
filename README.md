# Pairwise

An exact binding-codebook review bench related to Crawley, Zhu and Brenner’s [Fundamental Scaling Constraints for Equilibrium Molecular Computing](https://arxiv.org/abs/2509.20526v1).

[Open the bench](https://harsh23kashyap.github.io/pairwise-binding/)

Can a low average overlap hide a troublesome pair? In 24 authored finite candidate pools, minimax lowers the worst overlap in 3 pools against a strong mean-optimal control, with a higher average in all three. Most apparent gains against a simpler tie-break disappear under that control. This is a design trade-off, not improved molecular computation.

The bench exposes all 5,040 enumerated designs: strings, pair-overlap matrix, aligned symbols, a mean/worst Pareto frontier, and a source-bound review export. The default P10 is a posthoc illustrative example. See [FINDINGS.md](FINDINGS.md) for exact results and limitations.

## Reproduce

Python 3.10+ standard library; static HTML/CSS/JavaScript. No model or GPU dependency.

```sh
python3 verify_release.py
python3 -m http.server 8000 --directory website
```

Run a new enumeration without overwriting saved evidence:

```sh
python3 collect.py /tmp/pairwise-reproduction
python3 check.py /tmp/pairwise-reproduction
```

Both saved first/fresh scientific JSON files are byte-identical. The independent checker validates every design, each complete matrix, all objective selections/frontiers, source bounds and exact aggregate fractions. Original protocol/cohort/scripts remain hash-sealed in FREEZE.json.

## Scope

Aligned equal-symbol overlap only. No original annealing, HPP yield, physical binding, phase-diagram or kinetic experiment was reproduced. Minimax is ordinary maximum-minimum Hamming-distance selection; benefit on its own objective is guaranteed by exact optimization. Mean cost is reported. Seeded pools can overlap and are not independent natural datasets.

The 19-page pinned preprint and supplement were read completely; publisher final metadata/abstract only. Author repository README, Fig3 source cells and MIT license were read, not the whole repository, and no author code executed/copied. Original PDFs are linked, not redistributed. Scientific attribution remains with the source authors.

Native QA and unfinished manual checks are in [QA.md](QA.md). Personal notes stay in browser storage; exported JSON includes the selected inputs, exact scientific values, note and protocol hash. No backend.

Independent project by Harsh Kashyap. No author endorsement, affiliation or advising availability implied.
