# 考研数学实验室（kaoyan-math-lab）

面向数学一（11408 组合里的 301 数学）的交互式学习站：**高数、线代、概率论** 三门课，每个核心概念配一个能在浏览器里动手的实验室，看完正文做随堂练习，错题自动进入**间隔重复复习**。

技术栈：Astro 5 + TypeScript + KaTeX + Pagefind。课程静态输出，支持离线学习。可选的单用户同步服务使用 Go 与 SQLite。

## Android 版「燕园自习室」

在 [GitHub 发布页](https://github.com/nightgopher/kaoyan-math-lab/releases/latest) 下载 APK。旧版请直接覆盖安装，卸载会清除本机照片和学习记录。右上角的更新图标可以检查应用和题库版本、关闭自动检查，或恢复内置题库。应用更新需在系统界面确认，题库更新会重载当前页面。离线学习无需账号。

`android/app/build.gradle.kts` 中的 `versionCode` 和 `versionName` 对应 APK，`lessonVersion` 独立递增，`minimumReader` 是可读取该版资料的最低应用版本号。发布前在已验证的源码目录执行站点测试和构建。Android 构建需要 JDK 17、Android SDK 35 和已安装的站点依赖。

```bash
cd android
./gradlew app:testDebugUnitTest app:lintDebug app:prepareUpdates -PupdateNotes="本次更新说明"
```

应用版输出到 `app/build/updates/v<版本>/`。只发布资料时，递增 `lessonVersion`，保持应用版本不变，给上面的命令附加 `-PpublishedApk=/绝对路径/上次正式发布的原包.apk`，输出到 `app/build/updates/content-<题库版本>/`。更新包包含整套离线课程、题库和搜索索引。保持旧题目引用和存储结构兼容。个人侧载包沿用原开发机的 Android 调试签名，清单由同一密钥签名，不能把密钥放进仓库，也不能在新机器上用不同签名覆盖旧包。

将对应目录内的 APK、题库 ZIP、两份校验文件和 `update.json` 一起发布为同名的 GitHub 正式 Release，设为 latest。在 `main` 上运行 `gh workflow run pages.yml --ref main` 刷新学习站备用下载源。应用会先访问 GitHub，连接失败时尝试学习站，签名或摘要不匹配会停止更新。

## 个人同步（可选）

在「全年计划 → 数据同步」使用同一份个人同步码。离开学习页面前请先保存，换设备前回到首页查看同步状态。登录后自动核对学习记录，同一条笔记发生冲突时可以选择保留哪份。App 拍照错题需手动备份，恢复只补缺失照片。浏览器能预览照片、导出和导入加密的学习记录。保管好同步码，丢失后服务器无法解密。

开发测试应使用独立数据目录和单独生成的测试码。在 `server/` 运行 `go test ./...` 和 `go build -o /tmp/yanyuan-sync .`。在仓库外新建私有目录，执行 `/tmp/yanyuan-sync -init owner`，再在同一目录运行 `/tmp/yanyuan-sync -owner owner/owner.sha256 -dev-origin http://127.0.0.1:4321`，前端从对应的 127.0.0.1 地址访问。线上仅部署校验文件，切勿提交同步码、数据库或隧道凭据。服务默认仅监听回环地址，systemd 示例在 `server/deploy/`。

数据库快照每天按北京时间 04:20 生成，校验成功后保留最近三份。同盘快照不防整机丢失，需另外保存异地副本。恢复整库前先停止同步服务并保留原数据目录，用通过校验的快照在空目录内重建，勿混用旧 WAL 文件。进度历史保留最近 40 次修改和近 30 天的每日末版，照片单独保存最新备份。

## 本地运行

```bash
npm install
npm run dev        # 开发服务器，挂在 http://localhost:4321/（base 与线上一致；搜索在 dev 下不可用，索引由构建生成）
npm run build      # astro build + pagefind 索引 → dist/
npm run preview    # 预览构建产物
npm test           # 数据完整性测试（node --test）
npm run check      # astro check 类型检查
```

提交前三项都过再动：`npm test && npm run check && npm run build`。

## 站点结构

| 路径 | 内容 |
|---|---|
| `/` | 首页：考试倒计时、备考阶段进度、今日任务（每日五题 + 到期复习数）、三门课进度条 |
| `/daily` | 每日五题：按日期从全题库轮转，同一天人人同题；错题自动进错题本 |
| `/review` | 错题复习：按 1 → 3 → 7 → 15 → 30 天阶梯调度，连续答对五次毕业；支持提前复习 |
| `/course/<id>` | 课程页：考纲章节 + 已上线课时（`calculus` / `linear-algebra` / `probability`） |
| `/lesson/<course>/<chapter>/<lesson>` | 课时页：正文 + 实验室 + 随堂练习 + 完成打卡 |
| `/labs` | 全部实验室聚合页 |
| `/formulas` | 公式速查（构建期 KaTeX 渲染） |
| `/search` | 全站搜索（Pagefind 索引在构建期生成，dev 模式不可用） |

## 源码地图

- `src/data/courses.ts` — 三门课与章节考纲（事实来源）。
- `src/data/quizzes.ts` — 题库（含 `difficulty` 分层）；`src/data/labs.ts` — 实验室注册表；`src/data/site.ts` — 考试日期与三阶段规划。
- `src/content/lessons/<course>/<chapter>/<lesson>.md` — 课时正文，frontmatter 声明归属、题组与实验室。
- `src/components/labs/*.astro` — 八个交互实验室（原生 Canvas，精确计算或真随机蒙特卡洛，无预制动画）。
- `src/lib/progress.ts` — localStorage 进度：课时完成、成绩、**错题本与间隔重复调度**、每日记录、连续天数。
- `src/lib/quiz-engine.ts` — 一题一屏、选项即判的测验引擎，逐题结果回调驱动错题本。
- `src/lib/bank.ts` + `src/lib/tex.ts` — 全量题库构建期渲染，供复习/每日/搜索使用。
- `public/sw.js` + `public/manifest.webmanifest` — PWA 离线缓存（仅生产构建注册）。

## 如何新增内容

1. **课时**：在 `src/content/lessons/` 按三层目录新建 `.md`，frontmatter 的 `course` / `chapter` 必须与 `courses.ts` 的 id 一致；正文公式用 `$...$` / `$$...$$`。
2. **题组**：在 `quizzes.ts` 加一组（可选 `difficulty: 'advanced'`），课时 frontmatter 里 `quiz: <id>` 引用；`answer` 是正确选项下标。
3. **实验室**：新组件放 `src/components/labs/`，在 `labs.ts` 注册 id，并同步 `lesson/[...id].astro` 的组件表、`labs.astro` 的渲染分支和 `test/data.test.mjs` 的 `LAB_IDS`。
4. **调整备考规划**：改 `src/data/site.ts`（考试日期、阶段切点）。

`npm test` 校验目录归属、引用一致性、难度枚举与全部公式的 KaTeX 可渲染性。

**错题引用的稳定性**：错题本以 `${quizId}#${题目下标}` 定位题目，**已上线的题组不要插入或重排已有题目**（追加到末尾安全），否则用户的错题记录会错位。

## 内容边界（诚实声明）

- 已上线 13 个完整课时（高数 7、线代 4、概率 2）、8 个实验室、13 组 65 道题；其余章节只有考纲要点，页面如实标注"讲解建设中"。
- 卷面占比（约 56% / 22% / 22%）为数一官方公布比例；考纲要点按数学一大纲整理，使用前请对照当年考试大纲核对。
- 考试日期与阶段切点为预估（`site.ts`），官方安排公布后更新。
- 未登录时进度只存在本机。清除网站数据或卸载应用前请先确认已完成同步，并手动备份照片。

## 部署

- `dist/` 为纯静态产物，任意静态服务器可用；nginx 注意给 `.mjs` 配 `application/javascript`。
- 站点为 [考研数学实验室](https://math.hwj123hwj.asia/)，[高数一天速成](https://math.hwj123hwj.asia/sprint/) 位于 `/sprint/`。Astro 按域名根路径构建。
- 推送到 `main` 后由 `.github/workflows/pages.yml` 发布。GitHub Pages 的自定义域名为 `math.hwj123hwj.asia`，Cloudflare 上的 `math` CNAME 指向 `nightgopher.github.io`，使用 DNS only。
