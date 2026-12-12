---
course: structures
chapter: 06-graph
order: 1
title: 图的遍历与最短路
subtitle: BFS 与 DFS · 最小生成树 · 拓扑排序
minutes: 20
quiz: ds-graph
---

## 解题思路

无权图求最少边数用 BFS，入队就标记。非负权单源最短路用 Dijkstra，每轮选起点到它的暂定距离最小的未定点，尝试经它缩短邻点距离。Prim 则只看接入已选集合的边权。邻接表遍历全图用 $O(V+E)$ 时间。

## 例题推演

无向边 AB=4、AC=1、CB=2、BD=1、CD=5。从 A 出发，定下 C 后 B 从 4 降为 3，D 为 6。定下 B 后 D 降为 4，最短路 A→C→B→D。Kruskal 按边权从小到大选不成环的边，得到 AC、BD、CB。

## 闭卷练习

有向边 A→B、A→C、B→D、C→D，列全部拓扑序。给四条边分别赋时长 3、2、4、1，求最短完工时间。

<details>
<summary>展开推导与核对要点</summary>

先删除唯一入度为 0 的 A，B 与 C 顺序任选，最后为 D。可行序列为 ABCD、ACBD。D 要等两支都完成，最早时刻取最大值 $\max(3+4,2+1)=7$。关键路径为 A→B→D。

</details>
