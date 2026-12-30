# Nobel Prize Timeline

[公開中の年表](https://mazeltov7.com/playground/nobel-timeline/) と解説は、同じ `prizes.json` を使います。年表はあらかじめ HTML に書き出しているため、JavaScript を無効にしても受賞者、業績、公式サイトへのリンクが残ります。

## 原稿を更新する

1. `prizes.json` で該当する年・部門の項目を編集します。受賞者と業績は公式の発表に照らし合わせます。
2. `question` に見出しとなる問いを、`lead` と `sections` の2段落に合計300〜500字の本文を入れます。見出しは字数に含めません。
3. 公式の受賞ページと発表資料（文学賞は作家紹介・書誌）のリンクは年と部門から生成されます。追加資料は `reference` にリンク名とURLを入れ、文学賞では紹介した本の書誌や作品紹介を指定します。公開前にリンク先を確認します。
4. このディレクトリで次のコマンドを実行し、変更した JSON と生成した HTML を一緒にコミットします。外部パッケージは不要です。

```sh
node render.mjs
node --test timeline.test.mjs
```

年度を追加する場合は、最新年の6件を既存の順番で先頭に追加します。年表ページの対象年と件数、Playground 一覧の紹介文、サイトマップの更新日も見直します。

## 表示を確認する

リポジトリのルートから `python3 -m http.server 8889` を実行し、[年表](http://localhost:8889/playground/nobel-timeline/) を開きます。解説のURLは `?prize=年-部門` です。例えば [2026年化学賞](http://localhost:8889/playground/nobel-timeline/?prize=2026-chemistry) を直接開いた場合、閉じるとその賞のある位置に戻ります。年表から開いた場合、同じ年の別の賞へ進んでも、閉じる操作やブラウザの「戻る」で最初に選んだ行に戻ります。
