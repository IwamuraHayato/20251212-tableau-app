/**
 * Tableau Embedding API v3 TypeScript型定義
 *
 * Tableau Public CDN経由で読み込まれる<tableau-viz>カスタム要素の型定義
 * @see https://help.tableau.com/current/api/embedding_api/en-us/index.html
 */

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'tableau-viz': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          /**
           * tableau-viz要素の一意な識別子
           */
          id?: string
          /**
           * TableauダッシュボードのURL (必須)
           * 例: https://public.tableau.com/views/WorldIndicators/GDPpercapita
           */
          src: string
          /**
           * ダッシュボードの幅
           * 例: "100%", "1200px"
           */
          width?: string
          /**
           * ダッシュボードの高さ
           * 例: "100%", "800px"
           */
          height?: string
          /**
           * タブを非表示にするか
           */
          'hide-tabs'?: boolean
          /**
           * ツールバーの表示位置
           * - 'top': 上部に表示
           * - 'bottom': 下部に表示
           * - 'hidden': 非表示
           */
          toolbar?: 'top' | 'bottom' | 'hidden'
          /**
           * デバイスレイアウト指定
           * 例: 'default', 'desktop', 'tablet', 'phone'
           */
          device?: 'default' | 'desktop' | 'tablet' | 'phone'
          /**
           * ダッシュボード読み込みエラー時のコールバック
           */
          onError?: () => void
          /**
           * ダッシュボード読み込み完了時のコールバック
           */
          onLoad?: () => void
        },
        HTMLElement
      >
    }
  }
}

export {}
