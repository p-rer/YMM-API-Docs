# 音声読み込み

音声読み込みサンプルは、実ファイルのデコードではなく、ファイル名を識別子として合成した音声データを返します。独自の音声ファイル形式や音源をYMM4へ接続する際の基本構造を確認できます。

## YMM4上での動作

ファイル名が `1khz.txt` の場合に、1秒間・44 kHz・2チャンネルの音声ソースを生成します。ファイルの内容を解析するのではなく、ファイル名が一致するかどうかでこのサンプルが処理対象と判断します。

なお、上流READMEでは1 kHz正弦波と説明されていますが、現行の `Read` 実装は位相の正弦値にさらに `MathF.Sin` を適用しています。そのため、コードが実際に生成する波形は純粋な1 kHz正弦波とは異なります。

## クラス構成

| クラス | 役割 |
| --- | --- |
| `SampleAudioSourcePlugin` | `IAudioFileSourcePlugin` を実装し、対象ファイルに対応する音声ソースを生成します。 |
| `SampleAudioSource` | `IAudioFileSource` を実装し、音声データの読み出し・シークを提供します。 |

## 処理の流れ

1. YMM4から `CreateAudioFileSource` が呼び出され、ファイルパスと音声トラック番号を受け取ります。
2. ファイル名が `1khz.txt` であれば `SampleAudioSource` を返し、それ以外は `null` を返します。
3. `Read` は要求されたサンプル数だけ波形を計算し、左右チャンネルへ同じ値を書き込みます。バッファーは左右チャンネルの値を交互に格納する形式です。
4. `Seek` は指定時刻をサンプル位置へ変換し、次回の読み出し位置を変更します。

この例では、音声ソースが `Duration`、`Hz`、`Read`、`Seek` を通じて、YMM4の再生側へ音声ストリームを提供する関係が分かります。

## 関連コード

- [SampleAudioSourcePlugin.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/AudioSource/SampleAudioSourcePlugin.cs)
- [SampleAudioSource.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/AudioSource/SampleAudioSource.cs)
- [上流README](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/AudioSource/README.md)
