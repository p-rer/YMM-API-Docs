# 動画読み込み

動画読み込みサンプルは、独自の動画ソースをYMM4へ提供するための基本構造を示します。サンプルでは実際の動画ファイルをデコードせず、指定されたファイル名に対して透明な映像ソースを生成します。

## クラス構成

| クラス | 役割 |
| --- | --- |
| `SampleVideoSourcePlugin` | `IVideoFileSourcePlugin` を実装し、対象ファイルに対応する動画ソースを生成します。 |
| `SampleVideoSource` | `IVideoFileSource` を実装し、動画の長さ・描画出力・フレーム位置を提供します。 |

## 処理の流れ

1. `CreateVideoFileSource` がファイルパスを受け取り、ファイル名が `fhd.txt` である場合に動画ソースを生成します。
2. `SampleVideoSource` は1920×1080の空Bitmapを作成し、AffineTransform2Dを通して出力画像を用意します。
3. `Update` は指定時刻に応じた映像更新を行うためのメソッドですが、このサンプルでは処理は空です。
4. `GetFrameIndex` はEXO出力時に参照するフレーム番号を返します。この例では常に0です。

この構成から、ファイル形式の判定・ソースの生成と、時間に応じたフレームの供給を分離して実装することが分かります。

## 関連コード

- [SampleVideoSourcePlugin.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/VideoSource/SampleVideoSourcePlugin.cs)
- [SampleVideoSource.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/VideoSource/SampleVideoSource.cs)
- [上流README](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/VideoSource/README.md)
