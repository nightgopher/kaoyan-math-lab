---
course: structures
chapter: 03-stack
order: 1
title: 栈、队列与数组
subtitle: 出栈序列 · 循环队列 · 压缩存储
minutes: 20
quiz: ds-stack
---

## 解题思路

栈后进先出，验证序列时只允许弹出当前栈顶。队列先进先出。若 front 指向队首，rear 指向下一空位，牺牲一个槽位后，长度为 $(rear-front+m)\bmod m$，队满是再前进一步就追上 front。

## 例题推演

容量 8 的循环数组，front 为 6，rear 为 2。有效下标是 6、7、0、1。先出队两次，front 回到 0。再入队一次，rear 增到 3。此时长度是 3，不能把下标之差的绝对值当作通式。

## 闭卷练习

下三角矩阵逐行压缩，行列从 1 计。推导元素 $(5,3)$ 在从 0 开始的一维数组中的位置。

<details>
<summary>展开推导与核对要点</summary>

前 4 行共 $1+2+3+4=10$ 项，本行前面还有 2 项，下标为 12。一般式为 $i(i-1)/2+j-1$，只适用于 $i\ge j$ 的区域。

</details>
