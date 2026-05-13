# 智伴同行（MindMate HK）

跨代情緒與安全 AI 守護平台：以廣東話溫情對話、情緒引導與「隱形保鑣」危機偵測，服務長者、小學生及其監護人（香港／黃大仙區試點可擴展）。

## 特色功能（MVP 對齊）

- **溫情對話**：長者模式（語速慢、生活化用語）／學童模式（鼓勵、引導分享校園）；回覆以粵語口語為主（由系統提示詞約束，實際表現依所選 LLM）。
- **隱形保鑣**：對話內容關鍵字掃描（防騙、欺凌／情緒危機）；觸發時優先回傳安全提示，並可寫入 Supabase `crisis_events` 供後續通知管線使用。
- **視覺與語音（規劃中）**：HeyGen Interactive Avatar、Azure／Google 廣東話語音辨識；程式內已留整合點與環境變數說明。
- **部署**：Next.js 建議部署於 [Vercel](https://vercel.com)；資料與 Auth 使用 [Supabase](https://supabase.com)。

## 安裝與執行

### 環境需求

- Node.js 20+（建議與 Vercel 預設一致）
- npm
- Supabase 專案（選用，未設定時對話 API 仍可用，但危機事件不會寫庫）
- LLM API 金鑰擇一：**Anthropic（Claude）** 或 **Google Gemini**

### 安裝

```bash
npm install
```

### 環境變數

複製範本並填入：

```bash
copy .env.example .env.local
```

欄位說明見 [.env.example](.env.example)。

### 本機啟動

```bash
npm run dev
```

瀏覽器開啟 <http://localhost:3000>。

### 建置

```bash
npm run build
npm start
```

## 使用說明

1. 首頁選擇 **長者模式** 或 **學童模式**，於輸入框以文字對話（預設粵語口語情境）。
2. 若觸發防騙或危機關鍵字，介面會顯示 **安全提示**（不一定呼叫 LLM）。
3. 登入（選用）：前往 `/login` 使用 Email Magic Link；登入後可與 `profiles`／`guardian_contacts` 等資料綁定擴充。

## 參數與 API（摘要）

| 端點 | 方法 | 說明 |
|------|------|------|
| `/api/chat` | `POST` | JSON：`{ "mode": "elder" \| "student", "messages": [{ "role": "user"\|"assistant", "content": string }] }`；回傳 `{ reply, safety, crisisLogged? }`。 |

## 架構總覽

- **前端**：Next.js App Router（`src/app`）、聊天介面（`src/components/chat`）。
- **後端**：Route Handlers（`src/app/api/chat` 等）；伺服端呼叫 LLM 與可選 Supabase 寫入。
- **資料庫**：Supabase Postgres；遷移檔於 [supabase/migrations](supabase/migrations)。
- **Edge Functions**：範例 [supabase/functions/send-guardian-alert](supabase/functions/send-guardian-alert)（監護人通知占位，可接 Email／WhatsApp 供應商）。

更細 iOS／PWA／Capacitor 路線見 [docs/ios-pwa-capacitor.md](docs/ios-pwa-capacitor.md)。

## 測試方法

```bash
npm run lint
npm run build
```

手動：於首頁輸入含「匯款」「安全賬戶」等測試防騙；輸入「想死」「同學打我」等測試危機提示（僅測試環境使用，注意使用者心理安全）。

## 版本與變更

- 版本策略：[Semantic Versioning](https://semver.org/)（目前 `0.1.x` 為不穩定 MVP）。
- 變更日誌：[CHANGELOG.md](CHANGELOG.md)。

## 授權與維護

- 授權：見 [LICENSE](LICENSE)（若未加入則以專案根目錄為準）。
- 議題與 PR：請使用 [Conventional Commits](https://www.conventionalcommits.org/) 訊息格式（例如 `feat(chat): …`）。

## 合規提醒

涉及兒童、長者與危機通報之功能，上線前須完成私隱政策、監護人同意、資料保存與 [App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) 對照自查；本倉庫程式僅為技術骨架，不構成法律建議。
