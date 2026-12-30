# /darnit

[English](README.md)

**先に考えさせてくるAIツール。**

<img src="assets/darnit-brain-miso-soup.png" alt="脳みそ入りの味噌汁を持つdarnit" width="360">

darnitは、何でも間違えるAIエージェントです。Claude Codeで質問すると、まずdarnitが自信満々に
間違えます。あなたがツッコむと、脳みそが1個もらえます。そのあとで、本当の答えが出ます。

```
> /darnit ループが2回動くのはなぜ

darnit: 1回目は自信がなかったから。

あなたの番。この関数は、どこから呼ばれていますか？
予想してみて。わからなければ「スキップ」

> あ、読み込み時とクリック時の両方で呼んでる

darnit: だから、そう言った。

🧠 脳みそ +1（あなたの。合計：1個）

正解。4行目で一度呼ばれ、19行目のクリック処理の中でもう一度呼ばれています……
```

## インストール

```
claude plugin marketplace add CamilleSCampbell/darnit-skill
claude plugin install darnit@darnit
```

Claude Codeを起動して、`/darnit` のあとに質問を書いてください。日本語で聞けば、日本語で間違えます。

## darnitのルール

- **予想するだけで脳みそがもらえます。** 外れても大丈夫。減ることはありません。
- **コードには触れません。** darnitが答えている間は、ファイルの編集もコマンドの実行もできません。
- **最後の答えは本物です。** 答えるのは、いつものClaudeです。予想が外れていれば、そう伝えます。
- **まじめな話には出てきません。** 健康、安全、本番環境の障害などでは、普通に答えます。
- **「スキップ」** と言えば、すぐに答えが出ます。

## 必要なもの

アカウントもサーバーも不要で、トラッキングもありません。中身は[テキストファイル1つ](skills/darnit/SKILL.md)だけ。
いつも使っているClaudeで動きます。

## 日本語のツッコミ募集中

作者は日本語が話せません。不自然な日本語や、もっと面白いボケがあれば、
[Issue](https://github.com/CamilleSCampbell/darnit-skill/issues)でツッコんでください。

## ライセンス

コードは[MIT](LICENSE)です。darnitの名前、キャラクター、イラストは含まれません。

---

[darnit.ai](https://darnit.ai) 制作。パロディであり、Anthropicとは関係ありません。
