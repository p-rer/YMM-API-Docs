# 音声波形

## IAudioSpectrumPluginを使用した音声スペクトラム描画

このサンプルは、YMM4から渡される音声スペクトラムを使って図形を描画します。プラグイン登録、編集パラメーター、Direct2Dによる描画ソースの3つに分かれています。

### 1. IAudioSpectrumPluginを実装する

音声波形の表示名と、パラメータークラスの生成を定義します。

[SampleAudioSpectrumPlugin.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/AudioSpectrum/SampleAudioSpectrumPlugin.cs)より引用

```cs
public class SampleAudioSpectrumPlugin : IAudioSpectrumPlugin
{
    public bool IsExoShapeSupported => false;
    public bool IsExoMaskSupported => false;
    public string Name => "サンプル波形";

    public IAudioSpectrumParameter CreateAudioSpectrumParameter(SharedDataStore? sharedData)
    {
        return new SampleAudioSpectrumParameter(sharedData);
    }
}
```

- `Name` が音声波形の選択欄に表示されます。
- このサンプルはEXOの図形・マスク出力に対応しないため、両プロパティを `false` にしています。
- `CreateAudioSpectrumParameter` が設定クラスを生成します。

### 2. AudioSpectrumParameterBaseを継承する

表示サイズをアニメーション可能なパラメーターとして定義し、描画ソースを生成します。

[SampleAudioSpectrumParameter.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/AudioSpectrum/SampleAudioSpectrumParameter.cs)より引用

```cs
[Display(Name = "サイズ", Description = "大きさ")]
[AnimationSlider("F0", "px", 0, 100)]
public Animation Size { get; } = new Animation(100, 0, 1000);

public override IAudioSpectrumSource CreateShapeSource(IGraphicsDevicesAndContext devices)
{
    return new SampleAudioSpectrumSource(devices, this);
}

protected override IEnumerable<IAnimatable> GetAnimatables() => [Size];
```

- `Size` は描画サイズの基準値です。アニメーション値として定義されているため、時間に応じて変化させられます。
- `CreateShapeSource` はDirect2D描画を担当する `SampleAudioSpectrumSource` を生成します。
- `GetAnimatables` に `Size` を返し、アニメーション対象として登録します。
- `LoadSharedData` / `SaveSharedData` は、波形種類の切り替え時に設定値を一時保存・復元するための処理です。サンプルでは `Animation.CopyFrom` で値を複製しています。

### 3. IAudioSpectrumSourceでスペクトラムを描画する

描画処理は `Update` に集約されています。

[SampleAudioSpectrumSource.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/AudioSpectrum/SampleAudioSpectrumSource.cs)より引用

```cs
public void Update(TimelineItemSourceDescription desc, float[] spectrum)
{
    var frame = desc.ItemPosition.Frame;
    var length = desc.ItemDuration.Frame;
    var fps = desc.FPS;

    var size = (float)item.Size.GetValue(frame, length, fps);
    var value = (float)spectrum.Average();
    var actualSize = value * size / 100;

    if (output != null && this.actualSize == size)
        return;

    var dc = devices.DeviceContext;

    output?.Dispose();
    output = dc.CreateCommandList();

    dc.Target = output;
    dc.BeginDraw();
    dc.Clear(null);

    dc.FillRectangle(new Rect(-actualSize / 2, -actualSize / 2, actualSize, actualSize), brush);

    dc.EndDraw();
    dc.Target = null;
    output.Close();

    this.actualSize = actualSize;
}
```

- `desc` から現在フレーム、アイテム長、FPSを取得し、`Size.GetValue` で現在時刻の設定値を評価します。
- `spectrum.Average()` は受け取ったスペクトラム配列の平均値を求めます。このサンプルは周波数帯ごとの形状を描くのではなく、配列全体の平均を単一の大きさへ集約します。
- `actualSize` が最終的な四角形の一辺の長さです。

描画部分は次のとおりです。

```cs
dc.Target = output;
dc.BeginDraw();
dc.Clear(null);
dc.FillRectangle(
    new Rect(-actualSize / 2, -actualSize / 2, actualSize, actualSize),
    brush);
dc.EndDraw();
dc.Target = null;
output.Close();
```

`CommandList` を描画ターゲットに設定し、中央を原点とする四角形をブラシで塗りつぶしています。描画後に `Target` を `null` に戻し、`Close` でCommandListを確定してから `Output` として返します。

### 4. Direct2Dリソースの管理

コンストラクターでは白い `SolidColorBrush` を一度生成し、各更新で使い回します。再描画時には古いCommandListを破棄し、新しいものを作成します。 `Dispose` ではCommandListとブラシを破棄します。

なお、キャッシュ判定は `this.actualSize == size` となっていますが、保存している値は `actualSize` です。比較対象と保存対象の尺度が一致していないため、意図した再描画省略になっているかはコード上確認が必要です。また、スペクトラム平均値の変化もキャッシュ判定には含まれていません。

### 処理全体の関係

YMM4から渡される `spectrum` と編集値 `Size` を描画寸法へ変換し、Direct2DのCommandListに出力する構成です。スペクトラムを棒グラフや円形表示へ変更する場合は、`Update` 内のスペクトラム解析と描画部分が主な変更対象になります。
