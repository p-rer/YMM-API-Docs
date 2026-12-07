# テキスト補完

## ITextCompletionPluginを使用した補完処理

このサンプルは、セリフ入力などから利用されるテキスト補完プラグインの最小構成を示します。インターフェースが受け取る指示文と入力テキスト、および非同期で補完結果を返す方法を確認できます。

### 1. ITextCompletionPluginを実装する

[SampleTextCompletionPlugin.cs](`https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/TextCompletion/SampleTextCompletionPlugin.cs`)より引用

```cs
public class SampleTextCompletionPlugin : ITextCompletionPlugin
{
    public string Name => "サンプルAIテキスト補完プラグイン";

    public object? SettingsView => null;

    public Task<string> ProcessAsync(string systemPrompt, string text)
    {
        return Task.FromResult("補完結果");
    }
}
```

- `Name` は補完機能の表示名です。
- `SettingsView` は設定画面として表示するオブジェクトを返します。このサンプルでは設定項目がないため `null` です。
- `ProcessAsync` はシステム指示 `systemPrompt` と補完対象 `text` を受け取り、補完後の文字列をTaskとして返します。
- `Task.FromResult` は固定文字列を完了済みTaskとして返すため、非同期メソッドの呼び出し形式を保ったまま、外部処理を行わない例になっています。

### 2. 実際の補完処理へ置き換える箇所

外部の生成AIやローカルモデルと接続する場合、主な実装箇所は `ProcessAsync` です。ここで `systemPrompt` と `text` をモデル側へ渡し、生成されたテキストを戻り値として返します。APIキーやモデル名などの設定が必要なら、`SettingsView` と設定保存処理を追加する構成になります。

このサンプル自体にはHTTP通信、モデル呼び出し、応答の解析は含まれていません。したがって、テキスト補完APIの実装例ではなく、YMM4側が呼び出すプラグインインターフェースの接続例として読む必要があります。
