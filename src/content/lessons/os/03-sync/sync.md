---
course: os
chapter: 03-sync
order: 1
title: 信号量与进程同步
subtitle: 临界区 · P/V 操作 · 生产者消费者
minutes: 20
quiz: os-sync
---

## 解题思路

P 等待并取得一个许可，V 归还许可或唤醒等待者。互斥信号量控制同时进入的人数，同步信号量表示某个条件已出现。画资源图前，先明确每个量数的是空位、产品还是进入权。

## 例题推演

容量 n 的缓冲区初始化 empty=n、full=0、mutex=1。生产者先 P(empty)，再 P(mutex)，放入后 V(mutex)、V(full)。消费者先 P(full)，再 P(mutex)，取出后 V(mutex)、V(empty)。

## 闭卷练习

如果生产者交换前两次 P，给出一种全局停顿的时序。再设计 A、B 都完成后才启动 C 的方案。

<details>
<summary>展开推导与核对要点</summary>

缓冲区满时，生产者持有互斥锁等待空位，消费者无法拿锁取走产品。同步问题可设两个初值为 0 的信号量，A、B 完成后各 V 自己的量，C 开始前依次 P 两者。每个量只表达一个完成条件。

</details>
