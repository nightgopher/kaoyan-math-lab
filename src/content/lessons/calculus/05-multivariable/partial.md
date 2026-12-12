---
course: calculus
chapter: 05-multivariable
order: 1
title: 偏导、全微分与极值
subtitle: 用梯度求方向导数，区分驻点与极值点
minutes: 20
quiz: math-partial
---

## 解题思路

固定其他变量求偏导。各偏导在邻域内存在且在该点连续是可微的充分条件。可微时，全微分是增量的线性主部。沿单位向量的方向导数等于梯度与它的点积。

## 例题推演

$f=x^2+xy+y^2-3x$。令 $2x+y-3=x+2y=0$ 得驻点 $(2,-1)$。二阶判别式 $D=f_{xx}f_{yy}-f_{xy}^2=3>0$，且 $f_{xx}>0$，所以极小值是 $-3$。

## 闭卷练习

在单位圆上求函数乘积 xy 的最大和最小值。分别写出等号条件。

<details>
<summary>展开推导与核对要点</summary>

由 $(x-y)^2\ge0$ 得 $2xy\le1$。由 $(x+y)^2\ge0$ 得 $2xy\ge-1$。当 $x=y$ 时取最大值 $1/2$，当 $x=-y$ 时取最小值 $-1/2$，还要同时满足圆方程。

</details>
