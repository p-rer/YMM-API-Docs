# 音声エフェクト

音声エフェクトのサンプルは、音声アイテムに適用する音量調整を実装しています。設定値を保持するエフェクトクラスと、音声サンプル列を加工するプロセッサーを分離した構成です。

## YMM4上での動作

音声エフェクト一覧に「サンプル音声エフェクト」が追加され、アイテム編集欄に音量スライダーが表示されます。値はアニメーション可能で、フレームに応じた音量を音声データへ乗算します。

## クラス構成

| クラス | 役割 |
| --- | --- |
| `SampleAudioEffect` | エフェクト名、編集項目、プロセッサー生成を定義します。 |
| `SampleAudioEffectProcessor` | 入力音声を読み出し、左右チャンネルのサンプルに音量を適用します。 |

## 処理の流れ

1. `[AudioEffect]` 属性を付けた `AudioEffectBase` 派生クラスを定義し、YMM4にエフェクトを登録します。
2. `[Display]` と `[AnimationSlider]` を付けた `Volume` プロパティで編集項目を公開します。
3. `CreateAudioEffect` が `SampleAudioEffectProcessor` を生成します。
4. プロセッサーの `read` は入力からサンプルを読み込み、2チャンネルそれぞれに同じ音量値を乗算して出力します。

プロセッサーは入力のサンプリングレートを `Hz` として引き継ぎ、シーク時には入力側の位置も更新します。アニメーション値は現在位置・音声長・サンプリングレートから評価されます。

## 関連コード

- [SampleAudioEffect.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/AudioEffect/SampleAudioEffect.cs)
- [SampleAudioEffectProcessor.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/AudioEffect/SampleAudioEffectProcessor.cs)
- [上流README](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/AudioEffect/README.md)

なお、サンプルのEXO出力は音量フィルターの例示用であり、READMEおよびコード内でもAviUtl側に対応するフィルターがないため正常動作しない旨が示されています。
