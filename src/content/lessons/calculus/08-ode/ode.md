---
course: calculus
chapter: 08-ode
order: 1
title: 微分方程与初值条件
subtitle: 用积分因子和特征根求解
minutes: 20
quiz: math-ode
---

## 解题思路

一阶线性方程 $y'+P(x)y=Q(x)$ 乘积分因子 $e^{\int Pdx}$ 凑乘积导数。二阶常系数线性齐次方程试 $e^{rx}$。重根要补一个 x 因子，非齐次特解与齐次解重合时也要调整试探形式。

## 例题推演

解 $y'+2y=e^{-2x},y(0)=3$。同乘 $e^{2x}$ 得 $(ye^{2x})'=1$，积分得到 $y=(x+C)e^{-2x}$，代入初值知 $C=3$。

## 闭卷练习

求解二阶初值问题并代回验证。已知 $y''-2y'+y=0,y(0)=1,y'(0)=0$。

<details>
<summary>展开推导与核对要点</summary>

特征多项式为 $(r-1)^2$，故 $y=(C_1+C_2x)e^x$。初值得 $C_1=1,C_2=-1$。此时 $y'=-xe^x,y''=-(1+x)e^x$，代回相消。

</details>
