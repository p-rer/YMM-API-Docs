# 画像読み込み

画像読み込みサンプルは、Windows Imaging Component（WIC）を使って画像ファイルをデコードし、YMM4の描画に利用できるDirect2D Bitmapへ変換します。

## クラス構成

| クラス | 役割 |
| --- | --- |
| `WICImageSourcePlugin` | `IImageFileSourcePlugin` を実装し、画像ファイルからBitmapを生成します。 |

## 読み込み処理

`CreateBitmap` は、YMM4から渡されたグラフィックスコンテキストとファイルパスを受け取ります。WIC Imaging Factoryでファイルを開き、Decoderから先頭フレームを取得した後、32-bit premultiplied BGRA形式へ変換し、`DeviceContext.CreateBitmapFromWicBitmap` でDirect2D Bitmapを生成します。

この例では、画像ソースの生成処理をプラグインクラスが直接担っています。複数形式の画像を扱う場合でも、WICのDecoderとFormatConverterを通じて、描画側が利用する形式へ統一する考え方を確認できます。

## 関連コード

- [WICImageSourcePlugin.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/ImageSource/WICImageSourcePlugin.cs)
- [上流README](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/ImageSource/README.md)
