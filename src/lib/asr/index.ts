/**
 * 語音轉文字（ASR）整合占位。
 * 建議：Azure Speech（粵語 yue-HK）或 Google Cloud Speech-to-Text。
 * 實作時由 Route Handler 接收音訊二進位或 signed URL，再呼叫供應商 SDK／REST。
 */
export type TranscribeInput = {
  audioBase64?: string;
  mimeType?: string;
  languageCode?: string;
};

export async function transcribePlaceholder(
  _input: TranscribeInput,
): Promise<{ text: string }> {
  return {
    text: "",
  };
}
