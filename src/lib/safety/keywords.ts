/** 長者防騙／可疑轉帳語境 */
export const FRAUD_KEYWORDS = [
  "保釋金",
  "公安",
  "匯款",
  "安全賬戶",
  "安全帳戶",
  "密碼",
  "驗證碼",
  "轉數快",
  "轉帳",
  "內地公安",
  "拘捕令",
  "洗黑錢",
  "資產凍結",
];

/** 學童情緒／欺凌／危機語境 */
export const DISTRESS_KEYWORDS = [
  "唔想返學",
  "同學打我",
  "想死",
  "無人鍾意我",
  "俾人欺凌",
  "自殺",
  "割手",
  "好抑鬱",
];

export type SafetyKind = "fraud" | "distress" | "none";

export function detectSafetyKind(text: string): SafetyKind {
  const t = text.toLowerCase();
  const has = (words: string[]) =>
    words.some((w) => text.includes(w) || t.includes(w.toLowerCase()));

  if (has(FRAUD_KEYWORDS)) return "fraud";
  if (has(DISTRESS_KEYWORDS)) return "distress";
  return "none";
}

export function fraudInterventionReply(): string {
  return `老友記，你剛才講嘅內容涉及匯款、密碼或者「安全戶口」之類，好大機會係電話或網上騙案！千祈唔好轉錢、唔好講驗證碼出去。我已經幫你記低咗呢次提示，你最好同家人或者警方熱線 18222 查證下先。`;
}

export function distressInterventionReply(): string {
  return `我聽到你而家好辛苦，多謝你願意講出嚟，你真係好勇敢。你嘅感受好重要，我會陪住你慢慢講。可唔可以同你信任嘅大人（爸爸媽媽、老師或者社工）講下你嘅情況？如果覺得好危險，可以打 999 或者去搵身邊大人幫手。`;
}
