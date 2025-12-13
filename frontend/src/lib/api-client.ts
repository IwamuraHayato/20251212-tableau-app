import type { HealthResponse } from '@/types/api'
import { ApiError } from '@/types/api'

/**
 * バックエンドAPIクライアント
 *
 * FastAPIバックエンドとの通信を担当するクライアントクラス
 * - 環境変数からベースURLを取得
 * - エラーハンドリング (HTTPステータスコードチェック)
 * - JSON形式でのリクエスト/レスポンス
 */
class ApiClient {
  private baseURL: string

  constructor() {
    this.baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
  }

  /**
   * GETリクエスト
   *
   * @param endpoint - APIエンドポイント (例: "/api/v1/health")
   * @returns レスポンスデータ
   * @throws {ApiError} HTTPエラー時
   */
  private async get<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new ApiError(response.status, errorText || response.statusText)
    }

    return response.json()
  }

  /**
   * POSTリクエスト
   *
   * @param endpoint - APIエンドポイント
   * @param data - リクエストボディ
   * @returns レスポンスデータ
   * @throws {ApiError} HTTPエラー時
   */
  private async post<T>(endpoint: string, data: unknown): Promise<T> {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new ApiError(response.status, errorText || response.statusText)
    }

    return response.json()
  }

  /**
   * ヘルスチェックAPI呼び出し
   *
   * バックエンドAPIサーバーの稼働状態を確認します。
   *
   * @returns ヘルスチェックレスポンス
   * @throws {ApiError} API呼び出しエラー時
   *
   * @example
   * const health = await apiClient.healthCheck()
   * console.log(health.status) // "healthy"
   * console.log(health.version) // "0.1.0"
   */
  async healthCheck(): Promise<HealthResponse> {
    return this.get<HealthResponse>('/api/v1/health')
  }
}

/**
 * シングルトンAPIクライアントインスタンス
 *
 * アプリケーション全体で共有するAPIクライアント
 *
 * @example
 * import { apiClient } from '@/lib/api-client'
 *
 * const health = await apiClient.healthCheck()
 */
export const apiClient = new ApiClient()
