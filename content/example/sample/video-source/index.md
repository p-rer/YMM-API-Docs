# 動画読み込み

## IVideoFileSourcePluginを使用した動画ソース

このサンプルは、ファイルパスに応じて独自の動画ソースを生成する仕組みを示します。動画デコーダーは実装されておらず、指定されたサイズの空Bitmapを1秒間出力する例です。

### 1. IVideoFileSourcePluginを実装する

[SampleVideoSourcePlugin.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/VideoSource/SampleVideoSourcePlugin.cs)より引用

```cs
public class SampleVideoSourcePlugin : IVideoFileSourcePlugin
{
    public string Name => "サンプル動画読み込みプラグイン";

    public IVideoFileSource? CreateVideoFileSource(
        IGraphicsDevicesAndContext devices, string filePath)
    {
        if (Path.GetFileName(filePath) is "fhd.txt")
            return new SampleVideoSource(devices, 1920, 1080);
        return null;
    }
}
```

`CreateVideoFileSource` はファイルパスを判定し、対象ファイルなら `SampleVideoSource` を返します。この例ではファイル名が `fhd.txt` の場合に、フルHD相当の1920×1080を指定しています。

### 2. IVideoFileSourceを実装する

動画ソースは再生時間、描画出力、時間に応じた更新、EXO出力用のフレーム番号を提供します。

[SampleVideoSource.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/VideoSource/SampleVideoSource.cs)より引用

```cs
public TimeSpan Duration => TimeSpan.FromSeconds(1);
public ID2D1Image Output => output;

public SampleVideoSource(IGraphicsDevicesAndContext devices, int width, int height)
{
    bitmap = devices.DeviceContext.CreateEmptyBitmap(width, height);
    transformEffect = new Vortice.Direct2D1.Effects.AffineTransform2D(devices.DeviceContext);
    transformEffect.SetInput(0, bitmap, true);
    transformEffect.TransformMatrix =
        Matrix3x2.CreateTranslation(-bitmap.Size.Width / 2, -bitmap.Size.Height / 2);
    output = transformEffect.Output;
}
```

- `Duration` はソースの長さを1秒として返します。
- `CreateEmptyBitmap` で指定サイズの空Bitmapを作成します。
- `AffineTransform2D` にBitmapを入力し、画像の中心が原点に来るように平行移動します。
- `Output` は変換エフェクトの出力画像です。エフェクトから取得したOutputも独立したCOMリソースとして破棄する必要があるため、`Dispose` で明示的に解放しています。

### 3. フレーム更新とフレーム番号

```cs
public void Update(TimeSpan time)
{
}

public int GetFrameIndex(TimeSpan time)
{
    return 0;
}
```

このサンプルでは映像が静止した空Bitmapであるため、`Update` は空実装であり、どの時刻でも `GetFrameIndex` は0を返します。動画ファイルを実際にデコードする場合は、`Update` で指定時刻に対応するフレームを取得して出力へ反映し、`GetFrameIndex` でEXO出力側が参照するフレーム番号を返す構成になります。

### リソースの解放

`Dispose` では `Output`、AffineTransform2Dの入力を解除した後にエフェクト本体とBitmapを破棄します。Direct2DのEffectが保持する入力画像との参照関係を解除してから、入力側のBitmapを解放する点がこのサンプルのリソース管理上の要点です。
