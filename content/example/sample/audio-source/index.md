# 音声読み込み

## IAudioFileSourcePluginを使用した音声ソース

このサンプルは、ファイル名を判定して独自の音声ソースをYMM4へ渡す構成を示します。音声ファイルのデコード処理ではなく、プログラムで音声サンプルを生成する例です。

### 1. IAudioFileSourcePluginを実装する

YMM4から渡されたファイルパスを判定し、対応する音声ソースを返します。

[SampleAudioSourcePlugin.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/AudioSource/SampleAudioSourcePlugin.cs)より引用

```cs
public class SampleAudioSourcePlugin : IAudioFileSourcePlugin
{
    public string Name => "サンプル音声読み込みプラグイン";

    public IAudioFileSource? CreateAudioFileSource(string filePath, int audioTrackIndex)
    {
        if (Path.GetFileName(filePath) is "1khz.txt")
            return new SampleAudioSource();
        return null;
    }
}
```

- `Name` はプラグイン名です。
- `CreateAudioFileSource` はYMM4からファイルパスと音声トラック番号を受け取ります。
- この実装はファイル名が `1khz.txt` の場合だけ `SampleAudioSource` を返します。それ以外は `null` を返し、このプラグインが処理しないことを示します。
- `audioTrackIndex` は受け取りますが、このサンプルでは使用していません。

### 2. IAudioFileSourceを実装する

音声の長さ、サンプリングレート、読み出し、シークを実装します。

[SampleAudioSource.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/AudioSource/SampleAudioSource.cs)より引用

```cs
const int seconds = 1;
const int hz = 44000;
const int sampleCount = seconds * hz;

public TimeSpan Duration => TimeSpan.FromSeconds(1);
public int Hz => 44000;

public int Read(float[] destBuffer, int offset, int count)
{
    var maxCount = (int)Math.Max(0, (sampleCount - position) * 2);
    count = Math.Min(count, maxCount);

    for (int i = 0; i < count; i += 2)
    {
        var t = MathF.Sin(MathF.PI * 2 * (position + i) / Hz * 1000);
        destBuffer[offset + i] = MathF.Sin(t);
        destBuffer[offset + i + 1] = MathF.Sin(t);
    }
    position += count / 2;
    return count;
}
```

- `Duration` と `Hz` は、音声ソースの再生時間とサンプリングレートをYMM4へ伝えます。
- `Read` の `count` は出力バッファーへ書き込むfloat値の数です。この実装はステレオを想定し、左右チャンネルを交互に書き込むため、ループのインデックスを2ずつ進めています。
- `maxCount` は残りフレーム数を2チャンネル分のfloat数へ換算し、要求数を音声の終端で切り詰めます。
- `position` はステレオ1フレーム単位で進めるため、書き込んだ要素数を2で割って更新しています。

なお、サンプルのREADMEは1 kHz正弦波と説明していますが、現行コードでは位相計算に使う `i` がステレオ配列上の要素位置であり、フレーム位置への換算がありません。また、その位相にさらに `MathF.Sin` を適用しています。そのため、実際の出力はREADMEの説明どおりの純粋な1 kHz正弦波ではありません。ステレオ配列の要素位置 `i` は1フレームにつき2ずつ進むため、位相の基本周波数項は2 kHz相当となり、さらに正弦値へもう一度 `MathF.Sin` を適用することで高調波を含む波形になります。

### 3. シークと終了処理

[SampleAudioSource.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/AudioSource/SampleAudioSource.cs)より引用

```cs
public void Seek(TimeSpan time)
{
    position = (long)(Hz * time.TotalSeconds);
}

public void Dispose()
{
    GC.SuppressFinalize(this);
}
```

`Seek` は指定時刻をサンプル位置へ換算し、次回の `Read` の開始位置を変更します。このサンプルは音声データを内部に保持せず、その都度計算するため、破棄対象となる音声バッファーなどはありません。

### 処理全体の関係

`SampleAudioSourcePlugin` がファイルとソースの対応付けを行い、`SampleAudioSource` が音声ストリームを提供します。実際のコーデックで音声を読み込むプラグインでは、後者の `Read` をデコーダーの出力バッファーから読み出す処理に置き換えることになります。
