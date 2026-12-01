# CineCoin Prototype v2 — Home Feed Design Specification (v2)

> Screen: **Início (Home Feed — Short Drama + Coin Monetization HUD)**  
> Target Market: **Brazil (`pt-BR`)**  
> Viewport Baseline: `375 × 800 dp` (Mobile portrait, derived from `499 × 1024 px` reference capture)

---

## 1. Visual Direction & Layout Architecture

The v2 Home Feed merges **full-bleed vertical short-drama playback** with **high-salience reward/withdrawal cues** (CineCoin's core watch-to-earn loop):

1. **Full-Bleed Cinematic Stage (`375 × 722 dp`)**: Warm-dark moody atmospheric backdrop (`#0A0807` vignette with soft amber-gold bokeh highlights) ensuring high contrast for white typography, neon-emerald coin counters, and metallic-gold reward badges.
2. **Top-Left Monetization HUD (`WalletHud`)**: Anchors the user's live coin balance (`4.200`), primary `Sacar` pill CTA, first-payout progress bar (`50.000`), and remaining-coins microcopy (`faltam 45.800 moedas para o 1º saque`).
3. **Right Floating Interaction & Reward Rail (`FeedActionRail`)**: Leads with a circular progress `Coletar` emerald money-pouch widget, followed by Like (`1,2 mil`), Comment (`86`), and WhatsApp Share (`Compartilhar`).
4. **Lower Narrative & Episode Controls (`DramaInfoOverlay` + `PlayerScrubberBar`)**: Centered dialogue subtitle, bold series title (`A Herdeira Bilionária`), episode/genre metadata (`Episódio 3 • Drama`), centered `Episódios` pill button, and full-width playback scrubber (`00:52` / `02:14`).
5. **5-Tab Bottom Dock with Protruding `Ganhar` Medallion (`BottomTabBar`, `78 dp`)**: `Início` (active with bottom emerald indicator), `Dramas`, elevated center `Ganhar` cash-and-coin medallion overlapping the scrubber, `Histórico`, and `Perfil`.

---

## 2. Color System (Design Tokens)

```css
:root {
  /* Canvas & Surfaces */
  --cc-bg-canvas: #060807;
  --cc-bg-screen: #080706;
  --cc-bg-stage-dark: #0b0907;
  --cc-bg-stage-warm: #3b2614;
  --cc-bg-stage-glow: rgba(214, 148, 72, 0.34);
  --cc-bg-hud-pill: rgba(18, 22, 20, 0.86);
  --cc-bg-dock: #070a09;

  /* Borders & Glass */
  --cc-border-hud: rgba(255, 255, 255, 0.36);
  --cc-border-pill: rgba(255, 255, 255, 0.44);
  --cc-border-dock: rgba(255, 255, 255, 0.12);

  /* Brand Emerald & Mint */
  --cc-green-neon: #2ce67c;           /* Balance 4.200 */
  --cc-green-tab: #1ee386;            /* Active Início tab + underline */
  --cc-sacar-grad: linear-gradient(180deg, #82f6b2 0%, #3ed97d 54%, #27be65 100%);
  --cc-progress-grad: linear-gradient(90deg, #74f9cb 0%, #3ce8b0 60%, #27d79a 100%);
  --cc-whatsapp: #25d366;

  /* Metallic Gold (Targets & Rewards) */
  --cc-gold-bright: #ffe074;
  --cc-gold-mid: #f7b72b;             /* 50.000 & Ganhar label */
  --cc-gold-deep: #c97d10;

  /* Typography */
  --cc-text-primary: #ffffff;
  --cc-text-secondary: rgba(255, 255, 255, 0.90);
  --cc-text-muted: rgba(255, 255, 255, 0.72);
}
```

---

## 3. Typography Scale

- **Font Stack**: `'Inter', -apple-system, BlinkMacSystemFont, 'Roboto', 'Segoe UI', sans-serif`
- **Numeric Discipline**: `font-variant-numeric: tabular-nums` on all coin figures (`4.200`, `50.000`, `45.800`) and playback timestamps (`00:52`, `02:14`).

| Element | Sample Copy | Size | Weight | Color / Treatment |
|---|---|---:|---:|---|
| Balance Counter | `4.200` | `22px` | `800` | `#2CE67C` + soft emerald glow |
| Drama Title | `A Herdeira Bilionária` | `19.5px` | `800` | `#FFFFFF`, `-0.02em` tracking |
| Goal Target | `50.000` | `17px` | `800` | Gold gradient (`#FFE074` → `#F5AD24`) |
| Dialogue Subtitle | `Você não é filha dele. Nunca foi.` | `14.5px` | `700` | `#FFFFFF`, crisp caption shadow |
| `Sacar` Button | `Sacar` | `14.5px` | `700` | `#FFFFFF` |
| Status Clock | `9:41` | `13.5px` | `600` | `#FFFFFF` |
| Drama Meta | `Episódio 3 • Drama` | `12.5px` | `500` | `rgba(255, 255, 255, 0.88)` |
| `Episódios` Pill | `Episódios` | `12.5px` | `600` | `#FFFFFF` |
| Gap Microcopy | `faltam 45.800 moedas para o 1º saque` | `11.5px` | `600` | `rgba(255, 255, 255, 0.94)` |
| Right Rail Labels | `Coletar`, `1,2 mil`, `86`, `Compartilhar` | `11px–11.5px` | `600–700` | `#FFFFFF` |
| Scrubber Time | `00:52`, `02:14` | `11.5px` | `500` | `#FFFFFF` |
| Center Tab Label | `Ganhar` | `12px` | `700` | `#F6BA33` |
| Standard Tab Label | `Início`, `Dramas`, `Histórico`, `Perfil` | `11px` | `600–700` | `#1EE386` (active) / `#FFFFFF` |

---

## 4. Spacing, Proportions & Component Geometry

- **Safe Horizontal Padding**: `14px–16px`.
- **Wallet Capsule (`.cc-wallet-pill`)**: `height: 44px`, `border-radius: 999px`, `1.5px` translucent white border; inner `Sacar` button `height: 34px`, `padding: 0 18px`.
- **Goal Progress Bar (`.cc-goal-track`)**: `width: 226px`, `height: 12px`, `border-radius: 999px`, `30%` glowing mint fill (`68px`).
- **`Coletar` Floating Orb (`.cc-collect-widget`)**: `62 × 62px` circular glass container with `3px` SVG progress ring (`~68%` sweep), custom vector emerald `R$` money bag + floating gold coin.
- **Right Rail Spacing**: `right: 10px`, vertical gap `18px` between action items; WhatsApp button `34 × 34px` circle (`#25D366`).
- **`Episódios` Button**: `height: 34px`, `padding: 0 16px`, `border-radius: 999px`, `1px` border `rgba(255,255,255,0.44)`, horizontally centered above the scrubber.
- **Scrubber Row**: `height: 28px`, `3px` track height, `12 × 12px` thumb at `~31%` progress; pause (`||`) + `00:52` on left, `02:14` + fullscreen (`[ ]`) on right.
- **Bottom Tab Bar**: `height: 78px`, 5-column grid; center `Ganhar` medallion `76 × 76px` elevated `-28px` above the bar top edge with golden radial glow; active tab underline `24 × 3px` rounded pill.

---

## 5. Vue 3 / Nuxt Component Mapping

Every visual region in `index.html` is isolated via semantic tags, `data-component`, and editable `data-slot` nodes for clean extraction into Vue / Nuxt SFCs:

| Selector / `data-component` | Target Vue / Nuxt SFC | Key Props & Events |
|---|---|---|
| `[data-component="SystemStatusBar"]` | `components/SystemStatusBar.vue` | `time` |
| `[data-component="WalletHud"]` | `components/home/WalletHud.vue` | `coins`, `goalCoins`, `remainingText`, `@withdraw` |
| `[data-component="DramaVideoStage"]` | `components/home/DramaVideoStage.vue` | `isPlaying`, `subtitle`, `@togglePlay` |
| `[data-component="CollectRewardOrb"]` | `components/home/CollectRewardOrb.vue` | `progress`, `label`, `@collect` |
| `[data-component="FeedActionRail"]` | `components/home/FeedActionRail.vue` | `likes`, `comments`, `liked`, `@like`, `@comment`, `@share` |
| `[data-component="DramaInfoOverlay"]` | `components/home/DramaInfoOverlay.vue` | `title`, `episodeMeta`, `@openEpisodes` |
| `[data-component="PlayerScrubberBar"]` | `components/home/PlayerScrubberBar.vue` | `currentTime`, `duration`, `progress`, `isPlaying`, `@seek`, `@fullscreen` |
| `[data-component="BottomTabBar"]` | `components/layout/BottomTabBar.vue` | `activeTab`, `@selectTab`, `@openGanhar` |
| `[data-component="PrototypeConsole"]` | `components/dev/PrototypeConsole.vue` | Desktop-only right-side review console; Section 1 (`弹框`) holds modal trigger placeholders starting with `新人奖励弹窗` |

