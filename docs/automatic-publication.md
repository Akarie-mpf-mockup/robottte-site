# ロボテ公式サイトの自動公開

## 運用

- `main` 宛てのPRでは `Deploy to GitHub Pages / build` が `npm ci` と `npm run build` を実行する。PRからは公開しない。
- `main` へのマージ（push）で同じビルドを実行し、成功した `dist` のみをGitHub Pagesへ自動公開する。
- ビルドには既存のviewer生成と暗号化デモ公開チェックを含む。さらに最終成果物の暗号化チェック、CNAME、トップページの存在を確認する。
- 公開後はデプロイ先URLのHTTP応答を確認する。この確認は内容一致や全ページの動作確認を保証するものではない。
- 再公開は Actions → Deploy to GitHub Pages → Run workflow → `main`。他ブランチでは検証のみ実施する。
- 公開ジョブは同時実行しない。進行中の公開はキャンセルしない。
- 戻す場合は対象変更のrevert PRを作成して `main` にマージする。

## 管理者へのGitHub設定依頼

対象: `Akarie-mpf-mockup/robottte-site`

1. Settings → Pages → Build and deployment の Source を **GitHub Actions** にする（実装前の確認時点では設定済み）。Custom domain **www.robottte.com** と Enforce HTTPS を維持する。DNS変更は不要。
2. Settings → Actions → General で Actions を有効にし、`actions/checkout@v7`、`actions/setup-node@v6`、`actions/upload-pages-artifact@v5`、`actions/deploy-pages@v5` の実行を許可する。組織ポリシー側の制限も確認する。
3. Settings → Environments → `github-pages` の Deployment branches and tags を **Selected branches and tags → main** に制限する。完全自動公開にする場合、この環境の Required reviewers と Wait timer は設定しない（既存の承認方針があれば管理者判断で調整）。
4. Settings → Rules → Rulesets（または Branch protection）で `main` にPR必須・必須ステータスチェック **build** を設定する。PRで一度実行されてからチェックを選択する。可能なら「マージ前にブランチを最新化」を有効にする。レビュー人数や管理者バイパス可否は組織方針に従う。
5. Actionsの既定トークン権限は読み取りのままでよい。公開ジョブだけに `pages: write` と `id-token: write` を指定している。PATや追加Secretsは不要。「GitHub ActionsによるPR作成・承認」の許可も不要。

このPRは設定変更やマージを自動では行わない。管理者が設定し、ユーザーがマージすると公開が始まる。
