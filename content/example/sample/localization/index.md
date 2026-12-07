# 多言語化

## ILocalizePluginとリソースファイルによるローカライズ

このサンプルは、.NETのリソースファイル（`.resx`）を使ってプラグインの表示文字列を管理し、YMM4から通知されたカルチャに応じて参照先を切り替える構成です。

### 1. ILocalizePluginを実装する

YMM4からカルチャを受け取り、生成されたリソースクラスへ設定します。

[SampleLocalizePlugin.cs](`https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Localization/SampleLocalizePlugin.cs`)より引用

```cs
public class SampleLocalizePlugin : ILocalizePlugin
{
    public string Name => Resource.PluginName;

    public void SetCulture(CultureInfo cultureInfo)
    {
        Resource.Culture = cultureInfo;
    }
}
```

- `ILocalizePlugin` を実装すると、YMM4から `SetCulture` が呼び出されます。
- `Resource.Culture` に受け取った `CultureInfo` を設定すると、以後のリソース参照でそのカルチャに対応した値が選択されます。
- `Name` も `Resource.PluginName` を参照するため、プラグイン名自体をローカライズできます。

### 2. 属性の表示名・説明・単位をリソース化する

通常のプロパティだけでなく、YMM4の編集コントロール属性もリソースを参照できます。

[SampleClass.cs](`https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Localization/SampleClass.cs`)より引用

```cs
[Display(
    Name = nameof(Resource.SamplePropertyName),
    Description = nameof(Resource.SamplePropertyDescription),
    ResourceType = typeof(Resource))]
[TextBoxSlider("F0", nameof(Resource.SecUnit), -10, 10,
    ResourceType = typeof(Resource))]
[DefaultValue(0)]
[Range(0, 100)]
public double SampleProperty { get; set; }
```

- `Display` の `Name` と `Description` には、翻訳済み文字列そのものではなく、リソースクラスのプロパティ名を指定します。
- `ResourceType` に `typeof(Resource)` を指定することで、属性側がどのリソース型を参照するかを認識します。
- `TextBoxSlider` の単位も同様にリソース化できるため、数値の後ろに表示する「秒」などをカルチャごとに変更できます。
- `nameof` を使うことで、リソースのプロパティ名を文字列として直接記述せず、名前変更時の追従性を確保しています。

### 3. リソースファイルの役割

`.resx` ファイルにはカルチャごとのキーと翻訳文字列を格納します。ビルド時に生成される `Resource` クラスがそれらをプロパティとして公開し、コード側は `Resource.PluginName` のように参照します。サンプルではリソースファイル自体が翻訳データの管理場所であり、`SampleLocalizePlugin` は現在使用するカルチャを選ぶ役割に限定されています。
