---
ignoreMetadata: true
---

# プラグインサンプル集解説

[YukkuriMovieMaker4PluginSamples](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples) を対象に、YMM4で作成できるプラグインの種類と、各サンプルの実装構造を整理します。各項目から、このサイト内の個別解説と上流リポジトリのソースコードを参照できます。

## サンプルの全体構成

| 分類 | サンプル・個別解説 | 概要 |
| --- | --- | --- |
| 音声エフェクト | [SampleAudioEffect](audio-effect) · [ソース](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/AudioEffect) | 音量調整を例に、エフェクト設定と音声処理を分離する構成 |
| 音声読み込み | [SampleAudioSource](audio-source) · [ソース](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/AudioSource) | 音声ソースの生成、サンプル読み出し、シーク |
| 音声波形 | [SampleAudioSpectrumPlugin](audio-spectrum) · [ソース](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/AudioSpectrum) | 音声スペクトラムに応じた図形描画 |
| 動画出力 | [SampleVideoFileWriterPlugin](video-file-writer) · [ソース](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/FileWriter) | `IVideoFileWriterPlugin` と `IVideoFileWriter` による出力処理 |
| 画像読み込み | [WICImageSourcePlugin](image-source) · [ソース](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/ImageSource) | WICによる画像デコードとDirect2D Bitmapへの変換 |
| 多言語化 | [SampleLocalizePlugin](localization) · [ソース](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/Localization) | `.resx` リソースとカルチャ設定による文字列の切り替え |
| プロパティエディタ | [PropertyEditor](property-editor) · [ソース](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/PropertyEditor) | 標準編集コントロールと独自WPFコントロール |
| 図形 | [図形プラグイン](shape) · [ソース](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/Shape) | 四角形・多角形の描画、プレビュー上の制御点、頂点編集 |
| 立ち絵 | [SampleTachiePlugin](tachie) · [ソース](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/Tachie) | キャラクター・立ち絵アイテム・表情の設定と描画 |
| テキスト補完 | [SampleTextCompletionPlugin](text-completion) · [ソース](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/TextCompletion) | `ITextCompletionPlugin` によるセリフ補完 |
| 場面切り替え | [SampleTransitionPlugin](transition) · [ソース](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/Transition) | イージングに応じた前後の映像の合成 |
| 映像エフェクト | [映像エフェクトプラグイン](video-effect) · [ソース](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/VideoEffect) | 基本エフェクト、Direct2D組み込みエフェクト、HLSLシェーダー |
| 動画読み込み | [SampleVideoSourcePlugin](video-source) · [ソース](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/VideoSource) | 動画ソースの生成、時間に応じたフレーム供給 |
| 音声合成 | [SampleSAPI5VoicePlugin](voice) · [ソース](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/Voice) | SAPI 5による話者一覧、設定、音声合成 |

## 個別解説について

各ページでは、サンプルの動作、中心となるインターフェース・クラス、処理の流れを説明しています。上流READMEは概要の確認に、ソースコードは実装の詳細確認に利用できます。

## 関連リンク

- [サンプルリポジトリ](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples)
- [サンプルプラグイン一覧（上流README）](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin)
- [YMM4 APIリファレンス](../../reference)
- [プラグイン開発ガイド](../../guide)
