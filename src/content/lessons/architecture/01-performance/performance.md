---
course: architecture
chapter: 01-performance
order: 1
title: 性能指标与指令时间
subtitle: 主频 · CPI · 加速比
minutes: 20
quiz: co-performance
---

## 解题思路

先统一量纲。CPU 时间等于指令数乘平均 CPI 再除以主频。CPI 是平均每条指令的周期数，必须用动态执行比例加权。主频相同也可能因编译结果和访存开销不同而耗时不同。

## 例题推演

2 GHz 处理器执行一亿条指令，其中 75% 用 1 周期，25% 用 5 周期。平均 CPI 为 2，耗时 $2\times10^8/(2\times10^9)=0.1$ 秒。先算周期总数可以避免把 GHz 当成指令数。

## 闭卷练习

原程序有 60% 的时间可加速 3 倍，其余不变，求整体加速比。

<details>
<summary>展开推导与核对要点</summary>

把原来时间看成 1。新时间为 $0.4+0.6/3=0.6$，整体加速比 $1/0.6=5/3$。即使可改部分无限快，上限也只有 2.5。

</details>
