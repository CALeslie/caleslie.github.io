---
title: "Genetic Algorithms"
date: 2026-03-25T00:00:00+08:00
draft: false
github_link: "https://github.com/CALeslie/genetic-algorithms"
badges:
  - Python
  - Genetic Algorithms
  - Optimization
  - Artificial Intelligence
imagelink:
  enable: true
  link: /projects/genetic-algorithms
image: /images/genetic-algorithms.png
description: ""
summary: "Genetic algorithm solvers for five optimization problems, with swappable operators and results checked against brute-force optima. Click 'Read more' to learn about how they work!"
toc: 
---

{{<image width=100% maxwidth=100% src="/images/genetic-algorithms.png">}}

## Overview

I wrote these for my artificial intelligence course: five problems solved with genetic algorithms in plain Python, with no dependencies. Each one uses a representation, crossover and mutation suited to its problem, and the operators can be swapped from the command line to compare how they perform.

All five share the same loop. The population is scored, the best chromosome so far is kept, the weakest are culled, survivors breed to refill the population, and then mutation adds variety. A run stops once it finds a perfect answer, or after a set number of generations without improvement.

## The Problems

### Shakespeare

The classic first genetic algorithm: evolve *"To be, or not to be, that is the question."* from random text, with one character per gene. Survivors pair best-with-worst for uniform crossover, and random-reset mutation changes a few characters.

```
Generation    25: "Ho owa oe Hot tBpee, t !tq's t!eYpSeXOfon."  fitness 22
Generation    33: 'TM gI,Xor nottto be, thqt xsvthe queyt?oP.'  fitness 31
Generation    44: 'Io hI, or not to be, that is the queqtisn.'  fitness 37
Generation    53: 'To be, or not to be, that is the question.'  fitness 42

Found after 53 generations
```

The interesting part was comparing four different fitness functions. Scoring characters in the right position finds the line in about 54 generations every time. Scoring letters present anywhere evolves anagrams with the right letters in the wrong order, and the two distance-based scores only ever vaguely resemble the line. It was a clear lesson in how much the fitness function decides what a GA actually learns.

### Mastermind

Crack a secret number knowing only how many digits are in the right place. I implemented three crossovers (one-point, multi-point and uniform) and four mutations (random reset, swap, scramble and inversion) to compare. Random reset cracks 20- to 30-digit secrets in roughly 35–100 generations every time. Swap, scramble and inversion usually converge faster, but they only reorder digits the population already has, so once a digit disappears they can't bring it back.

### N-Queens

Place N queens on a board so that none attack each other. Each chromosome is a permutation storing the row of each column's queen, so no two queens can ever share a row or column and only diagonals are left to resolve. Order crossover and swap mutation both keep every chromosome a valid permutation.

```
Generation     1: 1 attacking pairs
Generation     7: 0 attacking pairs

. . Q . . . . .
. . . . Q . . .
. . . . . . Q .
Q . . . . . . .
. . . Q . . . .
. Q . . . . . .
. . . . . . . Q
. . . . . Q . .

Solved after 7 generations
```

The 8 × 8 board is solved every time in about 11 generations, 12 × 12 in about 135, and 20 × 20 in 8 of 10 runs.

### Any Port in a Storm

Send 20 boats from three clusters to three docks with the least total travel time. Each dock has a limited number of berths and is a different distance from each cluster. Fitness is the total travel time plus a penalty for every boat a cluster has too many or too few, which lets the GA explore invalid assignments on the way to valid ones.

```
Dock 1 (4 berths): C1 C1 C1 C1
Dock 2 (7 berths): C3 C3 C3 C2 C3 C2 C3
Dock 3 (9 berths): C3 C3 C2 C1 C1 C2 C2 C1 C1
Total travel time: 31
```

Every run reaches a total of 31, which I confirmed is the true optimum by brute-forcing every valid assignment.

### Urban Planning

Lay out residential and commercial lots on a grid for the best score. Every row and column earns points for having 3 or more residential lots, and loses points for 3 or more commercial ones. Survivors are picked by roulette-wheel selection, and since scores can be negative, each weight is measured from the worst score. Each child swaps one residential lot with a commercial one, so every grid keeps the right count of each.

```
C C R R R
R C C R R
R C R R C
R C R C R
C C C C C

Score 14 after 116 generations
```

About half of the 5 × 5 runs reach 14, the best possible score (confirmed by exhaustive search), and the rest settle just below it.

## Testing

A unittest suite checks each fitness function against hand-worked examples, and checks that the operators keep their invariants: one-point crossover switches parents only once, reordering mutations keep the same digits, order crossover always produces a permutation, and urban planning children keep their lot counts. It also checks that each solver reaches a known answer, including the brute-forced optima for the port and urban planning problems.

## Credits

The port and urban planning problems were part of a two-person exam project with Robert Gillman. We planned each approach together out of each problem and reviewed each other's finished algorithms, and I wrote all of the code for these two solutions while he provided the other solutions.
