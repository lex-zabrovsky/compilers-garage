---
title: "On Anderson Localization"
subtitle: "A quantum particle on a disordered lattice in two and three dimensions"
date: 2027-01-01
script: anderson.js
---

In a perfect crystal a quantum particle moves freely. In a disordered one it can remain confined near its initial position at all times, although no potential well holds it there. The effect is known as **Anderson localization**.[^anderson]

This note describes the tight-binding model of the effect, its numerical solution, and the results on a square and a cubic lattice. The figures integrate the Schrödinger equation in the browser.

<!--more-->

## Model

{{% stage %}}

{{% part %}}
The lattice has one orthonormal basis state \(|i\rangle\) per site. The state of the particle is given by the amplitudes \(\psi_i(t) = \langle i|\psi(t)\rangle\), which obey the time-dependent Schrödinger equation:

$$
i\hbar\,\frac{\partial}{\partial t}|\psi(t)\rangle = \hat H\,|\psi(t)\rangle
$$
{{% /part %}}

{{% part %}}
The probability of finding the particle on site \(i\) is the squared modulus of the amplitude. The total is conserved because \(\hat H\) is Hermitian:

$$
p_i(t) = |\psi_i(t)|^2, \qquad \sum_i p_i(t) = 1
$$
{{% /part %}}

{{% part %}}
The Hamiltonian is the Anderson tight-binding model. The second sum runs once over each pair of nearest neighbours \(\langle i,j\rangle\):

$$
\hat H = \sum_i \varepsilon_i\,|i\rangle\langle i| \;-\; V\sum_{\langle i,j\rangle}\bigl(|i\rangle\langle j| + |j\rangle\langle i|\bigr)
$$
{{% /part %}}

{{% part %}}
The site energies \(\varepsilon_i\) are independent, uniformly distributed, and fixed in time. The width \(W\) is the disorder strength:

$$
\varepsilon_i \in \left[-\frac{W}{2},\, \frac{W}{2}\right]
$$
{{% /part %}}

{{% part %}}
The model assumes a single particle without interactions, spin or magnetic field, nearest-neighbour hopping with one amplitude \(V\), and hard walls. The system is closed, so there is no dephasing and no temperature. The particle starts on the central site. Units are \(\hbar = V = 1\): energies are measured in units of \(V\) and times in units of \(\hbar/V\).
{{% /part %}}

{{% /stage %}}

## Interference and diffusion

{{% stage %}}

{{% part %}}
Classical transport on the same lattice is described by a master equation with positive rates \(w_{ij}\). Disorder in the rates can slow the spreading down but cannot stop it:

$$
\dot p_i = \sum_j w_{ij}\,(p_j - p_i)
$$
{{% /part %}}

{{% part %}}
In the quantum problem amplitudes add, not probabilities. Waves scattered by many random sites interfere destructively, and localization is a result of this interference. The simulation therefore evolves \(\psi\) and takes the square only at the end.
{{% /part %}}

{{% /stage %}}

## Two dimensions

{{% stage %}}

{{% part %}}
{{% live "square" 0 %}}

The figure shows a 61 × 61 lattice. The brightness of a site is proportional to \(p_i\), relative to the current maximum. The chart shows the root-mean-square distance \(R\) from the initial site. The dashed line is the result for an infinite clean lattice.
{{% /part %}}

{{% part w="0" %}}
No disorder. The packet expands at constant speed and is reflected by the walls.
{{% /part %}}

{{% part w="2" %}}
The packet fills the lattice. The localization length exceeds the system size.
{{% /part %}}

{{% part w="5" %}}
The expansion is slower, and the packet is still spreading at the end of the run.
{{% /part %}}

{{% part w="10" %}}
The growth of \(R\) nearly stops at a few lattice spacings.
{{% /part %}}

{{% part w="20" %}}
The packet occupies only a few sites.
{{% /part %}}

{{% part w="10" log="true" %}}
On the logarithmic scale the exponential tails of a localized packet become visible. Four decades are shown.
{{% /part %}}

{{% /stage %}}

## Numerical method

{{% stage %}}

{{% part %}}
Since \(\hat H\) is real, the substitution \(\psi = a + ib\) gives two coupled real equations:

$$
\dot a = H b, \qquad \dot b = -H a
$$
{{% /part %}}

{{% part %}}
The matrix is not stored. Its action on a vector is a sum over the nearest neighbours \(\mathrm{nn}(i)\):

$$
(Hv)_i = \varepsilon_i v_i - V\sum_{j\in \mathrm{nn}(i)} v_j
$$
{{% /part %}}

{{% part %}}
In code, neighbours outside the lattice are skipped, which implements the hard walls:

```js
let hop = 0;
if (x > 0) hop += v[i - 1];
if (x < nx - 1) hop += v[i + 1];
if (y > 0) hop += v[i - nx];
if (y < ny - 1) hop += v[i + nx];
if (z > 0) hop += v[i - nxy];
if (z < nz - 1) hop += v[i + nxy];
out[i] = sign * (energies[i] * v[i] - hop);
```
{{% /part %}}

{{% part %}}
With \(y = (a, b)\) and \(\dot y = My\), time integration uses the fourth-order Runge–Kutta method:

$$
\begin{aligned}
k_1 &= M y_n\\
k_2 &= M\left(y_n + \tfrac{\Delta t}{2}\, k_1\right)\\
k_3 &= M\left(y_n + \tfrac{\Delta t}{2}\, k_2\right)\\
k_4 &= M\left(y_n + \Delta t\, k_3\right)\\
y_{n+1} &= y_n + \tfrac{\Delta t}{6}\left(k_1 + 2k_2 + 2k_3 + k_4\right)
\end{aligned}
$$
{{% /part %}}

{{% part %}}
The eigenvalues of \(M\) are \(\pm iE_n\). The method is stable on the imaginary axis up to \(2\sqrt2\), and the norm of \(H\) is bounded by Gershgorin's theorem in \(d\) dimensions:

$$
\Delta t\,\lVert H\rVert \le 2\sqrt2, \qquad \lVert H\rVert \le \frac{W}{2} + 2dV
$$
{{% /part %}}

{{% part %}}
For \(\Delta t = 0.05\), \(d = 2\) and \(W = 20\) the product is at most 0.70. The method is not exactly unitary, so the state is normalized after every step.
{{% /part %}}

{{% part %}}
The complete source is in [anderson.js](anderson.js).
{{% /part %}}

{{% /stage %}}

## Observables

{{% stage %}}

{{% part %}}
The participation number, labelled "sites in use" in the figures, equals 1 for a single site and \(N\) for a uniform distribution over \(N\) sites:

$$
\mathrm{PR} = \frac{1}{\sum_i p_i^2}
$$
{{% /part %}}

{{% part %}}
The radius is the root-mean-square distance from the initial site, with \(\mathbf r_i\) the displacement of site \(i\):

$$
R = \sqrt{\sum_i p_i\,|\mathbf r_i|^2}
$$
{{% /part %}}

{{% part %}}
For \(W = 0\) on an infinite lattice the radius is known exactly. The velocity along each axis is \(2V\sin k\), and a particle on one site is distributed uniformly in \(k\), so the mean square velocity is \(2V^2\) per axis:

$$
R(t) = \sqrt{2d}\;V t
$$
{{% /part %}}

{{% part %}}
The table gives the mean and standard deviation over 16 disorder realizations on the 61 × 61 lattice at \(t = 50\):

| W | R | PR |
| --- | --- | --- |
| 0 | 29.2 | 291 |
| 2 | 24.0 ± 0.2 | 1810 ± 38 |
| 5 | 13.9 ± 0.5 | 381 ± 110 |
| 10 | 4.3 ± 0.8 | 14 ± 10 |
| 15 | 2.1 ± 0.8 | 5 ± 3 |
| 20 | 1.3 ± 0.5 | 3 ± 2 |
{{% /part %}}

{{% part %}}
A uniform distribution on this lattice has \(R \approx 24.9\). The value for \(W = 0\) is larger because the clean packet is still moving between the walls.
{{% /part %}}

{{% /stage %}}

## Localized eigenstates

{{% stage %}}

{{% part %}}
Let \(\varphi_n\) be the eigenvectors of \(\hat H\) with energies \(E_n\), and let \(c\) be the initial site. The exact solution is:

$$
\psi_i(t) = \sum_n e^{-iE_n t}\,\varphi_n(i)\,\varphi_n(c)
$$
{{% /part %}}

{{% part %}}
An extended eigenvector has weight on the whole lattice. A localized one decays exponentially from a centre \(\mathbf r_n\) over the localization length \(\xi\):

$$
|\varphi_n(i)| \sim \exp\left(-\frac{|\mathbf r_i - \mathbf r_n|}{\xi}\right)
$$
{{% /part %}}

{{% part %}}
If all eigenvectors are localized, only those centred within about \(\xi\) of \(c\) contribute, and the packet remains within a few \(\xi\) of the initial site at all times.
{{% /part %}}

{{% part %}}
The behaviour depends on the dimension:

- **Two dimensions.** All states are localized for every \(W > 0\).[^scaling] The localization length grows roughly as \(\exp(\mathrm{const}/W^2)\) for weak disorder. On a finite lattice the packet then appears delocalized.
- **Three dimensions.** A mobility edge separates extended and localized states. The band centre localizes last, at \(W_c \approx 16.5\,V\).[^critical] States at the band edges localize at weaker disorder.
{{% /part %}}

{{% /stage %}}

## Three dimensions

{{% stage %}}

{{% part %}}
{{% live "cube" 6 %}}

The figure shows a 21 × 21 × 21 lattice with one dot per site. It can be rotated by dragging or with the arrow keys.
{{% /part %}}

{{% part w="6" %}}
The packet reaches the uniform distribution, for which \(R \approx 10.5\).
{{% /part %}}

{{% part w="16.5" %}}
Close to the critical disorder of the band centre. No sharp change is visible, because both the lattice and the observation time are finite. The initial state also contains all energies, so a part of the packet stays near the origin while the rest spreads.
{{% /part %}}

{{% part w="30" %}}
The packet is a few sites wide, and \(\xi\) is of the order of one lattice spacing.
{{% /part %}}

{{% part %}}
The mean radius over 16 realizations at \(t = 40\) decreases smoothly: 8.7 for \(W = 10\), 6.2 for 14, 5.0 for 16.5, 3.7 for 20 and 2.2 for 30.
{{% /part %}}

{{% /stage %}}

## Validation

A chain of three sites with \(\varepsilon = (0.4, -0.3, 0.2)\) and the particle initially on the middle site provides a test that can be checked by hand. One step of \(\Delta t = 0.1\) without normalization gives:

```text
a = ( 0.00049906   0.98956828  -0.00049911)
b = ( 0.09964500   0.02989550   0.09965500)
```

The code used for the figures reproduces these values. On the clean lattice it gives \(R = 2.000\,t\) in two dimensions and \(R = 2.449\,t\) in three, in agreement with \(\sqrt{2d}\,Vt\), until the packet reaches the walls.

## Limitations

- The figures show \(|\psi|^2\) only. They contain no information on phase or momentum.
- Each run is one disorder realization. Quantitative statements require an average over many.
- A sharp transition exists only for infinite size and time. The simulation shows a crossover.
- Hard walls reflect the packet and affect the late-time values of \(R\) when it reaches them.

## Reference material

The full derivation contains the proof of the clean-lattice result, the accuracy tests, a reference implementation in Python, and an introduction to the Husimi function.

{{< pdf "anderson-localization-derivation.pdf" "Quantum particle on a disordered lattice" >}}

[^anderson]: P. W. Anderson, *Absence of diffusion in certain random lattices*, Phys. Rev. 109, 1492 (1958).
[^scaling]: E. Abrahams, P. W. Anderson, D. C. Licciardello and T. V. Ramakrishnan, *Scaling theory of localization*, Phys. Rev. Lett. 42, 673 (1979).
[^critical]: K. Slevin and T. Ohtsuki, *Corrections to scaling at the Anderson transition*, Phys. Rev. Lett. 82, 382 (1999).
