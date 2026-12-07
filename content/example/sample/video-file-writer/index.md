# 動画出力

動画出力サンプルは、YMM4から映像・音声データを受け取り、独自の出力先へ書き込むプラグインの骨格を示します。サンプルの書き込みメソッド自体は空実装であり、実際の動画エンコードやファイル生成を行う完成した出力器ではありません。

## クラス構成

| クラス | 役割 |
| --- | --- |
| `SampleVideoFileWriterPlugin` | `IVideoFileWriterPlugin` を実装し、出力形式とWriterの生成方法を定義します。 |
| `SampleVideoFileWriter` | `IVideoFileWriter` を実装し、映像・音声データを受け取るメソッドを提供します。 |

## プラグイン側の定義

`SampleVideoFileWriterPlugin` は、出力先を単一ファイルとする `OutputPathMode`、拡張子 `.mp4`、および `CreateVideoFileWriter` を定義します。また、出力設定画面とリソースダウンロードに関するメソッドも実装されていますが、このサンプルでは設定画面は空のControl、リソース取得は不要という扱いです。

## 書き込み側の定義

`SampleVideoFileWriter` は、対応ストリームとして音声と映像を宣言し、`WriteAudio` と `WriteVideo` でデータを受け取ります。両メソッドは空のため、ここにエンコーダーやコンテナへの書き込み処理を実装することが想定されています。

このサンプルで確認できる中心点は、出力プラグインの登録・出力条件の提示と、実際のデータ書き込みを担うWriterの分離です。

## 関連コード

- [SampleVideoFileWriterPlugin.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/FileWriter/SampleVideoFileWriterPlugin.cs)
- [SampleVideoFileWriter.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/FileWriter/SampleVideoFileWriter.cs)
- [上流README](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/FileWriter/README.md)
