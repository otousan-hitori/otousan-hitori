# PROGRESS — お父さんもひとりの人間 公開版 Phase 1

## 2026-11-28
- [x] プロジェクト雛形作成（Vite + React + TypeScript、依存は最小限）
- [x] npm install 成功
- [x] 基本実装
  - ストア（localStorage `ofu-web-v1`）＋ IndexedDB ヘルパー（メディア保存）
  - ポットくん／応援団5体のインラインSVG（歩行サイクルのCSSアニメーション含む）
  - 冒頭パネル（指定文面どおり）・ニックネーム参加・応援団パネル
  - 投稿フォーム（音声入力・公開/匿名）＋テンプレートAI風返信、広場（コメント/わかる/絵文字/支える）
  - 今日の調子（ゲージ＋歩くポットくん＋支える場面＋14日履歴・7日平均）
  - 俳句と言葉、相談の入口（家庭環境のみ）
  - 会いにいく（5カテゴリー、方言ひと言、写真・動画は IndexedDB）
  - 利用規約・プライバシーポリシーのページ、PWA manifest + Service Worker
- [x] `npm run build` 成功（tsc 型チェック通過、dist 出力確認）
- [x] `vite preview` で index / manifest / sw.js の配信を確認（HTTP 200）
- [x] README.md（Phase 2 チェックリスト：Vercel + Supabase、DNS、AI差し替え、モデレーション）

## 次（Phase 2）
- Vercel / Supabase のアカウント作成（平山さんの操作）
- DNS設定（お名前.com → Vercel）、Supabase Auth/DB/Storage への置き換え
- 実AI API への差し替え、管理画面・通報機能

# PROGRESS — Phase 2（コード連携）

## 2026-11-28
- [x] `@supabase/supabase-js` を追加
- [x] `src/supabase.ts`：`VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` からクライアント生成。未設定なら `supabase = null` / `isSupabaseEnabled = false` で Phase 1 の単体動作を維持
- [x] `supabase/schema.sql`：profiles / posts / comments / reactions / supports / conditions / beloved_people / beloved_messages（アプリのデータモデルどおり）。全テーブル RLS 有効化＋スターターポリシー（anon/authenticated 全許可、冒頭に「本番前に絞ること」の警告コメント）。`beloved-media`（非公開）バケットは SQL コメントで案内
- [x] `src/auth.ts` + `src/components/AuthPanel.tsx`：Supabase 設定時はニックネーム参加をメール＋パスワードのサインアップ／サインインに置き換え。ニックネーム＋お父さんタイプは `profiles` に保存。未設定時は従来のローカル・ニックネーム参加のまま。ヘッダーのボタンは設定時に「サインアウト」になる
- [x] `src/sync.ts`：画面は従来どおりローカルストアを読み書きし、差分を Supabase へ同期
  - 起動時／サインイン時に広場（公開投稿＋自分の投稿、コメント・わかる・絵文字・支えるの集計つき）と、自分の調子・会いにいくプロフィール／ひと言を読み込んで反映
  - 変更時は新規投稿（DBのUUIDに差し替え）・コメント・わかる／絵文字／支えるのトグル・調子の upsert・会いにいくのプロフィール upsert／ひと言 insert を送信
  - 匿名投稿は表示名「匿名のお父さん」でのみ保存（ニックネームは書き込まない）
  - わかる／絵文字／支えるの user_key はログイン中はユーザーID、未ログイン時は端末キー
  - 同期失敗時は console 警告のみで、端末内の動作は継続
- [x] 会いにいくの写真・動画はこのフェーズでは IndexedDB のまま（LovedPanel にコメント、README に明記）。クラウド保存は `beloved-media` バケットで次のステップ
- [x] AI風返信はテンプレートのまま（変更なし）
- [x] `.env.example` を追加
- [x] README 更新（データ保存場所の対応表、Phase 2 デプロイ手順：schema.sql の実行、バケット作成、Vercel 環境変数、カスタムドメイン、動作確認チェック）
- [x] `npm run build` 成功（環境変数なし／ダミー値あり の両方で確認）

## 次（デプロイ＝平山さんの操作＋案内）
- Supabase プロジェクト作成 → schema.sql 実行 → `beloved-media` バケット作成
- GitHub にコードを上げ、Vercel に Import＋環境変数設定
- otousan-hitori.jp を Vercel に接続（お名前.com で DNS）
- その後：RLS を本番用に絞る、メディアのクラウド保存、実AI API、管理画面・通報機能
