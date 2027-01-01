---
title: "Anderson Localization, Live in Your Browser"
subtitle: "How disorder traps a quantum particle, in two and three dimensions"
date: 2027-01-01
script: anderson.js
---

Put a quantum particle on one site of a lattice and let it go. If every site is the same, it spreads out quickly. If every site has its own random energy, it can stay near its starting point forever, even though nothing holds it there. This is **Anderson localization**.[^anderson]

The figures on this page are simulations. They solve the Schrödinger equation while you watch.

<!--more-->

{{% live "square" 2 %}}

Each square is a lattice site. The brighter it is, the more likely you are to find the particle there. The particle starts in the centre, and **W** sets how much the site energies vary.

Start with {{< w 0 >}}. Without disorder the particle runs outward at full speed and bounces off the walls.

At {{< w 2 >}} it scatters, but it still fills the lattice.

At {{< w 5 >}} it is clearly slowed down, and at {{< w 10 >}} it creeps.

At {{< w 20 >}} it hardly leaves. The cloud stops growing after the first moments and then only flickers.

The chart keeps your earlier runs, so you can compare them. The dashed line is a lattice with no disorder and no walls.

Turn on **log scale** at large W. A localized cloud fades by a constant factor per site, which shows up as an even fall in brightness.

{{% /live %}}

## The model

The state is one complex amplitude \(\psi_i\) per site, and the brightness in the figure is the probability:

$$
p_i(t) = |\psi_i(t)|^2, \qquad \sum_i p_i(t) = 1
$$

The amplitudes follow the time-dependent Schrödinger equation:

$$
i\hbar\,\frac{\partial}{\partial t}|\psi(t)\rangle = \hat H\,|\psi(t)\rangle
$$

The Hamiltonian is Anderson's tight-binding model. The first sum gives each site its energy. The second lets the particle hop between nearest neighbours \(\langle i,j\rangle\):

$$
\hat H = \sum_i \varepsilon_i\,|i\rangle\langle i| \;-\; V\sum_{\langle i,j\rangle}\bigl(|i\rangle\langle j| + |j\rangle\langle i|\bigr)
$$

The site energies are drawn once and then stay fixed:

$$
\varepsilon_i \in \left[-\tfrac{W}{2},\, \tfrac{W}{2}\right], \quad \text{uniform and independent}
$$

There is one particle, with no interactions, no magnetic field and no heat bath. The lattice ends in hard walls. I use units where \(\hbar = V = 1\), so W is measured in hops, and time in units of \(\hbar/V\).

## Why not just diffusion?

A classical walker on the same lattice moves by probabilities. Its master equation, with positive rates \(w_{ij}\), can be slow, but it never traps the walker:

$$
\dot p_i = \sum_j w_{ij}\,(p_j - p_i)
$$

A quantum particle adds **amplitudes** instead. Waves scattered by many random sites can cancel each other, and the cancellation is what stops the particle. So the simulation has to evolve \(\psi\) itself, and square it only for drawing.

## From equation to code

\(\hat H\) is real, so the amplitude splits into two real arrays, \(\psi = a + ib\), that drive each other:

$$
\dot a = H b, \qquad \dot b = -H a
$$

Applying \(H\) to an array needs no stored matrix. Each site takes its own energy times its value, minus the sum over its neighbours:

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

The missing neighbours at the edges are the hard walls. Time moves forward with the classic fourth-order Runge–Kutta method, where \(M\) stands for the pair of equations above and \(y = (a, b)\):

$$
\begin{aligned}
k_1 &= M y_n, & k_2 &= M\left(y_n + \tfrac{\Delta t}{2} k_1\right),\\
k_3 &= M\left(y_n + \tfrac{\Delta t}{2} k_2\right), & k_4 &= M\left(y_n + \Delta t\, k_3\right)
\end{aligned}
$$

$$
y_{n+1} = y_n + \tfrac{\Delta t}{6}\,(k_1 + 2k_2 + 2k_3 + k_4)
$$

The method is stable while the step is small compared with the largest energy, which is at most \(W/2 + 2dV\) in \(d\) dimensions:

$$
\Delta t\,\lVert H\rVert \le 2\sqrt2 \approx 2.83
$$

In two dimensions I use \(\Delta t = 0.05\). At W = 20 that gives at most 0.70, four times below the limit. Runge–Kutta loses a tiny amount of probability, so each step ends by scaling the total back to 1.

[The full source](anderson.js) is one file with no libraries.

## How far does it get?

Two numbers under each figure sum up the cloud. **Sites in use** is the participation number. It is 1 for a single site, and equals the number of sites when the cloud is even:

$$
\mathrm{PR} = \frac{1}{\sum_i p_i^2}
$$

**Radius** is the root-mean-square distance from the start:

$$
R = \sqrt{\sum_i p_i\,|\mathbf r_i|^2}
$$

On a clean lattice the radius is known exactly. The speed along each axis is \(v = 2V\sin\,k\), and a particle on a single site holds every \(k\) equally, so \(\langle v^2\rangle = 2V^2\) per axis:

$$
R(t) = \sqrt{2d}\;V\,t
$$

That is the dashed line in the charts. It holds until the front reaches the walls.

One run is one sample of the disorder, and runs differ. These are averages over 16 of them, on the same 61 × 61 lattice at \(t = 50\):

| W | radius R | sites in use |
| --- | --- | --- |
| 0 | 29.2 | 291 |
| 2 | 24.0 ± 0.2 | 1810 ± 38 |
| 5 | 13.9 ± 0.5 | 381 ± 110 |
| 10 | 4.3 ± 0.8 | 14 ± 10 |
| 15 | 2.1 ± 0.8 | 5 ± 3 |
| 20 | 1.3 ± 0.5 | 3 ± 2 |

An even cloud on this lattice would have \(R \approx 24.9\), so at W = 2 the particle has filled the box.

## Why it stays

The energy states \(\varphi_n\) are the eigenvectors of \(\hat H\) and \(E_n\) are their energies. For a particle that starts on site \(c\), the exact motion is:

$$
\psi_i(t) = \sum_n e^{-iE_n t}\,\varphi_n(i)\,\varphi_n(c)
$$

If the energy states spread over the whole lattice, the particle can reach any site. With disorder they can instead shrink around a centre \(\mathbf r_n\), over a **localization length** \(\xi\):

$$
|\varphi_n(i)| \sim e^{-|\mathbf r_i - \mathbf r_n|/\xi}
$$

Only states centred near the start then contribute, and none of them reaches far. However long you wait, the particle stays within a few \(\xi\) of where it began.

Whether that happens depends on the dimension:

- **In two dimensions** every state is localized for any W above zero.[^scaling] But \(\xi\) grows roughly like \(e^{\,\mathrm{const}/W^2}\) at weak disorder, so at W = 2 it is far larger than the lattice and the particle looks free.
- **In three dimensions** there is a real transition. States in the middle of the band stay extended up to \(W_c \approx 16.5\,V\).[^critical] States near the band edges localize much earlier.

## Three dimensions

{{% live "cube" 6 %}}

This is the same equation on a 21 × 21 × 21 cube. Each dot is a site. Drag to turn it.

At {{< w 6 >}} the particle soon fills the cube. An even cloud has a radius of about 10.5.

Near the transition, at {{< w 16.5 >}}, there is no sudden change. The cube is small and the run is short, so the transition is smeared out. The starting site also mixes all energies, so some of the cloud stays behind while the rest leaves.

At {{< w 30 >}} the particle keeps to a few sites.

Averaged over 16 runs at \(t = 40\), the radius falls smoothly: 8.7 at W = 10, 6.2 at W = 14, 5.0 at W = 16.5, 3.7 at W = 20 and 2.2 at W = 30.

{{% /live %}}

## Checking the numbers

If you write your own version, start with three sites in a row, with energies 0.4, −0.3 and 0.2. Put the particle in the middle and take one step of \(\Delta t = 0.1\), without rescaling:

```text
a = ( 0.00049906   0.98956828  -0.00049911)
b = ( 0.09964500   0.02989550   0.09965500)
```

The code behind these figures gives exactly these digits. On a clean lattice it also follows \(R = 2.000\,t\) in two dimensions and \(R = 2.449\,t\) in three, as the formula says it should.

## What the figures leave out

- They show \(|\psi|^2\) only. The phase and the momentum are lost when you square.
- One run is one sample. Any claim with a number in it needs an average over many.
- A sharp transition needs an endless lattice and endless time. Here you see a crossover.
- The walls reflect, which matters whenever the cloud reaches them.

[^anderson]: P. W. Anderson, *Absence of diffusion in certain random lattices*, Phys. Rev. 109, 1492 (1958).
[^scaling]: E. Abrahams, P. W. Anderson, D. C. Licciardello and T. V. Ramakrishnan, *Scaling theory of localization*, Phys. Rev. Lett. 42, 673 (1979).
[^critical]: K. Slevin and T. Ohtsuki, *Corrections to scaling at the Anderson transition*, Phys. Rev. Lett. 82, 382 (1999).
