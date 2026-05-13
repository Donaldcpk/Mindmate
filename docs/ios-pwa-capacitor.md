# iOS 優先：PWA、Capacitor 與 TestFlight

本專案現階段為 **Next.js Web**；依「僅聚焦 iOS」策略，建議路線如下。

## 1. PWA（最快驗證）

- 已提供 `public/manifest.webmanifest` 與 `layout` 內 `appleWebApp`／`themeColor` metadata。
- 使用 Safari「加入主畫面」即可近似 App 啟動體驗。
- 限制：推送、背景錄音等能力仍受 iOS Safari 政策約束，需逐項對照 [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/) 與審核指南。

## 2. Capacitor（封裝上架 TestFlight）

1. 在專案根目錄安裝 `@capacitor/core`、`@capacitor/cli`、`@capacitor/ios`（另開分支執行，避免破壞現有 Web 建置）。
2. `npx cap init` 指向 `out` 或靜態輸出目錄（若改為 `output: export`）或將 `next start` 改為內嵌 WebView 載入 **已部署之 HTTPS 網址**（常見於 MVP）。
3. 開啟 Xcode workspace，設定 Bundle ID、Signing、隱私權描述字串（麥克風、相機若使用 HeyGen／錄音）。
4. **TestFlight**：內測 25 人 → 穩定後再考慮外測與 App Store 審核。

## 3. Android

依產品策略暫緩；Capacitor 預設可產生 Android 專案，請勿在 MVP 階段發佈至 Google Play，以降低法遵與維運面積。

## 4. 合規檢查清單（摘）

- 兒童／長者資料、危機通報：須有清楚同意與隱私政策，實際行為須與 App Store 元資料一致。
- 麥克風／通訊：說明蒐集目的與保存期間；危機關鍵字觸發監護人通知前，務必完成法務與產品流程審閱。
