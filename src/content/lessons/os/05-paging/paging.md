---
course: os
chapter: 05-paging
order: 1
title: 虚拟内存与页面置换
subtitle: 逻辑地址 · TLB · 缺页与置换
minutes: 25
labs: [paging]
quiz: os-paging
---

## 解题思路

页内偏移在地址转换前后不变。虚页号查快表 TLB，未命中再查页表。只有页面不在内存且引用合法时才需要调页。FIFO 淘汰最早调入的页，LRU 淘汰上一次使用最早的页。

## 例题推演

页长 4 KiB，虚地址 0x2ABC 的页号为 2，偏移 0xABC。若页表给出页框号 7，则物理地址是 0x7ABC。快表未命中时即使需要额外一次访存，也可能没有缺页。

## 闭卷练习

三个空页框访问 1、2、3、1、4、1，分别跟踪 FIFO 和 LRU 的缺页次数。

<details>
<summary>展开推导与核对要点</summary>

前三次都缺页，第四次命中。FIFO 的调入次序没变，4 换走 1，末次再缺，共 5 次。LRU 刚用过 1，4 换走 2，末次命中，共 4 次。画表时标明命中是否改变次序。

</details>
