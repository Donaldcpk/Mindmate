/**
 * HeyGen Interactive Avatar 占位。
 * 參考官方 Interactive Avatar API：建立 session、訂閱語音／文字驅動口型。
 * 環境變數：HEYGEN_API_KEY
 */
export type AvatarSessionConfig = {
  avatarId?: string;
  voiceId?: string;
};

export function isHeyGenConfigured(): boolean {
  return Boolean(process.env.HEYGEN_API_KEY?.trim());
}

export async function createAvatarSessionPlaceholder(
  _config: AvatarSessionConfig,
): Promise<{ sessionUrl: string | null }> {
  return { sessionUrl: null };
}
