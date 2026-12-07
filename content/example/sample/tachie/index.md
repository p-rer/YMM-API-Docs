# 立ち絵

## ITachiePluginを使用した立ち絵ソース

このサンプルは、キャラクター・立ち絵アイテム・表情の各設定を分離し、それらを使って画像を切り替える立ち絵プラグインです。標準の単一画像ソースに加え、同じディレクトリにある別実装として、連番画像を合成する `ITachieSource2` の例も確認できます。

### 1. ITachiePluginを実装する

プラグインの登録と、各編集領域に対応するパラメータークラスおよび描画ソースの生成を定義します。

[SampleTachiePlugin.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Tachie/SampleTachiePlugin.cs)より引用

```cs
public class SampleTachiePlugin : ITachiePlugin
{
    public string Name => "サンプル立ち絵プラグイン";

    public ITachieCharacterParameter CreateCharacterParameter()
        => new SampleTachieCharacterParameter();

    public ITachieItemParameter CreateItemParameter()
        => new SampleTachieItemParameter();

    public ITachieFaceParameter CreateFaceParameter()
        => new SampleTachieFaceParameter();

    public ITachieSource CreateTachieSource(IGraphicsDevicesAndContext devices)
        => new SampleTachieSource(devices);
}
```

- `CreateCharacterParameter` はキャラクター編集欄の設定を生成します。
- `CreateItemParameter` はタイムライン上の立ち絵アイテムの設定を生成します。
- `CreateFaceParameter` はボイス・表情アイテム側の設定を生成します。
- `CreateTachieSource` は実際の画像出力を担うソースを生成します。

### 2. 設定を用途別のパラメータークラスに分ける

キャラクターパラメーターには画像フォルダー、立ち絵アイテムパラメーターには通常画像、表情パラメーターには表情画像を設定する定義です。ただし、現行の `SampleTachieSource.Update` は `characterParameter` を参照しておらず、フォルダー設定から画像パスを組み立てる処理は含まれていません。実際の表示画像は、立ち絵アイテムまたは表情アイテムに指定されたファイルから選択されます。

[SampleTachieCharacterParameter.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Tachie/SampleTachieCharacterParameter.cs)より引用

```cs
[Display(Name = "フォルダ", Description = "立ち絵画像を保存しているフォルダ")]
[DirectorySelector]
public string? Directory { get => directory; set => Set(ref directory, value); }
```

[SampleTachieItemParameter.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Tachie/SampleTachieItemParameter.cs)および[SampleTachieFaceParameter.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Tachie/SampleTachieFaceParameter.cs)では、同様に `FileSelectorForTachieParameter` を使って画像ファイルを指定します。設定の役割を分けることで、キャラクター共通の情報と、タイムライン上の個々のアイテム・表情に固有の情報を別々に管理できます。

### 3. ITachieSourceで表示画像を選択する

[SampleTachieSource.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Tachie/SampleTachieSource.cs)より引用

```cs
var ip = itemParameter as SampleTachieItemParameter;
var fp = faceParameter as SampleTachieFaceParameter;

var file = !string.IsNullOrEmpty(fp?.File) ? fp.File : ip?.File;
if (isFirst || this.file != file)
{
    source?.Dispose();
    source = !string.IsNullOrEmpty(file)
        ? ImageFileSourceFactory.Create(devices, file)
        : null;
}
```

- `Update` は立ち絵アイテムと表情アイテムのパラメーターを受け取ります。
- 表情側のファイルが指定されていれば表情画像を優先し、指定されていなければ立ち絵アイテム側の画像を使います。
- ファイルが前回から変化したときだけ、古い画像ソースを破棄して新しい `IImageFileSource` を生成します。
- `ImageFileSourceFactory.Create` を通すことで、画像ファイルの読み込み処理を既存の画像ソース機構へ委譲しています。

生成した画像は `AffineTransform2D` の入力へ設定され、画像の中心が原点になるように平行移動されます。出力画像はエフェクトの `Output` を通してYMM4へ渡されます。

### 4. ITachieSource2で複数画像を扱う

`SampleMultiImageTachieSource` は、指定画像に加えて `ファイル名_1`、`ファイル名_2` のような連番画像を読み込みます。

[SampleMultiImageTachieSource.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Tachie/SampleMultiImageTachieSource.cs)より引用

```cs
for (int i = 0; ; i++)
{
    var dir = System.IO.Path.GetDirectoryName(file);
    if (dir is null)
        break;

    var name = System.IO.Path.GetFileNameWithoutExtension(file);
    var ext = System.IO.Path.GetExtension(file);
    var path = i is 0 ? file : System.IO.Path.Combine(dir, $"{name}_{i}{ext}");

    var source = ImageFileSourceFactory.Create(devices, path);
    if (source is null)
        break;
    sources.Add(source);
}
```

読み込んだ画像は `CommandList` に順番に描画されます。サンプルは `DrawImage` の `CompositeMode.SourceOver` を使って通常のアルファ合成を行い、コメントには `BlendImage` による乗算・オーバーレイの例も示されています。

### 実装の違い

`SampleTachieSource` は選択された1枚の画像を出力し、`SampleMultiImageTachieSource` は複数画像を読み込んで合成した結果を出力します。どちらも画像の読み込みを `ImageFileSourceFactory` に委譲し、Direct2Dの出力をYMM4へ返す構成です。ただし、`SampleTachiePlugin.CreateTachieSource` が実際に返しているのは `SampleTachieSource` です。したがって `SampleMultiImageTachieSource` は、プラグインへ接続済みの動作ではなく、別のソース実装例として掲載されています。
