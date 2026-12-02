# CineCoin Prototype v2 — 首页设计规范

> 画面：首页短剧播放（Home Feed）  
> 界面语言：英文（`lang="en"`）  
> 画幅：手机内容区 `375 × 800`，桌面预览外套金属机身  
> 依据：当前 `index.html` + `prototype_v2/styles.css`  
> 范围：只描述已经做在首页上的界面。剧库、任务中心、PIX 提现、双语切换不在这一屏里。

首页是一张全幅竖屏短剧，奖励和提现入口叠在画面上，不另开信息页。底色是影院黑，可点的主操作用巴西翡翠绿，金币、目标和 Earn 徽章用暖鎏金。现金 `R$` 不出现在余额里，只刻在钱袋和 Earn 徽章的实物金币上。

---

## 1. 画面结构

桌面预览从左到右是手机和评审控制台，间距 `32px`。手机内从上到下五块：

1. **系统状态栏**。时间 `9:41`，右侧信号、Wi-Fi、电池。灵动岛 `108 × 28`，不接收点击。
2. **全幅播放舞台**（`DramaVideoStage`）。海报铺满底栏以上的区域，暗角压住上下，保证白字可读。
3. **左上资产卡**（`WalletHud`）。宽 `264px`、圆角 `18px` 的毛玻璃双层卡：上层是绿钞图标、余额 `4,200`、`Withdraw`；下层是薄荷绿进度条和金色目标 `50,000`。没有「还差多少金币」那一行。
4. **右侧互动栏**（`FeedActionRail`）。`Collect` 钱袋球、点赞 `1.2K`、评论 `86`、WhatsApp `Share`。贴右 `10px`，距底 `162px`，项间距 `14px`。
5. **底部叙事与进度**（`DramaInfoOverlay` + `PlayerScrubberBar`）。居中字幕、左对齐剧名与集数、居中 `Episodes` 胶囊、整行播放进度。
6. **底栏**（`BottomTabBar`）。高 `82px`，五栏：`Home` / `Dramas` / 凸起的 `Earn` / `History` / `Profile`。`Earn` 徽章上探，和进度条错开。

窄屏（`≤ 480px`）去掉金属框、灵动岛、Home 条和右侧控制台，手机铺满视口。`≤ 760px` 时控制台改到手机下方。

---

## 2. 色彩

颜色集中在 `:root`，组件里不再另写一套品牌色。

| Token | 值 | 用在 |
|---|---|---|
| `--cc-bg-canvas` | `#060807` | 页面底 |
| `--cc-bg-screen` | `#080706` | 手机屏幕底 |
| `--cc-bg-hud-pill` | `rgba(14, 19, 17, 0.86)` | 资产卡 |
| `--cc-bg-episodes-pill` | `rgba(12, 16, 15, 0.82)` | Episodes 胶囊 |
| `--cc-bg-dock` | `#070a09` | 底栏 |
| `--cc-border-hud` | `rgba(255, 255, 255, 0.24)` | 资产卡描边 |
| `--cc-border-track` | `rgba(255, 255, 255, 0.18)` | 提现进度槽 |
| `--cc-border-pill` | `rgba(255, 255, 255, 0.34)` | Episodes 描边 |
| `--cc-border-dock` | `rgba(255, 255, 255, 0.14)` | 底栏顶边 |
| `--cc-green-neon` | `#2ce67c` | 余额数字 |
| `--cc-green-tab` | `#1ee386` | 当前 Tab、焦点环 |
| `--cc-sacar-grad` | `#98f9bf → #44de82 52% → #21b85f` | Withdraw 按钮，自上而下 |
| `--cc-sacar-text` | `#052e15` | Withdraw 文字 |
| `--cc-progress-grad` | `#88fbd5 → #42eab4 58% → #22d292` | 提现进度，从左到右 |
| `--cc-whatsapp` | `#25d366` | 分享圆钮 |
| `--cc-like-active` | `#ff4d6d` | 已点赞的心 |
| `--cc-gold-light` | `#ffe47e` | 目标字与飘字高光 |
| `--cc-gold-mid` | `#f7b72b` | Earn 标签、目标字中段 |
| `--cc-gold-deep` | `#c87b0e` | 金币暗部 |
| `--cc-text-primary` | `#ffffff` | 主文字 |
| `--cc-text-secondary` | `rgba(255, 255, 255, 0.9)` | 集数 |
| `--cc-text-muted` | `rgba(255, 255, 255, 0.72)` | 次要说明 |

舞台本身不是纯色块。海报 `drama-heiress.jpg`（`800 × 1067`）用 `object-fit: cover`、`object-position: center 20%` 铺满。上面叠一层上下压暗的线性暗角，中间约 `35%–60%` 留出画面。舞台底色 `#0d0907`。

桌面舞台背景是 `#07080a`，左上极淡的绿、右下极淡的金，再加 `40px` 网格。网格和光晕都在手机外面，不进 App。

Withdraw 和进度条的对比：深绿字 `#052e15` 放在薄荷绿按钮上，白字放在深色卡和海报上。焦点环是 `2px` 的 `#1ee386`，偏移 `2px`。状态不只靠颜色：当前 Tab 还有底部 `24 × 3` 的圆条，已点赞的心会填色。

---

## 3. 字体

两套字体，都不单独用 `system-ui` 当标题。

- 标题与数字：`Plus Jakarta Sans`（600 / 700 / 800），回退 `Inter`，再回退系统无衬线。
- 正文与标签：`Inter`（400 / 500 / 600 / 700），回退系统无衬线。

英文标题可以收字距；这一屏没有中文标题，不要把负字距套到以后的中文文案上。金币和时间用 `tabular-nums`。首页数字是英文千分位：`4,200`、`50,000`，不是 `4.200`。

| 角色 | 现文案 | 字号 | 字重 | 字距 | 行高 | 颜色 |
|---|---|---:|---:|---:|---:|---|
| 余额 | `4,200` | 21px | 800 | `-0.02em` | 1 | `#2ce67c`，带绿晕 |
| 剧名 | `The Billionaire Heiress` | 19.5px | 800 | `-0.02em` | 1.2 | `#ffffff` |
| 领取飘字 | `+150` | 16px | 800 | 0 | — | `#ffe47e` |
| 状态时间 | `9:41` | 14px | 700 | `-0.01em` | 1 | `#ffffff` |
| 字幕 | `You're not his daughter. You never were.` | 14px | 700 | `-0.01em` | 1.4 | `#ffffff`，重阴影 |
| Withdraw | `Withdraw` | 13.5px | 800 | `0.01em` | — | `#052e15` |
| 目标 | `50,000` | 13.5px | 800 | `-0.01em` | 1 | 金渐变字 |
| 集数 | `Episode 3 • Drama` | 12.5px | 500 | 0 | 1.25 | 白 90% |
| Episodes | `Episodes` | 12.5px | 600 | `0.01em` | — | `#ffffff` |
| Earn | `Earn` | 12px | 800 | `0.01em` | 1.1 | `#f7b72b` |
| Collect / 计数 | `Collect`、`1.2K`、`86` | 11.5px | 700 / 600 | `0.01em` / 0 | 1.1 | `#ffffff` |
| 进度时间 | `00:52`、`02:14` | 11.5px | 600 | 0 | 1 | 白 92% |
| 底栏标签 | `Home` 等 | 11px | 600，当前项 700 | 0 | 1.1 | 当前 `#1ee386`，其余白 86% |
| Share | `Share` | 10.5px | 600 | 0 | 1.1 | `#ffffff` |

字幕居中，左右留白避开右侧栏（右 `58px`、左 `10px`）。剧名和集数左对齐，右侧同样让出 `68px`。一行放不下就换行，不截断剧名。

---

## 4. 组件尺寸

间距节奏是 4 的倍数，个别光学对齐用了 `3px`、`6px`、`7px`、`9px`、`14px`。水平安全边距 `--cc-pad-x: 16px`。资产卡左边是 `14px`，为了和状态栏时间对齐。

**手机框**

- 内容区 `375 × 800`，屏幕圆角 `44px`，金属框圆角 `54px`，框垫 `11px`。
- 金属渐变 `#3c4248 → #1d2024 → #101215 → #2f343a`。左侧静音键和音量键，右侧电源键。
- Home 指示条 `126 × 4.5`，距底 `7px`，白 78%。

**资产卡**

- 外框 `264px` 宽，圆角 `18px`，内边距 `8px 10px 9px`，模糊 `14px`。
- 上层间距 `7px`：绿钞图标 `40 × 29`，余额占剩余空间，按钮高 `34px`、左右 `15px`、全圆角。
- 下层与上层之间有 `1px` 白 11% 的分隔，再留 `7px`。进度槽高 `8px`，全圆角，填充右端有 `5px` 白点。目标和进度槽间距 `9px`。
- 卡片在状态栏下方，`padding-top: 52px`。

**Collect**

- 球 `66 × 66`。进度环半径 `30.5`，描边 `3.2`，从 12 点顺时针画，不要再给 SVG 加 `-90deg`。
- 钱袋画布 `58 × 62`，上移 `6px`，给袋口上方的金币留出空间，容器 `overflow: visible`。
- `Collect` 与球的间距是 `margin-top: 8px`。

**底栏与 Earn**

- 底栏高 `82px`，上圆角 `20px`，上移 `6px` 压住舞台底边。五列比例 `1fr 1fr 1.25fr 1fr 1fr`。
- 普通图标盒 `23 × 23`，图标描边约 `2`。
- Earn 徽章 `82 × 82`，`margin-top: -40px` 凸出底栏。徽章内是五张绿色美金扇面，右下角一枚刻着 `R$` 的金币。

**播放条**

- 行高 `28px`。播放和全屏按钮 `30 × 30`。时间最小宽 `34px`。
- 轨道高 `3.5px`，白 30%；已播放纯白；圆点 `12 × 12`。拖动或键盘聚焦时圆点放大到 `1.26`，并加绿色光环。
- Episodes 胶囊高 `36px`，左右 `18px`，图标 `13px`，与文案间距 `7px`。

**右侧控制台（不是 App）**

- 宽 `288px`，圆角 `18px`，深灰玻璃 `rgba(18, 19, 24, 0.94)`。
- 文案保持中文，供评审点占位按钮。这些按钮目前没有弹出层。

---

## 5. 动效

时长都写在 `:root`，改一处即可。动效只表达播放、入账和奖励，不用无关装饰。进入用 ease-out，按压约 `140ms` 缩到 `0.95`。系统开启「减少动态效果」时，循环动画全部停住：美金展开并保持可见，只留一枚静止金币，扫光隐藏。

| Token | 时长 | 行为 |
|---|---|---|
| `--cc-stage-kenburns-duration` | 24s | 海报在 `1.02` 和 `1.09` 之间缓慢推近，暂停时停住 |
| `--cc-withdraw-sheen-duration` | 2.6s | Withdraw 上的斜向高光扫过一次后停住，再循环 |
| `--cc-coin-drop-duration` | 1.3s | 两枚金币错开半个周期落入袋口；袋身每 `0.65s` 承接一次；袋口同时闪光 |
| `--cc-pouch-coin-sheen-duration` | 3.4s | 钱袋中央 `R$` 金币的金属扫光 |
| `--cc-ganhar-cycle-duration` | 4.2s | Earn 徽章一整套编排，见下 |
| Collect 环 | 20s | 脚本按帧推进，不是 CSS 旋转。播放时走，暂停时停。走满一圈只让球亮一下，不加金币 |

Earn 的 `4.2s` 是同一条时间轴：

- 外圈金晕和内圈暖光一起呼吸，在约 `38.5%` 最亮。
- 五张美金从左到右依次弹出，在同一时刻轻轻抬起，再从右到左收回。
- 右下角 `R$` 金币先压一下，再放大、左右晃，然后落回。扫光跟着这次弹起走。
- 两颗四角星在金币弹起时最亮。

点击 `Collect`：球放大到 `1.1` 并泛金光，约 `360ms` 后恢复；余额 `+150`，数字放大到 `1.1` 再回到 `1`（`180ms`）；右侧飘出金色 `+150`，`960ms` 上升后消失。进度条宽度用 `320ms` 过渡。

其他交互：点赞心形 `280ms` 弹出并变成 `#ff4d6d`，计数在 `1.2K` 和 `1,201` 之间切换。字幕切换先用 `120ms` 下沉淡出。干净全屏时，资产卡向上淡出、右侧栏向右淡出、底部信息向下淡出，都是 `220ms`。右上角出现 `Exit`。

---

## 6. 首页状态

这些数字是当前首页的演示初值，不是服务端数据。

- 开场余额 `4,200`，目标 `50,000`。进度条视觉上最低停在 `30%`，避免细条看不清；真实比例约 `8.4%`。入账后按 `max(30%, coins / 50,000)` 画，不超过 `100%`。
- 剧集时长 `02:14`（134 秒），开场停在 `00:52`。播放中每秒走 1 秒，到结尾回到 `00:00`。可拖动，键盘左右键每次 5 秒。
- 字幕按时间轴切换，共 5 句，开场可见句是 `You're not his daughter. You never were.`
- 点舞台空白或底部播放键会暂停。暂停时：海报停住、金币落袋停住、进度环停住，中央出现 `66px` 播放按钮。
- 点赞、评论、分享、Episodes、底栏、Withdraw、控制台按钮都可以点，但除点赞和播放相关控件外，这一屏没有再打开新页面。

首页只显示金币数量。`R$` 是金币上的压印，不是现金余额。控制台提示里仍写着业务汇率 `10.000 moedas = R$ 1,00`，那一行不属于手机界面。

---

## 7. 图标

导航、点赞、评论、播放、全屏、Episodes 用同一套描边图标，线宽约 `1.7–2`，圆角端点。钱袋、绿钞、美金和金币是定制插画，不和描边图标混在同一层级。WhatsApp 是品牌实心字形，放在 `36px` 绿色圆里。不用 emoji 当功能图标。

---

## 8. 组件对照

| `data-component` | 预期组件 | 这一屏实际做什么 |
|---|---|---|
| `SystemStatusBar` | `components/SystemStatusBar.vue` | 展示 `9:41` 与状态图标 |
| `DramaVideoStage` | `components/home/DramaVideoStage.vue` | 海报、播放态、干净全屏 |
| `WalletHud` | `components/home/WalletHud.vue` | `coins`、`goalTarget`、`Withdraw` |
| `CollectRewardOrb` | `components/home/CollectRewardOrb.vue` | 20 秒环、落袋、点击 `+150` |
| `FeedActionRail` | `components/home/FeedActionRail.vue` | 点赞、评论、分享 |
| `DramaInfoOverlay` | `components/home/DramaInfoOverlay.vue` | 字幕、剧名、集数、Episodes |
| `PlayerScrubberBar` | `components/home/PlayerScrubberBar.vue` | 播放、拖动、全屏 |
| `BottomTabBar` | `components/layout/BottomTabBar.vue` | 五个入口，当前是 Home |
| `PrototypeConsole` | `components/dev/PrototypeConsole.vue` | 桌面评审占位，中文 |

可替换文案挂在 `data-slot` 上：`coins`、`withdrawLabel`、`goalTarget`、`collectLabel`、`likesCount`、`commentsCount`、`shareLabel`、`subtitle`、`title`、`episodeMeta`、`episodesBtnLabel`、`currentTime`、`duration`、`ganharLabel`。

---

## 9. 和旧规范的差别

旧稿还在描述葡语界面和另一版布局。当前首页已经换成下面这些，后续改界面以这一份为准：

- 文案是英文：`Withdraw`、`Collect`、`Home`、`Earn`、`History`、`Profile`。数字是 `4,200` / `50,000`。
- 资产区是 `264px` 双层圆角卡，不是 `44px` 高的胶囊，也没有差额说明。
- Withdraw 字色是 `#052e15`，不是白色。进度槽高 `8px`。
- Collect 文案在环的下方 `8px`，环按 20 秒顺时针走，金币是连续落入袋口，不是在袋顶单独上下漂。
- 底栏中心文案是 `Earn`。徽章是五张美金加一枚 `R$` 金币，周期 `4.2s`。
