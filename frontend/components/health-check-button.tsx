'use client'

import { useState } from 'react'
import { apiClient } from '@/lib/api-client'
import type { HealthResponse } from '@/types/api'
import { ApiError } from '@/types/api'

/**
 * APIヘルスチェックボタンコンポーネント
 *
 * バックエンドAPIのヘルスチェックエンドポイントを呼び出し、
 * 結果を表示するインタラクティブなボタンコンポーネント
 *
 * 機能:
 * - ヘルスチェックAPI呼び出し
 * - ローディング状態表示
 * - 成功/エラーメッセージ表示
 * - レスポンスデータの詳細表示
 */
export function HealthCheckButton() {
  const [isLoading, setIsLoading] = useState(false)
  const [healthData, setHealthData] = useState<HealthResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  /**
   * ヘルスチェックAPI呼び出し処理
   */
  const handleHealthCheck = async () => {
    setIsLoading(true)
    setError(null)
    setHealthData(null)

    try {
      const data = await apiClient.healthCheck()
      setHealthData(data)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(`API Error (${err.status}): ${err.message}`)
      } else if (err instanceof Error) {
        setError(`Error: ${err.message}`)
      } else {
        setError('Unknown error occurred')
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <button
        onClick={handleHealthCheck}
        disabled={isLoading}
        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
      >
        {isLoading ? (
          <>
            <div className="inline-block h-4 w-4 mr-2 animate-spin rounded-full border-2 border-solid border-white border-r-transparent"></div>
            チェック中...
          </>
        ) : (
          'APIヘルスチェック'
        )}
      </button>

      {/* 成功メッセージ */}
      {healthData && (
        <div className="rounded-md bg-green-50 p-4 border border-green-200">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg
                className="h-5 w-5 text-green-400"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-green-800">APIサーバー正常稼働中</h3>
              <div className="mt-2 text-sm text-green-700">
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    <span className="font-medium">ステータス:</span> {healthData.status}
                  </li>
                  <li>
                    <span className="font-medium">バージョン:</span> {healthData.version}
                  </li>
                  <li>
                    <span className="font-medium">タイムスタンプ:</span>{' '}
                    {new Date(healthData.timestamp).toLocaleString('ja-JP')}
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* エラーメッセージ */}
      {error && (
        <div className="rounded-md bg-red-50 p-4 border border-red-200">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg
                className="h-5 w-5 text-red-400"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">APIサーバー接続エラー</h3>
              <div className="mt-2 text-sm text-red-700">
                <p>{error}</p>
                <p className="mt-1">
                  バックエンドサーバーが起動しているか確認してください (http://localhost:8000)
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
