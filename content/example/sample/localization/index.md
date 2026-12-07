# 多言語化

多言語化サンプルは、.NETのリソースファイル（`.resx`）と `ILocalizePlugin` を利用して、プラグインの表示文字列や編集項目をカルチャに応じて切り替える方法を示します。

## クラス構成

| クラス・要素 | 役割 |
| --- | --- |
| `SampleLocalizePlugin` | `ILocalizePlugin` を実装し、YMM4から通知されたカルチャをリソースへ反映します。 |
| `Resource` | `.resx` から生成されるリソースクラスです。翻訳文字列をプロパティとして参照します。 |
| `SampleClass` | 属性の表示名・説明・単位にリソースを指定する例です。 |

## カルチャの切り替え

YMM4は起動時などに `SetCulture` を呼び出します。サンプルでは受け取った `CultureInfo` を `Resource.Culture` に設定し、以降のリソース参照に反映します。プラグイン名も `Resource.PluginName` から取得するため、プラグインの表示名を含めて多言語化できます。

## 属性の文字列を多言語化する

通常の文字列プロパティでは `Resource.Name` のようにリソースを参照します。`Display` や編集コントロール属性では、リソースキーを `nameof(Resource.SamplePropertyName)` の形式で指定し、`ResourceType = typeof(Resource)` を設定します。これにより、表示名・説明・単位などを同じ仕組みで切り替えられます。

## 関連コード

- [SampleLocalizePlugin.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Localization/SampleLocalizePlugin.cs)
- [SampleClass.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Localization/SampleClass.cs)
- [Localizationディレクトリ](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/Localization)
- [上流README](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Localization/README.md)
