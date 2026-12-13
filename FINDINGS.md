# Pairwise: mean overlap versus the worst pair

Completed exhaustive authored finite-pool diagnostic, independently checked and repeated. Interactive review bench implemented and published; native checks and their limits are recorded in QA.md. Not a new molecular-computing algorithm or a physical validation.

## Result that survives the strong control

Each of24 pools contains10 distinct four-symbol strings. Select4 or6 strings from that pool; all210 unordered subsets are enumerated. Across24pools, all5,040 designs were checked.

The primary control minimizes total pair overlap, then worst overlap, then lexicographic indices. The minimax candidate reverses the first two objectives. It lowers worst overlap in3/24pools and ties21/24. In all three improvements, the mean gets worse. Mean worst-fraction reduction across all24pools is1/32(3.125percentagepoints); mean-overlap fraction increase is1/288(0.347222percentagepoints). These are exact descriptive finite-census quantities, without a population confidence interval.

| Pool | Alphabet | Selected strings | Mean-first worst / mean | Minimax worst / mean |
|---|---:|---:|---|---|
| P10 | 2 | 6 | 3/4 ; 2/5 | 1/2 ; 13/30 |
| P20 | 3 | 6 | 3/4 ; 7/30 | 1/2 ; 4/15 |
| P21 | 3 | 6 | 3/4 ; 7/30 | 1/2 ; 1/4 |

The defaultP10 is a posthoc illustrative trade-off, not a representative pool selected before outcomes. All24 pools and all210 feasible designs per pool remain visible. Worst overlap cannot increase under exact minimax by construction, and mean overlap cannot beat a true mean optimum. The useful finding is the measured cost and how rarely the two objectives conflict in this suite; not superiority on every objective.

## The tie-break matters

Against a mean-only objective with a plain lexicographic tie-break, the minimax candidate lowers the worst overlap in11/24pools. Eight of those apparent improvements disappear when the mean-optimal ties are resolved using worst-pair quality. The strong control is therefore primary. Mean-only is explicitly a deterministic surrogate objective control; these are not the author notebook’s annealed output designs.

Every one of5,040 designs respects the preprint’s unrestricted minimum-mean bound(Eq11/S35); violations0. The pool can prevent attaining that bound. The bound addresses an average, not the maximum pair. The observed3/4→1/2worst changes have the simple coding interpretation of increasing minimum Hamming distance from1to2 at fixed length4. This is classical maximum-minimum distance design, not a new optimization algorithm.

## Link to the paper and useful extension

Crawley, Zhu and Brenner’s pinned arXiv2509.20526v1 describes aligned lock/key strings, mean off-target overlap and an equilibrium HPP designability/solvability trade-off. This study takes the overlap submodel and adds a source-bound design-review tool: inspect actual strings, the complete overlap matrix, a selected worst pair, and the mean/worst Pareto frontier before exporting a proposed codebook and review note.

It does not reproduce transfer-matrix concentration optimization, original50-edge annealing, Hamiltonian-path yields, phase-diagram boundaries, kinetic proofreading or real DNA/magnetic experiments. It does not establish that minimax improves equilibrium assembly. Changing average to worst-pair is an additional design preference, not a correction of the authors’ scientific objective. The publisher’s2026final version was checked for metadata/abstract only; this study binds to the fully read19-page2025preprint.

## Provenance and checks

Prospective freeze2568870. First full outputs preserved1a5f71d before unchanged fresh enumeration. Both scientific JSON files are byte-identical. Independent checker imports no collector, recomputes every matrix with524,160 integer symbol equality comparisons, checks pair sums via column counts, all selections, all Pareto frontiers, source-bound inequalities and exact aggregate fractions.

Authored seeded pools can overlap; they are not independent natural validation datasets. No sampled model, GPU or paid API. Source acquisition failures and source/version reading scope are retained. No author endorsement, advising availability or outreach claim.
