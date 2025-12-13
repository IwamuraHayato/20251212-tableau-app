/**
 * バックエンドAPIの型定義
 */

/**
 * ヘルスチェックレスポンス
 */
export interface HealthResponse {
  /**
   * サーバーステータス
   * 例: "healthy"
   */
  status: string
  /**
   * ISO 8601形式のUTC時刻
   * 例: "2024-12-13T12:34:56.789Z"
   */
  timestamp: string
  /**
   * APIバージョン
   * 例: "0.1.0"
   */
  version: string
}

/**
 * APIエラーレスポンス
 */
export interface ApiErrorResponse {
  /**
   * エラーメッセージ
   */
  detail: string
}

/**
 * APIクライアントエラー
 */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message)
    this.name = 'ApiError'
  }
}
