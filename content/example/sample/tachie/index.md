# 立ち絵

立ち絵サンプルは、画像ファイルを使った立ち絵プラグインの構成を示します。キャラクター単位の設定、タイムライン上の立ち絵アイテムの設定、ボイス・表情アイテム側の設定を分けて扱う点が特徴です。

## クラス構成

| クラス | 役割 |
| --- | --- |
| `SampleTachiePlugin` | `ITachiePlugin` を実装し、各種パラメーターと立ち絵ソースを生成します。 |
| `SampleTachieCharacterParameter` | キャラクターに設定する画像フォルダーを保持します。 |
| `SampleTachieItemParameter` | 立ち絵アイテムに設定する画像ファイルを保持します。 |
| `SampleTachieFaceParameter` | ボイス・表情アイテムに設定する画像ファイルを保持します。 |
| `SampleTachieSource` | `ITachieSource` を実装し、選択された画像を描画出力へ接続します。 |

## パラメーターの使い分け

キャラクターパラメーターには画像フォルダー、立ち絵アイテムパラメーターには基本画像、表情パラメーターには表情画像を設定します。表示時には表情パラメーターの画像が指定されていればそちらを優先し、未指定なら立ち絵アイテム側の画像を使用します。

## 描画処理

`SampleTachieSource` は、画像ファイルの変更を検出すると `ImageFileSourceFactory` で画像ソースを作成し、Direct2DのAffineTransform2Dへ入力します。画像の中心を原点に合わせた出力を生成し、口パク量などの情報も受け取る立ち絵ソースの更新インターフェースを示しています。

同じディレクトリには `SampleMultiImageTachieSource` もあり、指定画像に加えて `ファイル名_1`、`ファイル名_2` のような連番画像を読み込み、複数画像を扱う別実装を確認できます。

## 関連コード

- [SampleTachiePlugin.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Tachie/SampleTachiePlugin.cs)
- [Character / Item / Face Parameters](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/Tachie)
- [SampleTachieSource.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Tachie/SampleTachieSource.cs)
- [SampleMultiImageTachieSource.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Tachie/SampleMultiImageTachieSource.cs)
- [上流README](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Tachie/README.md)
