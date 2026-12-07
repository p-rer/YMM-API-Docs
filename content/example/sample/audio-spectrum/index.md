# 音声波形

音声波形サンプルは、音声スペクトラムの値を図形の大きさへ反映する表示プラグインです。音声データの解析結果を、Direct2Dによる描画へ接続する構成を確認できます。

## YMM4上での動作

「サンプル波形」を音声波形として選択すると、音声に応じて大きさが変わる白い四角形が表示されます。サンプルではスペクトラム配列の平均値と、編集可能なサイズを掛け合わせて描画サイズを決めています。

## クラス構成

| クラス | 役割 |
| --- | --- |
| `SampleAudioSpectrumPlugin` | `IAudioSpectrumPlugin` を実装し、波形パラメーターを生成します。 |
| `SampleAudioSpectrumParameter` | `AudioSpectrumParameterBase` を継承し、サイズ設定と描画ソース生成を担います。 |
| `SampleAudioSpectrumSource` | `IAudioSpectrumSource` を実装し、スペクトラムに応じた図形を描画します。 |

## 処理の流れ

1. プラグインクラスが表示名とパラメーター生成処理を提供します。
2. パラメータークラスはアニメーション可能な `Size` を持ち、`CreateShapeSource` で描画クラスを生成します。
3. `Update` に渡されるスペクトラム配列から平均値を求め、`Size` と組み合わせて四角形の大きさを算出します。
4. Direct2DのCommandListに四角形を描画し、その結果を `Output` としてYMM4へ返します。

図形の生成処理は `SampleAudioSpectrumSource` に集約されています。音声に反応する別の表示を作る場合は、スペクトラム値から描画パラメーターを算出する部分と、Direct2Dで描画する部分を変更することになります。

## 関連コード

- [SampleAudioSpectrumPlugin.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/AudioSpectrum/SampleAudioSpectrumPlugin.cs)
- [SampleAudioSpectrumParameter.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/AudioSpectrum/SampleAudioSpectrumParameter.cs)
- [SampleAudioSpectrumSource.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/AudioSpectrum/SampleAudioSpectrumSource.cs)
- [上流README](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/AudioSpectrum/README.md)
