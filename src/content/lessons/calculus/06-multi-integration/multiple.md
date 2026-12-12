---
course: calculus
chapter: 06-multi-integration
order: 1
title: 二重与三重积分换元
subtitle: 先确定积分范围，再选合适的坐标系
minutes: 20
quiz: math-multiple
---

## 解题思路

先画投影，再按一条扫描线写出内层上下界。圆形区域用极坐标，面积元为 $r\,dr\,d\theta$。球坐标若以正 z 轴为极轴，体积元为 $\rho^2\sin\varphi\,d\rho\,d\varphi\,d\theta$。

## 例题推演

计算 $\int_0^1\int_x^1 e^{y^2}dy\,dx$。区域 $0\le x\le y\le1$，按 y 固定，x 从 0 到 y。换序得 $\int_0^1ye^{y^2}dy=(e-1)/2$。换序的意义在于避开没有初等原函数的内层。

## 闭卷练习

计算单位球内到原点距离平方的体积分。写出径向和角向的积分限。

<details>
<summary>展开推导与核对要点</summary>

被积函数为 $\rho^2$。$\rho$ 从 0 到 1，$\varphi$ 从 0 到 $\pi$，$\theta$ 从 0 到 $2\pi$。角向积分给出 $4\pi$，径向为 $\int_0^1\rho^4d\rho=1/5$，故结果为 $4\pi/5$。

</details>
