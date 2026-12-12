---
course: networks
chapter: 06-app
order: 1
title: DNS、HTTP 与应用层
subtitle: 域名解析 · 持久连接 · 邮件协议
minutes: 20
quiz: net-app
---

## 解题思路

浏览器先找域名对应的地址。递归解析器在缓存未命中时可迭代询问根、顶级域和权威服务器。经典 HTTP/1.1 可在一次 TCP 连接上请求多个对象。估算时间时先声明是否并行、是否计入 DNS 和 TLS。

## 例题推演

忽略 DNS、加密和数据发送时间。访问一个 HTML 和同源两张图片，串行非持久连接每个对象各用 1 RTT 建连和 1 RTT 请求，共 6 RTT。持久但非流水方式只建一次连接，共 4 RTT。

## 闭卷练习

若同源图片改为 4 张，解析域名另用 2 RTT，已知 HTML 到达后才知道图片地址。单条持久连接支持流水，至少用多久？

<details>
<summary>展开推导与核对要点</summary>

先用 2 RTT 解析，再用 1 RTT 建连和 1 RTT 取 HTML。随后可连续发出四次图片请求，理想化为再等 1 RTT，共 5 RTT。若禁用流水，四张图就需再等 4 RTT。

</details>
