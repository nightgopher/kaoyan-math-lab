---
course: architecture
chapter: 05-cpu
order: 1
title: 数据通路与流水线
subtitle: 指令周期 · 数据相关 · 流水线停顿
minutes: 20
quiz: co-cpu
---

## 解题思路

取指时 PC 给出地址，指令送往 IR。译码后读取源寄存器，再执行、访存和写回。理想流水线让相邻指令的不同阶段重叠。阶段划分改善吞吐率，单条指令仍要逐段经过。

## 例题推演

5 段等时流水线执行 8 条指令，第一条第 5 拍结束，第八条第 12 拍结束。若中途有 2 拍停顿，则共 14 拍。时钟周期 2 ns 时总时间 28 ns。

## 闭卷练习

经典五段 IF、ID、EX、MEM、WB，有完整转发。load 到 R1 的下一条 add 在 EX 立刻需要 R1。画出停顿位置。

<details>
<summary>展开推导与核对要点</summary>

load 在第 4 拍末完成 MEM，紧邻 add 原本第 4 拍初进 EX，拿不到新值。让 add 多等一拍，第 5 拍进 EX 接收转发。这是先写后读的真相关，是否停顿取决于结果可用时间。

</details>
