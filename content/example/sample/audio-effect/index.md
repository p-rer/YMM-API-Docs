# 音声エフェクト

## 音量を変更する音声エフェクトプラグイン

このサンプルは、音声エフェクトの設定を保持するクラスと、音声ストリームを実際に加工するクラスを分離しています。ここでは `SampleAudioEffect` と `SampleAudioEffectProcessor` の関係を追いながら、YMM4の音声エフェクトがどのように定義・実行されるかを確認します。

### YMM4上でできること

音声アイテムに「サンプル音声エフェクト」を追加すると、「音量」のアニメーションスライダーが表示されます。設定値は音声の左右チャンネルに乗算されます。

### 1. AudioEffectBaseを継承する

エフェクトの登録名、編集項目、処理クラスの生成を定義します。

[SampleAudioEffect.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/AudioEffect/SampleAudioEffect.cs)より引用

```cs
[AudioEffect("サンプル音声エフェクト", ["サンプル"], [])]
public class SampleAudioEffect : AudioEffectBase
{
    public override string Label => "サンプル音声エフェクト";

    [Display(GroupName = "サンプル", Name = "音量", Description = "音量を調整します")]
    [AnimationSlider("F0", "%", 0, 100)]
    public Animation Volume { get; } = new Animation(100, 0, 100);

    public override IAudioEffectProcessor CreateAudioEffect(TimeSpan duration)
    {
        return new SampleAudioEffectProcessor(this, duration);
    }

    protected override IEnumerable<IAnimatable> GetAnimatables() => [Volume];
}
```

- `AudioEffect` 属性が、エフェクトの表示名・カテゴリ・検索キーワードをYMM4へ登録します。
- `Label` はエフェクト一覧などで使用する名称です。
- `Volume` は `Animation` 型であり、キーフレームによる時間変化を持てます。`Display` が編集欄の表示情報を、`AnimationSlider` が入力UIを指定します。
- `CreateAudioEffect` は、設定クラス自身とエフェクトの長さを処理クラスへ渡します。`GetAnimatables` に `Volume` を含めることで、アニメーション対象として認識されます。

### 2. IAudioEffectProcessorを実装する

実際の音声データを加工する処理は `SampleAudioEffectProcessor` が担います。

[SampleAudioEffectProcessor.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/AudioEffect/SampleAudioEffectProcessor.cs)より引用

```cs
public override int Hz => Input?.Hz ?? 0;

public override long Duration => (long)(duration.TotalSeconds * Input?.Hz ?? 0) * 2;

protected override void seek(long position)
{
    Input?.Seek(position);
}

protected override int read(float[] destBuffer, int offset, int count)
{
    Input?.Read(destBuffer, offset, count);
    for (int i = 0; i < count; i += 2)
    {
        var volume = (float)item.Volume.GetValue((Position + i) / 2, Duration / 2, Hz);
        destBuffer[offset + i + 0] *= volume;
        destBuffer[offset + i + 1] *= volume;
    }
    return count;
}
```

- `AudioEffectProcessorBase` が入力音声の管理を担い、派生クラスは `read` と `seek` を実装します。
- `Hz` は入力のサンプリングレートをそのまま出力へ引き継ぎます。リサンプリングを行わないため、入力と出力のレートは同一です。
- `read` は先に `Input.Read` で音声をバッファーへ読み込み、そのバッファーを加工します。
- サンプルは左右2チャンネルの値が交互に並ぶ形式を前提に、インデックスを2ずつ進めています。左右に同じ値を乗算するため、左右のバランスは変化しません。ただし、編集UIは `Volume = 100` を100%として表示する一方、プロセッサーは取得値を正規化せずそのまま乗算しています。したがって初期値100では入力サンプルが100倍されます。百分率を通常の音量倍率として扱う意図なら、処理側で100による除算が必要であり、現状のUI表示と演算スケールは整合していません。
- `(Position + i) / 2` はインターリーブされた配列上の位置をフレーム位置へ換算し、`GetValue` で現在時刻のアニメーション値を取得しています。

### 3. EXO出力を定義する

`CreateExoAudioFilters` はEXO出力時のフィルター文字列を返します。ただし、このサンプルのコメントにもあるとおり、AviUtl側に対応する音量フィルターが存在しないため、出力例としての実装です。YMM4内での音声処理は `CreateAudioEffect` が生成するプロセッサーによって行われます。

### 処理全体の関係

`SampleAudioEffect` は「何を設定できるか」と「どの処理クラスを使うか」を定義し、`SampleAudioEffectProcessor` は「入力された音声をどう変えるか」を定義します。音声エフェクトの実装では、この2層を分けることで、編集UIと音声処理を独立して変更できます。
