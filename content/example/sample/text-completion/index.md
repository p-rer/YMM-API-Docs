# テキスト補完

テキスト補完サンプルは、YMM4のセリフ入力に対して続きを提案するプラグインのインターフェースを示します。サンプルの補完処理は固定文字列を返すため、外部AIサービスとの通信処理は含まれていません。

## クラス構成

| クラス | 役割 |
| --- | --- |
| `SampleTextCompletionPlugin` | `ITextCompletionPlugin` を実装し、補完機能の名前・設定画面・非同期処理を提供します。 |

## 補完処理

`ProcessAsync` は、AIへの指示を表す `systemPrompt` と補完対象の `text` を受け取り、補完結果をTaskとして返します。サンプルでは `Task.FromResult("補完結果")` を返すだけですが、このメソッドを実際の生成処理へ置き換えることで、外部モデルやローカルモデルと接続する構成になります。

設定画面は `SettingsView` で提供し、この例では `null` です。APIキーやモデル選択などの設定を必要とする実装では、ここに設定UIを用意することになります。

## 関連コード

- [SampleTextCompletionPlugin.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/TextCompletion/SampleTextCompletionPlugin.cs)
- [上流README](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/TextCompletion/README.md)
