---
course: probability
chapter: 04-moments
order: 1
title: 期望、方差与协方差
subtitle: 从相关系数还原协方差，计算线性组合的方差
minutes: 20
quiz: math-moment
---

## 解题思路

期望是线性的，无须独立。方差按倍数的平方缩放。展开中心化的平方得到 $D(X+Y)=DX+DY+2\operatorname{Cov}(X,Y)$。独立且二阶矩有限可以推出协方差为零，逆向一般不成立。

## 例题推演

已知 $DX=4,DY=9$，相关系数为 $1/3$。先还原协方差 $(1/3)\times2\times3=2$。再求 $D(2X-Y)=4\times4+9-4\times2=17$。常数平移不会改变结果。

## 闭卷练习

X 在 −1、0、1 上等概率取值，令 Y 为 X 的平方。判断 X、Y 是否不相关及是否独立。

<details>
<summary>展开推导与核对要点</summary>

$EX=0,E(XY)=EX^3=0$，故协方差为 0。可是 $P(Y=0\mid X=0)=1$，而 $P(Y=0)=1/3$。已知 X 会改变对 Y 的判断，所以两者不独立。

</details>
