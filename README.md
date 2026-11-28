# お父さんもひとりの人間 — 公開版ウェブサイト

家庭の中で少数派になってしまうお父さんのための、応援コミュニティWebアプリです。
Muse内の試作（Space）を、一般公開できる形に作り直したものです。

- **Phase 1**：全機能を端末内保存（localStorage / IndexedDB）で実装
- **Phase 2（コード連携済み）**：Supabase の環境変数を設定すると、ログイン（Supabase Auth）とデータ保存が自動で Supabase に切り替わります。環境変数が無ければ Phase 1 のまま単体で動きます。デプロイ手順は下の「Phase 2 デプロイ手順」を見てください。

## Phase 1 で入っているもの

- **デザイン**：水色×グリーンの落ち着いた配色、丸ゴシック「M PLUS Rounded 1c」、漫画のコマ割り風パネル（太枠＋ずらし影、枠は平行）、吹き出し多用のレイアウト
- **マスコット**：ポットくん（水色の線画・電気ポット）をインラインSVGで描画
- **お父さん応援団**：スーツ／エプロン／カジュアル／作業着／子育て（抱っこ紐）の5タイプのデフォルメ全身キャラクター（インラインSVG）
- **冒頭メッセージ**：「頑張っているあなたへ」パネル（平山さんの文面そのまま）＋「お父さんのための、小さな居場所です。」
- **ニックネーム参加**：端末内に保存される簡易ログイン（本名不要）。Supabase 設定時はメール＋パスワード認証＋ニックネームに切り替わる（下記「データの保存場所」）
- **気持ちの投稿**：カテゴリー（日々の気持ち／家庭環境の相談）、音声入力（Web Speech API、対応ブラウザのみ）、広場公開ON/OFF、匿名投稿（「匿名のお父さん」表示）。返信はテンプレートから選ぶAI風メッセージ（外部APIなし）
- **広場**：公開投稿、コメント、「わかる」、絵文字リアクション、「支える」
- **今日の調子**：0〜100スライダー＋言葉チップ、ドーナツゲージ（中央でポットくんがその場歩行ループ：数値が高いと速く、最低帯では汗マーク付きのとぼとぼ歩き）、最低帯では仲間が支える場面、履歴（直近14日の棒グラフ・7日平均・最新一覧）
- **俳句と言葉**：俳句リスト（左右交互・今日の一句ハイライト）と励まし言葉グリッド
- **相談の入口**：家庭環境の相談のみ（離婚相談はなし）。自治体の家庭・子育て相談窓口、児童相談所189、緊急時110番の案内
- **好きだった人に会いにいく**：母・父・子ども・恋人・友人の5カテゴリー。人ごとに写真・動画（IndexedDBに保存）、出身地（47都道府県）と下の名前の登録、出身地の方言とカテゴリーに合わせた口調のひと言（AIが紡ぐ言葉であることを明記）、ひと言の履歴
- **利用規約／プライバシーポリシー**：ページとして収録（文案は `~/workspace/your_files/ofu-app-terms.md` / `ofu-app-privacy.md` が正本）
- **PWA**：`manifest.webmanifest` と Service Worker（アプリシェルのキャッシュ）

### データの保存場所

| データ | Supabase 未設定（Phase 1） | Supabase 設定時（Phase 2） |
|---|---|---|
| 参加方法 | ニックネームのみ（端末内） | メール＋パスワード（Supabase Auth）＋ `profiles` のニックネーム／お父さんタイプ |
| 投稿・コメント・わかる・支える | localStorage（キー `ofu-web-v1`） | `posts` / `comments` / `reactions` / `supports` テーブル（広場は全員に共有） |
| 今日の調子 | localStorage | `conditions` テーブル（ログイン中のみ同期） |
| 会いにいく のプロフィール・ひと言 | localStorage | `beloved_people` / `beloved_messages` テーブル（ログイン中のみ同期） |
| 会いにいく の写真・動画 | IndexedDB（DB `ofu-web-media`） | **まだ端末内（IndexedDB）**。クラウド保存は次のステップ（下記） |

画面は常に localStorage のストアを読み書きし、`src/sync.ts` が差分を Supabase に同期する構造です。Supabase 未設定・未ログイン・通信失敗のときも、端末内でそのまま使えます。

**匿名投稿について**：匿名で投稿すると、DB には表示名「匿名のお父さん」だけが保存され、本人のニックネームは投稿行に書き込まれません。

## 動かし方

```bash
npm install     # 依存関係のインストール
npm run dev     # 開発サーバー（http://localhost:5173）
npm run build   # 本番ビルド（dist/ に出力、tsc の型チェック込み）
npm run preview # ビルド結果の確認
```

## 構成

```
src/
  App.tsx              タブ切り替えのシェル
  store.ts             localStorage ベースの状態管理
  supabase.ts          Supabase クライアント（環境変数が無ければ null）
  auth.ts              Supabase Auth の状態と操作（サインアップ／イン／アウト、プロフィール保存）
  sync.ts              ローカルストア ⇄ Supabase の読み込み・差分同期
  idb.ts               IndexedDB の小さなヘルパー（メディア保存）
  data.ts              テンプレート返信・方言ひと言・俳句・サンプル投稿
  useSpeech.ts         音声入力（Web Speech API）フック
  components/
    PotKun.tsx         ポットくん（歩行アニメーション付き）
    DadIcon.tsx        応援団の5タイプのお父さん
    Panels.tsx         冒頭・参加・応援団パネル
    AuthPanel.tsx      Supabase 設定時のログイン／新規登録／プロフィール設定
    Posts.tsx          投稿フォーム・広場・投稿カード
    ConditionPanel.tsx 今日の調子（ゲージ・支える場面・履歴）
    WordsPanels.tsx    俳句と言葉・相談の入口
    LovedPanel.tsx     好きだった人に会いにいく
    LegalPages.tsx     利用規約・プライバシーポリシー
public/
  manifest.webmanifest / sw.js / icon.svg
supabase/
  schema.sql           テーブル定義＋RLS（スターターポリシー）＋Storage の説明
.env.example           VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY の雛形
```

## Phase 2 デプロイ手順

コード側の Supabase 連携は実装済みです。あとはアカウント側の設定だけです。

### 1. Supabase プロジェクトの準備
1. [Supabase](https://supabase.com) でアカウント作成 → 新規プロジェクト作成（無料枠で開始可）
2. ダッシュボードの **SQL Editor** を開き、`supabase/schema.sql` の内容を全部貼って **Run**
   - テーブル（`profiles` / `posts` / `comments` / `reactions` / `supports` / `conditions` / `beloved_people` / `beloved_messages`）と RLS が作られます
   - ⚠️ RLS は「スターターポリシー」（anon / authenticated に全許可）です。**本番公開前に必ず絞ってください**（方針は schema.sql の冒頭コメント参照）
3. **Storage** で非公開バケット `beloved-media` を作成（Public は OFF）
   - 現段階ではアプリからアップロードしません（写真・動画は端末内 IndexedDB のまま）。メディアのクラウド保存は次のステップで、このバケットを使います
4. **Project Settings → API** で `Project URL` と `anon public` キーを控える
5. （任意）**Authentication → Providers → Email** の "Confirm email" 設定を確認。ON の場合、新規登録時に確認メールが届き、リンクを開くまでログインできません（アプリ側はその案内を表示します）

### 2. Vercel へのデプロイと環境変数
1. [Vercel](https://vercel.com) でアカウント作成（GitHubアカウントでサインアップが簡単）→ このプロジェクトを Import
   - Framework Preset は **Vite**、Build Command は `npm run build`、Output は `dist`（自動判定される想定）
2. **Project Settings → Environment Variables** に登録：
   - `VITE_SUPABASE_URL` … 手順1-4 の Project URL
   - `VITE_SUPABASE_ANON_KEY` … 手順1-4 の anon public キー
3. 再デプロイして反映。環境変数を変えたら必ず再デプロイが必要です
   - ローカル開発では `.env.example` を `.env` にコピーして同じ値を入れます

### 3. カスタムドメイン（otousan-hitori.jp / お名前.com）
1. Vercel の **Project → Settings → Domains** で `otousan-hitori.jp` を追加
2. お名前.com の「ネームサーバー設定」で、Vercel が提示するDNSレコード（A / CNAME）を設定
3. DNS反映を待ち、Vercel 側で HTTPS 証明書が自動発行されることを確認
4. お名前.com から届く登録者情報の認証メールに対応（期限：メール到着から2週間以内）

### 4. 動作確認
- [ ] 新規登録 → （確認メール）→ ログイン → ニックネーム／お父さんタイプ設定
- [ ] 投稿すると広場に共有される（別のブラウザ／シークレットウィンドウでも見える）
- [ ] 匿名投稿が「匿名のお父さん」で表示され、DB の `posts.author_name` に本名・ニックネームが入っていない
- [ ] 調子の記録・会いにいくのプロフィール／ひと言が、再ログイン後に復元される
- [ ] サインアウトすると自分の非公開投稿が見えなくなる

## 残りの作業（Phase 2 の次）

### データ・認証まわり
- [ ] RLS ポリシーを本番用に絞る（自分のデータだけ編集可、公開投稿は全員閲覧可、など）
- [ ] 「会いにいく」の写真・動画を Supabase Storage の非公開バケット `beloved-media` へ（本人のみアクセス可）。本名・写真は公開領域に置かない
- [ ] 広場のリアルタイム更新（現状は読み込み時の取得のみ。他人の新しい投稿は再読み込みで反映）

### 本物のAI返信
- [ ] 投稿への返信・「会いにいく」のひと言を、テンプレートから実AI APIに差し替え（現状はテンプレートのまま）
- [ ] APIキーは Vercel のサーバー側（Serverless Functions / Edge Functions）経由で呼ぶ。フロントエンドにキーを埋め込まない
- [ ] 母のひと言で「お父さん」と呼ばない、カテゴリー別の口調、方言対応のルールをプロンプトに引き継ぐ

### 運営・見守り（モデレーション）
- [ ] 管理画面：投稿・コメントの一覧と削除、通報対応
- [ ] 通報ボタン（投稿・コメントごと）を追加
- [ ] NGワード等の簡易自動チェック（任意）
- [ ] 「死にたい」等の危機的な投稿への対応フロー（削除せず公的相談窓口を案内）を決める

### 公開前の仕上げ
- [ ] 公開用の運営連絡メールアドレスを用意し、利用規約・プライバシーポリシーに記入（制定日も）
- [ ] PWAアイコンのPNG版（192/512）を追加（現状はSVGのみ）
- [ ] スマホ実機での表示・音声入力の確認
