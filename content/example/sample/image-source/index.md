# 画像読み込み

## WICを使用した画像ファイルの読み込み

このサンプルは、Windows Imaging Component（WIC）で画像をデコードし、YMM4の描画パイプラインで使用できるDirect2D Bitmapへ変換します。

### 1. IImageFileSourcePluginを実装する

画像ファイルの読み込み処理は `CreateBitmap` に実装されています。

[WICImageSourcePlugin.cs](`https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/ImageSource/WICImageSourcePlugin.cs`)より引用

```cs
public class WICImageSourcePlugin : IImageFileSourcePlugin
{
    public string Name => "サンプル画像読み込みプラグイン";

    public ID2D1Bitmap? CreateBitmap(IGraphicsDevicesAndContext devices, string filePath)
    {
        try
        {
            using var factory = new IWICImagingFactory();
            using var stream = new FileStream(filePath, FileMode.Open, FileAccess.Read);
            using var wicStream = factory.CreateStream(stream);
            using var decoder = factory.CreateDecoderFromStream(wicStream);
            using var decodedFrame = decoder.GetFrame(0);
            using var converter = factory.CreateFormatConverter();

            converter.Initialize(decodedFrame, PixelFormat.Format32bppPBGRA,
                BitmapDitherType.None, null, 0, BitmapPaletteType.Custom);

            return devices.DeviceContext.CreateBitmapFromWicBitmap(converter, null);
        }
        catch
        {
            return null;
        }
    }
}
```

- `IImageFileSourcePlugin` の `CreateBitmap` が、YMM4から画像パスと描画デバイスを受け取る入口です。
- `IWICImagingFactory` はWICの各種デコーダーや変換器を生成するFactoryです。
- `CreateStream` と `CreateDecoderFromStream` でファイルを開き、`GetFrame(0)` で先頭フレームを取得します。このコードはアニメーション画像の全フレームを扱わず、先頭フレームのみを対象にしています。
- `CreateFormatConverter` は画像形式を `Format32bppPBGRA` へ変換します。PBGRAはアルファ値を乗算済みのBGRA形式です。
- 最後に `CreateBitmapFromWicBitmap` でWICの画像をDirect2D Bitmapへ変換し、YMM4側へ返します。

### 2. WICとDirect2Dの境界

WICは画像ファイルの形式解析・デコードを担当し、Direct2Dはデコード済み画像を描画リソースとして扱います。このサンプルでは、WICのDecoderやConverterをメソッド内で使用し終えた後も、生成したDirect2D Bitmapは呼び出し元へ返して利用できる構成です。

### 3. 読み込み失敗時の扱い

例外が発生した場合は `null` を返します。したがって、未対応形式や破損ファイルなどの失敗理由は、この実装だけでは呼び出し元に伝わりません。独自実装でエラー表示やログ記録を行う場合は、例外処理の方針を別途設計することになります。
