---
course: structures
chapter: 04-string
order: 1
title: 串匹配与前缀函数
subtitle: 模式匹配 · 最长公共前后缀 · KMP
minutes: 20
quiz: ds-string
---

## 解题思路

KMP 在失配时保留已经匹配的后缀。定义 $\pi[i]$ 为截至 i 的子串最长相同真前缀与真后缀的长度。已匹配 j 个字符时，失配便将 j 退回 $\pi[j-1]$，主串当前字符仍要尝试。

## 例题推演

模式 ababaca 的前缀函数依次为 0、0、1、2、3、0、1。处理 c 时，前一项为 3，尝试与下标 3 的 b 比较失败，退至 1，仍是 b，再退至 0，与 a 也不等，故填 0。

## 闭卷练习

模式 aabaaab 在匹配完前六个字符后遇到 a，能保留多少个已匹配字符？再试当前字符会发生什么？

<details>
<summary>展开推导与核对要点</summary>

已匹配 aabaaa 的最长边界为 aa，先退到 2。此时要匹配 b，再失配，退到 1。模式下标 1 为 a，匹配成功后 j 回到 2。若题目使用从 1 开始的 next 数组，先换回题目定义。

</details>
