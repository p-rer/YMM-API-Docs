---
ignoreMetadata: true
---

# プラグインサンプル集解説

[YukkuriMovieMaker4PluginSamples](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples) を対象に、YMM4で作成できるプラグインの種類と、各サンプルの実装構造を整理します。このリポジトリは、プラグインの最小構成やAPIの利用方法をコードで確認するためのサンプル集です。個々の機能の実装例に加え、設定項目、処理本体、描画リソースなどの役割分担を理解するための参照資料として利用できます。

サンプルの説明は上流リポジトリのREADMEおよびソースコードに基づいています。YMM4本体やサンプルリポジトリの更新により、クラス名、API、ビルド要件が変更される可能性があります。実際に利用する際は、リンク先の最新コードも確認してください。

## 対象

- YMM4のプラグイン開発をこれから始める方
- 目的に近いプラグインの実装例を探している方
- インターフェースや基底クラスの利用方法を、具体的なコードと照合したい方
- 描画、音声処理、ファイル入出力、プロパティ編集などの実装方針を比較したい方

## サンプルの全体構成

サンプルは、機能ごとに `YMM4SamplePlugin` 内のディレクトリへ分けられています。各ディレクトリには、その機能の概要を記したREADMEと実装コードがあります。次の一覧では、何を実現するサンプルなのか、どのクラスを中心に読むとよいかをまとめています。

| 分類 | サンプル | 概要・確認できる内容 |
| --- | --- | --- |
| 音声エフェクト | [SampleAudioEffect](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/AudioEffect) | 音量調整を例に、エフェクト設定と音声処理を分離する構成 |
| 音声読み込み | [SampleAudioSource](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/AudioSource) | `1khz.txt` を44 kHz・2チャンネルの1 kHz正弦波として読み込む例 |
| 音声波形 | [SampleAudioSpectrumPlugin](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/AudioSpectrum) | 音声に合わせて四角形の大きさを変化させる波形表示 |
| 動画出力 | [SampleVideoFileWriterPlugin](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/FileWriter) | `IVideoFileWriterPlugin` と `IVideoFileWriter` による動画出力 |
| 画像読み込み | [WICImageSourcePlugin](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/ImageSource) | WICを利用する画像読み込みプラグイン |
| 多言語化 | [SampleLocalizePlugin](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/Localization) | `.resx` リソースとカルチャ設定による文字列の多言語化 |
| プロパティエディタ | [PropertyEditor](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/PropertyEditor) | 標準編集コントロールの利用例と、独自コントロールの実装例 |
| 図形 | [SampleShapePlugin / SamplePolygonShapePlugin](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/Shape) | 四角形・多角形の描画、プレビュー上の制御点、頂点編集 |
| 立ち絵 | [SampleTachiePlugin](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/Tachie) | 1枚の画像を使った立ち絵と、キャラクター・アイテム・表情のパラメーター構成 |
| テキスト補完 | [SampleTextCompletionPlugin](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/TextCompletion) | `ITextCompletionPlugin` を用いたセリフの続きを提案する機能 |
| 場面切り替え | [SampleTransitionPlugin](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/Transition) | 場面切り替えの設定と描画処理 |
| 映像エフェクト | [SampleVideoEffect](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/VideoEffect) | 基本的なエフェクト、Direct2D組み込みエフェクト、HLSLカスタムシェーダー |
| 動画読み込み | [SampleVideoSourcePlugin](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/VideoSource) | `fhd.txt` を1920×1080の透過動画として読み込む例 |
| 音声合成 | [SampleSAPI5VoicePlugin](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/Voice) | SAPI 5を利用した音声合成と、声質・話者の構成 |

### 各サンプルのREADME

上流リポジトリにある個別READMEは、各サンプルの目的と主要クラスを短く説明しています。詳細な実装を読む前に概要を把握する場合に利用してください。

- [音声エフェクト](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/AudioEffect/README.md)
- [音声読み込み](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/AudioSource/README.md)
- [音声波形](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/AudioSpectrum/README.md)
- [動画出力](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/FileWriter/README.md)
- [画像読み込み](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/ImageSource/README.md)
- [多言語化](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Localization/README.md)
- [プロパティエディタ](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/PropertyEditor/README.md)
- [図形](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Shape/README.md)
- [立ち絵](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Tachie/README.md)
- [テキスト補完](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/TextCompletion/README.md)
- [場面切り替え](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Transition/README.md)
- [映像エフェクト](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/VideoEffect/README.md)
- [動画読み込み](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/VideoSource/README.md)
- [音声合成](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Voice/README.md)

## サンプルを読む順序

プラグインの種類によって実装の複雑さは異なりますが、コードを読む際は、次の役割を意識すると構造を追いやすくなります。

1. **プラグイン登録クラス**：YMM4に機能を認識させ、必要なパラメーターや処理クラスを生成します。各サンプルの `Plugin` クラスと、実装しているインターフェースを確認します。
2. **パラメータークラス**：ユーザーが編集する設定値を保持します。`Display` 属性や編集コントロール属性、アニメーション可能な値の列挙方法を確認します。
3. **処理クラス**：音声・映像の加工、ファイルの読み書き、図形の描画など、機能の中心となる処理を実装します。
4. **リソース管理**：Direct2Dなどのネイティブリソースを扱う場合は、生成・再利用・入力解除・破棄のタイミングを確認します。

すべてのプラグインがこの構成をそのまま採用するわけではありません。たとえば、ファイル読み込み系ではプラグイン登録クラスと読み込みクラスが中心となり、図形やエフェクトではパラメーターと描画・処理クラスの分離が重要になります。各サンプルの実際のインターフェース構成を優先してください。

## 個別解説

このドキュメント内で実装を詳しく解説しているサンプルは次のとおりです。

- [図形プラグイン](shape)：`IShapePlugin`、`ShapeParameterBase`、`IShapeSource` の役割、Direct2Dによる描画、多角形の制御点と独自エディタを解説します。
- [映像エフェクトプラグイン](video-effect)：`VideoEffectBase` と `IVideoEffectProcessor` の関係、Direct2Dエフェクト、HLSLカスタムシェーダーの構成を解説します。

## ビルド環境

上流リポジトリのREADMEでは、次の環境・ファイルを前提としています。

- Windows環境
- .NET SDK
- YMM4本体
- Visual StudioなどのC#開発環境（推奨）
- サンプルリポジトリに含まれる `Directory.Build.props.sample`

YMM4 v4.47.0.0で.NET 10へ移行したため、上流READMEの現行注意事項では、プロジェクトの `TargetFramework` を `net10.0-windows10.0.19041.0` に設定する必要があるとされています。異なるバージョンのアセンブリに関する競合が発生する場合は、上流の[移行手順](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/Migration.md)も確認してください。古いYMM4向けのプロジェクトを扱う場合は、対象バージョンに合った設定が必要です。

### ビルド手順

1. サンプルリポジトリをクローン、またはダウンロードします。
2. `Directory.Build.props.sample` をコピーし、ファイル名を `Directory.Build.props` に変更します。
3. `Directory.Build.props` 内の `YMM4DirPath` に、YMM4のインストールフォルダーを設定します。
4. Visual Studioでソリューションを開き、対象のサンプルプロジェクトをビルドします。
5. YMM4を起動し、プラグインが読み込まれていることを確認します。

サンプルのビルド後、上流READMEではYMM4の `user/plugin` フォルダーへDLLがコピーされる構成が案内されています。実際の出力先はプロジェクトファイルとビルド設定に依存するため、ビルド後の配置先も確認してください。

### デバッグ手順

上流READMEに記載されている基本的な方法は、Visual StudioからYMM4本体を起動対象にする方法です。

1. 対象のサンプルプロジェクトをスタートアッププロジェクトに設定します。
2. プロジェクトのデバッグプロパティを開き、実行可能ファイルの起動プロファイルを追加します。
3. 実行可能ファイルに、YMM4のインストールフォルダー内にある `YukkuriMovieMaker.exe` を指定します。
4. 作成したプロファイルを選択してデバッグを開始します。

DirectXリソースの解放漏れを調査する場合は、YMM4の開発者モードも利用できます。上流READMEでは、YMM4の設定から開発者モードを有効にし、再起動する手順が案内されています。

## 実装時の注意点

### YMM4本体のアセンブリ参照

サンプルではYMM4本体に含まれるDLLを参照します。参照先のバージョンが実行環境のYMM4と一致していない場合、ビルド時の競合やプラグイン読み込み時のエラーにつながる可能性があります。開発時に参照するDLLと、配布物に同梱するDLLは区別してください。YMM4本体が提供するDLLを、理由なくプラグイン側へ重複同梱しないようにします。

### Direct2Dなどのリソース管理

図形・映像エフェクトなどでDirect2Dのオブジェクトを扱う場合、`Dispose` の実装と入力・出力の参照関係を確認してください。サンプルコードでは、エフェクトから取得した出力画像も個別に破棄する必要があることや、破棄前に入力画像を解除する処理が示されています。単に描画処理が動作するだけでなく、プレビュー更新やアイテム切り替えを繰り返してもリソースが蓄積しない設計が必要です。

### サンプルコードの位置づけ

サンプルはAPIの使用方法を理解するための出発点であり、そのまま実運用向けの完成品になるとは限りません。例示用の入力データ、簡略化されたエラー処理、特定環境に依存する設定などが含まれる場合があります。実際のプラグインでは、入力検証、例外処理、キャンセル、スレッド安全性、性能、リソース寿命、配布条件を用途に応じて検討してください。

## 配布について

上流READMEでは、作成したプラグインをZIP形式で圧縮し、拡張子を `.ymme` に変更するパッケージ化方法が案内されています。配布前には、プラグイン本体だけでなく、必要な依存ファイル、ライセンス、対応YMM4バージョン、導入手順を確認してください。詳細は上流リポジトリの[README](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples#readme)を参照してください。

## 関連リンク

- [サンプルリポジトリ](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples)
- [サンプルプラグイン一覧（上流README）](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin)
- [YMM4 APIリファレンス](../../reference)
- [プラグイン開発ガイド](../../guide)
