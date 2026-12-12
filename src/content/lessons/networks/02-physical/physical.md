---
course: networks
chapter: 02-physical
order: 1
title: 物理层与信道容量
subtitle: 码元 · 波特率 · 奈奎斯特与香农
minutes: 20
quiz: net-physical
---

## 解题思路

码元速率以波特为单位，每个码元若有 M 种等可能状态，可携带 $\log_2 M$ 比特。理想低通信道带宽 B 时，无码间串扰的最高码元率为 2B。香农公式给出有噪信道容量 $B\log_2(1+S/N)$。

## 例题推演

3 kHz 理想低通，4 级信号，奈氏上限为 $2\times3000\times2=12000$ bit/s。给出信噪比 dB 值时，先用 $10^{dB/10}$ 还原线性比再代香农公式。

## 闭卷练习

带宽 4 kHz，线性信噪比 15，按理想低通 8 级和香农界分别求上限，哪一个更紧？

<details>
<summary>展开推导与核对要点</summary>

奈氏为 $8000\times3=24000$ bit/s，香农为 $4000\log_2 16=16000$ bit/s。同时考虑两项约束时取较小的理论上界，实际速率还可能更低。

</details>
