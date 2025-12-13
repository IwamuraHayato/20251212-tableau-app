'use client'

import { useState, useEffect } from 'react'

interface TableauDashboardProps {
  /**
   * TableauダッシュボードのURL
   * 例: https://public.tableau.com/views/WorldIndicators/GDPpercapita
   */
  dashboardUrl: string
  /**
   * ダッシュボードの高さ (デフォルト: 100vh)
   */
  height?: string
  /**
   * ダッシュボードの幅 (デフォルト: 100%)
   */
  width?: string
  /**
   * ツールバーの表示位置 (デフォルト: bottom)
   */
  toolbar?: 'top' | 'bottom' | 'hidden'
}

/**
 * Tableauダッシュボード表示コンポーネント
 *
 * Tableau Embedding API v3を使用してダッシュボードを埋め込み表示します。
 * - エラーハンドリング: 読み込み失敗時にエラーメッセージと再読込ボタンを表示
 * - ローディング状態: ダッシュボード読み込み中のスピナー表示
 * - レスポンシブ対応: 幅・高さをpropsで柔軟に指定可能
 *
 * @example
 * <TableauDashboard
 *   dashboardUrl="https://public.tableau.com/views/WorldIndicators/GDPpercapita"
 *   height="800px"
 *   toolbar="bottom"
 * />
 */
export function TableauDashboard({
  dashboardUrl,
  height = '100vh',
  width = '100%',
  toolbar = 'bottom',
}: TableauDashboardProps) {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isMounted, setIsMounted] = useState(false)

  // クライアントサイドでのみレンダリングするためのフラグ
  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Tableau vizのイベントリスナー設定
  useEffect(() => {
    if (!isMounted) return

    const viz = document.getElementById('tableauViz')
    if (!viz) return

    const handleVizLoad = () => {
      setIsLoading(false)
      setError(null)
    }

    const handleVizError = () => {
      setError('Tableauダッシュボードの読み込みに失敗しました')
      setIsLoading(false)
    }

    // Tableau Web Componentのイベントリスナーを追加
    viz.addEventListener('firstinteractive', handleVizLoad)
    viz.addEventListener('error', handleVizError)

    // タイムアウト: 10秒経過してもロードイベントが来ない場合は強制的にローディングを解除
    const timeout = setTimeout(() => {
      if (isLoading) {
        setIsLoading(false)
      }
    }, 10000)

    return () => {
      viz.removeEventListener('firstinteractive', handleVizLoad)
      viz.removeEventListener('error', handleVizError)
      clearTimeout(timeout)
    }
  }, [isMounted, isLoading])

  /**
   * ページリロードによる再読込処理
   */
  const handleReload = () => {
    setError(null)
    setIsLoading(true)
    window.location.reload()
  }

  // SSR時は空のdivを返し、クライアントサイドでマウント後に実際のコンテンツを表示
  if (!isMounted) {
    return (
      <div className="w-full" style={{ height }}>
        <div className="flex items-center justify-center h-full bg-gray-50">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
            <p className="mt-2 text-sm text-gray-600">読み込み中...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full" style={{ height }}>
      {error ? (
        <div className="flex flex-col items-center justify-center h-full gap-4 bg-gray-50">
          <div className="text-center">
            <svg
              className="mx-auto h-12 w-12 text-red-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <h3 className="mt-2 text-lg font-medium text-gray-900">読み込みエラー</h3>
            <p className="mt-1 text-sm text-gray-500">{error}</p>
          </div>
          <button
            onClick={handleReload}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
          >
            再読込
          </button>
        </div>
      ) : (
        <>
          {isLoading && (
            <div className="flex items-center justify-center h-full bg-gray-50">
              <div className="text-center">
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
                <p className="mt-2 text-sm text-gray-600">ダッシュボードを読み込み中...</p>
              </div>
            </div>
          )}
          {/* @ts-expect-error Tableau Web Component カスタム要素 */}
          <tableau-viz
            id="tableauViz"
            src={dashboardUrl}
            width={width}
            height={height}
            hide-tabs
            toolbar={toolbar}
          />
        </>
      )}
    </div>
  )
}
