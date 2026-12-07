# 動画出力

## IVideoFileWriterPluginを使用した出力先の追加

このサンプルは、YMM4の動画出力先を追加するためのインターフェース構成を示します。出力形式の登録と、実際の映像・音声データを受け取るWriterを別クラスに分けています。なお、書き込み処理は空実装であり、動画ファイルを生成するエンコーダーは含まれていません。

### 1. IVideoFileWriterPluginを実装する

出力方式、拡張子、Writer生成処理を定義します。

[SampleVideoFileWriterPlugin.cs](`https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/FileWriter/SampleVideoFileWriterPlugin.cs`)より引用

```cs
public class SampleVideoFileWriterPlugin : IVideoFileWriterPlugin
{
    public string Name => "サンプル動画出力プラグイン";

    public VideoFileWriterOutputPath OutputPathMode => VideoFileWriterOutputPath.File;

    public IVideoFileWriter CreateVideoFileWriter(string path, VideoInfo videoInfo)
    {
        return new SampleVideoFileWriter();
    }

    public string GetFileExtention()
    {
        return ".mp4";
    }
}
```

- `Name` は出力形式の表示名です。
- `OutputPathMode` は出力先をファイルとして扱うことを示します。
- `CreateVideoFileWriter` は出力パスと映像情報を受け取り、実際にデータを書き込む `IVideoFileWriter` を生成します。
- `GetFileExtention` は出力ファイルの拡張子を返します。この例では `.mp4` です。

同クラスには `GetVideoConfigView`、`NeedDownloadResources`、`DownloadResources` もあります。サンプルでは設定画面を空のControlとし、追加リソースのダウンロードも不要としているため、これらは最小限の実装です。

### 2. IVideoFileWriterを実装する

YMM4から渡される映像・音声データを受け取るメソッドを定義します。

[SampleVideoFileWriter.cs](`https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/FileWriter/SampleVideoFileWriter.cs`)より引用

```cs
internal class SampleVideoFileWriter : IVideoFileWriter
{
    public VideoFileWriterSupportedStreams SupportedStreams =>
        VideoFileWriterSupportedStreams.Audio | VideoFileWriterSupportedStreams.Video;

    public void WriteAudio(float[] samples)
    {
    }

    public void WriteVideo(byte[] frame)
    {
    }

    public void Dispose()
    {
    }
}
```

- `SupportedStreams` は音声と映像の両方を受け取ることを宣言します。
- `WriteAudio` は音声サンプル列、`WriteVideo` は映像フレームのバイト列を受け取ります。
- 実際の出力器では、受け取ったデータをエンコーダーへ渡し、コンテナへ多重化してファイルへ書き込みます。
- `Dispose` はエンコーダーやファイルストリームなど、Writerが所有するリソースを解放する位置になります。

### 実装上の役割分担

`IVideoFileWriterPlugin` はYMM4の出力形式一覧に何を提示するかを定義し、`IVideoFileWriter` は選択後に呼び出されるデータ受け取り口を実装します。このサンプルはインターフェースの接続点を示すものであり、MP4コンテナや映像コーデックの実装例ではありません。
