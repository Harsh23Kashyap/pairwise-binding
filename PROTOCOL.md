# Pairwise — prospective finite-codebook protocol

Question: on authored finite candidate pools related to the preprint’s lock/key overlap model, how does a mean-overlap objective differ from an explicitly worst-pair objective? This is an exhaustive small-design trade-off study, not a reproduction of Hamiltonian-path yield optimization or physical molecular computing. No outcomes have been inspected before freezing.

Source: Crawley/Zhu/Brenner arXiv2509.20526v1, SHA256c406d6103ee731b067e65bf0fc1cc360023ee10fba1098a3ee306e83e7e6ee77, Eq11/S27/S28/S32/S35. Full19physicalpages read. Final publisher version not fully read; claims restricted to pinned preprint model. Worst-pair minimization equals classical maximum-minimum Hamming-distance selection, not a novel algorithm.

Cohort: alphabetA∈{2,3}; stringlengthL=4; selectn∈{4,6};6seededpools eachcell=24authoredpools. Candidatepool10distinctstrings sampled without replacement from the complete A^4 space and sorted lexicographically. Seed91200+100*A+10*n+replicate,replicate0..5. All pools and generator frozen before scoring. No pool regeneration, posthoc exclusions, tuning or claiming independent natural datasets. Seeded authored pools can overlap and are not population samples.

For each pool enumerate every unordered n-subset: C(10,4)=C(10,6)=210. Total5,040 feasible designs. Pair overlap is exact number of equal symbols at the same position. Each design has full n×n overlap matrix, unordered pair-overlap sum and worst-pair overlap. Mean overlap fraction = sum/(C(n,2)*L); worst fraction = worst/L. Lower is better. No shifted alignments, strand orientation, binding thermodynamics or kinetic model.

Three frozen selections, with tuple of lexicographically sorted pool indices as final deterministic tie-break:
1. Mean-only: minimize(pair_sum,indices). Shows an explicit deterministic tie policy, not the authors’ actual annealing output.
2. Strong mean control: minimize(pair_sum,worst,indices). Primary control resolves all mean-optimal ties in favor of worst-pair quality.
3. Minimax candidate: minimize(worst,pair_sum,indices). Primary comparison against strong mean control. No claim on equal mean if candidate pays a mean cost.

Endpoints: per-pool reduction in worst fraction(primarycontrol minus candidate), increase in mean fraction(candidate minus primarycontrol), counts of lower/equal/worse worst fractions and lower/equal/higher mean fractions; corresponding secondary mean-only comparison. Minimax cannot worsen worst and mean-optimal control cannot lose on mean by construction; these are trade-offs, not held-out learning gains. Report exact finite-census means/counts, no generalization CI or significance claim. Record all designs and unique nondominated(mean_sum,worst)frontier pairs.

Sourceboundcontrol: Eq11/S35 minimum mean-overlap fraction for n strings andA symbols:((A-r)q²+r(q+1)²−n)/(n(n−1)),q=floor(n/A),r=nmodA. Check all selected design means≥bound. The bound is over unrestricted assignments; a restricted finite pool may not attain it. Never claim worst-pair can be inferred from this average.

Collectors: first and fresh runs of unchanged scripts into separate newdirectories. Collector uses exact Fraction pairwiseaverages; independent checker recomputes fullmatchmatrices via per-position equality/columnfrequency identity, checks all5,040designs, selections/frontiers/bound/summary. No collector import. AllscientificJSON must be byteidentical across collections; preserve first before fresh. Hashsealedprotocol/cohort/generator/collector/checker/sourceversion.

Application after outcomes: Pairwise binding-design review bench, all24pools/three policies, visible strings and selectedpairletters, exact heatmap + mean/worst Pareto scatter, worstpairselection and independent sourcebound. Users inspect all210designs in a pool, can exportselecteddesign/savedmemo. Only registered evidence; no biologicalclaim. Finite optional motion/staticstep/Stop/reducedmotion/hidden/offscreen guards. Short usefulopening, progressive reading, no fabricated results. Any failure retained. No external paidmodel/GPU, authorcode execution or outreach.
