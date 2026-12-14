# 非公開GCS原稿からロボテ公式記事を定時公開

参考: [talentkeeper-site PR #7](https://github.com/Akarie-mpf-mockup/talentkeeper-site/pull/7)。ロボテは既存のPagesワークフローに定時実行もまとめ、通常公開との競合を防ぐ。

## 原稿を置く場所

非公開バケットに、記事ID単位で次の2ファイルを置く。レビュー用ファイルは公開しない。記事の本文をGitに追加する作業は不要。

```text
gs://mm-nc-2051-robottte-drafts/seo-024/article.md
gs://mm-nc-2051-robottte-drafts/seo-024/metadata.md
gs://mm-nc-2051-robottte-drafts/seo-025/article.md
gs://mm-nc-2051-robottte-drafts/seo-025/metadata.md
```

バケット直下の `seo-数字3桁/` が対象。両方そろったフォルダーだけを認識する。フォルダーIDは公開後に変更しない。公開済み原稿もバケットから消さない。GCS原稿は信頼できる担当者のみがアップロードする。

## 実行と公開枠

- 毎日 `0 0 * * *`（UTC）、日本時間09:00に起動。GitHub Actionsの混雑で起動・ビルド・反映が遅れることがあり、09:00ぴったりの配信保証ではない。
- 定時起動で未登録の完全な原稿をID順に検出し、当日の09:00から1日2本までの空き枠を割り当てる。既存予定を変更しない。1本だけなら1本、0本なら追加なし。
- 予定は本文を含まない [data/scheduled-articles.json](../data/scheduled-articles.json) に保存。既存のGit管理記事（seo-022・seo-023を含む）は再予約しない。初期予定表は空で、タレントキーパーの予定を流用しない。
- `main` pushでの通常デプロイは新規割り当てをせず、保存済み予定とGCSから公開日時を迎えた記事をすべて復元する。未来の原稿は公開ソースにコピーせず、一覧・JSON・詳細URL・サイトマップに含めない。公開済み記事が消えるのを防ぐため、必要原稿の欠落や競合は公開前にエラーにする。
- 障害などで実行を逃した場合、次回は期限を過ぎた枠も復元するため、追いつき時には2本を超えることがある。通常の予定枠は常に1日2本以内。
- 手動実行は Actions → Deploy to GitHub Pages → Run workflow → main。新規記事は次の09:00以降に予約し、既存の期限到来記事は復元する。他ブランチは検証だけ。
- 公開前にビルド・暗号化デモ・出力検証を実行してから予定表だけをmainへコミットする。GitHub標準トークンによるpushは通常、追加ワークフローを起動しない。その同じrunでPagesを公開する。
- 予定のpushが競合・権限不足で失敗した場合は公開を中断する。force pushはしない。再実行時は最新mainを取得する。通常push・定時・手動公開を同一concurrencyで直列化し、進行中公開はキャンセルしない。
- 未公開本文はGitにもPages成果物にも含めず、Runner上に一時取得する。公開済み分もGitには追加せず、GCSから再構築する。

## 管理者に依頼するSecrets

対象リポジトリ: `Akarie-mpf-mockup/robottte-site`。Repository Secrets、または `github-pages` Environment Secrets に登録する。

| Secret名 | 値 |
| --- | --- |
| `GCP_WORKLOAD_IDENTITY_PROVIDER` | ロボテ用GitHub OIDCを許可するWIF providerの完全リソース名 `projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/POOL/providers/PROVIDER` |
| `GCP_SERVICE_ACCOUNT` | このバケットの読み取りを許可されたサービスアカウントのメールアドレス |
| `ROBOTTTE_DRAFTS_GCS_URI` | `gs://mm-nc-2051-robottte-drafts` |

長期サービスアカウント鍵は不要。2026-12-14の確認時点では上記Secretsは未登録。実GCS接続・アップロード・本番公開は未検証。

## Google Cloud側の設定

1. バケットは非公開のまま、Public access preventionとUniform bucket-level accessを利用する。
2. サービスアカウントに対象バケット限定の `roles/storage.objectViewer`（list/get）を付与。書き込み権限は不要。
3. WIF providerでGitHubのOIDCを受け付け、attribute conditionを `assertion.repository == 'Akarie-mpf-mockup/robottte-site' && assertion.ref == 'refs/heads/main'` に制限する。サービスアカウントに、このリポジトリのprincipalSet限定で `roles/iam.workloadIdentityUser` を付与する。
4. `github-pages` Environment使用時のOIDC subjectは `repo:Akarie-mpf-mockup/robottte-site:environment:github-pages`。ブランチ制限は上記ref claimで確認する。タレントキーパーだけを許可した既存provider設定のままではロボテは接続できない。

## GitHub側の設定

1. Pages Sourceは **GitHub Actions**。CNAME **www.robottte.com**、Enforce HTTPS、既存DNSを維持する。
2. Actionsで既存のGitHub公式Actionsに加え `google-github-actions/auth@v2` と `google-github-actions/setup-gcloud@v2` を許可する。
3. `github-pages` 環境はmainのみを許可。無人定時公開に必要なため、Required reviewers・Wait timerは付けない。
4. 公開ジョブには `contents: write`（予定表保存）、`id-token: write`（OIDC）、`pages: write` が必要。PR検証ジョブは読み取り専用で、GCS認証・公開をしない。
5. **重要: mainの保護ルールで予定表のbotコミットを許可すること。** 必須PR/レビュー/チェックがbotの直接pushも禁止している場合、標準GITHUB_TOKENでは保存できず自動公開は停止する。管理者が許可可能な例外を設定するか、許可済み専用GitHub App等へ認証方式を変更してから有効化する。PR必須を無条件に設定するだけでは本運用は成立しない。
6. 人のPRの必須チェックは `build`。このPRのマージ・設定変更はユーザー/管理者が行う。

## 検証

`node --test tests/scheduled-articles.test.mjs` で、2本/日、年越し、二重予約防止、不完全原稿、seo-022/023維持、新Runnerでの復元、実記事ビルドの未来URL/一覧/JSON/サイトマップ非出力、欠落・競合時の停止を検証する。`npm run build` は既存viewer生成と暗号化公開チェックを維持する。
