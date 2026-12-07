# 音声合成

## SAPI 5を使用したIVoicePlugin

このサンプルは、WindowsのSpeech API（SAPI 5）から利用可能な話者を取得し、YMM4の音声合成インターフェースへ接続します。話者一覧の管理、話者ごとの設定、音声ファイルの生成を順に確認します。

### 1. IVoicePluginで話者一覧を提供する

[SAPI5VoicePlugin.cs](`https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Voice/SAPI5VoicePlugin.cs`)より引用

```cs
public class SAPI5VoicePlugin : IVoicePlugin
{
    public string Name => "サンプルSAPI5プラグイン";

    public IEnumerable<IVoiceSpeaker> Voices =>
        SAPI5VoiceSettings.Default.Speakers.Select(x => new SAPI5VoiceSpeaker(x));

    public bool CanUpdateVoices => true;
    public bool IsVoicesCached => SAPI5VoiceSettings.Default.IsCached;

    public Task UpdateVoicesAsync() =>
        SAPI5VoiceSettings.Default.UpdateSpeakersAsync();
}
```

- `Voices` は利用可能な話者を `IVoiceSpeaker` の列としてYMM4へ返します。
- `CanUpdateVoices` は話者一覧を更新可能であることを示します。
- `IsVoicesCached` は一覧がキャッシュ済みかどうかを返します。
- `UpdateVoicesAsync` は設定クラスへ話者一覧の再取得を委譲します。

### 2. SAPI5VoiceSettingsで話者一覧を取得・保存する

[SAPI5VoiceSettings.cs](`https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Voice/SAPI5VoiceSettings.cs`)より引用

```cs
public async Task UpdateSpeakersAsync()
{
    IsCached = true;
    await Task.Run(() =>
    {
        var spVoice = new SpVoice();
        Speakers = spVoice
            .GetVoices()
            .Cast<ISpeechObjectToken>()
            .Select(x => x.GetAttribute("Name"))
            .ToArray();
    });
}
```

`SpVoice.GetVoices` でSAPI 5に登録された音声トークンを取得し、各トークンの `Name` 属性を話者名として配列へ格納します。設定クラスは `SettingsBase<SAPI5VoiceSettings>` を継承し、取得した話者一覧とキャッシュ状態をYMM4の設定として保持します。

### 3. IVoiceSpeakerで話者を定義する

[SAPI5VoiceSpeaker.cs](`https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Voice/SAPI5VoiceSpeaker.cs`)より引用

```cs
public string EngineName => "SAPI5 Sample";
public string SpeakerName => ID;
public string API => "SAPI5Sample";
public string ID { get; }

public IVoiceParameter CreateVoiceParameter()
{
    return new SAPI5VoiceParameter();
}

public IVoiceParameter MigrateParameter(IVoiceParameter currentParameter)
{
    if (currentParameter is not SAPI5VoiceParameter)
        return CreateVoiceParameter();
    return currentParameter;
}
```

- `API` は音声合成エンジンを識別し、`ID` はそのエンジン内の話者を識別します。
- `CreateVoiceParameter` は話者に対応する設定オブジェクトを生成します。
- `MigrateParameter` はプロジェクトに保存された既存設定の型を確認し、別形式であれば現在の話者用パラメーターへ置き換えます。

### 4. 話者パラメーターを定義する

[SAPI5VoiceParameter.cs](`https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Voice/SAPI5VoiceParameter.cs`)より引用

```cs
[Display(Name = "話速", Description = "テキストの読み上げ速度")]
[TextBoxSlider("F0", "", -10, 10, Delay = -1)]
[Range(-10, 10)]
[DefaultValue(0)]
public double Speed { get => speed; set => Set(ref speed, value); }
```

`Speed` は話速を調整する編集項目です。`Delay = -1` はスライダー操作中に連続して音声を再生成せず、操作終了後に反映させるために設定されています。

### 5. CreateVoiceAsyncで音声ファイルを生成する

`SAPI5VoiceSpeaker` はSAPI 5の `SpVoice` を使って音声を生成し、`SpFileStream` へ書き込みます。

```cs
await semaphore.WaitAsync();
try
{
    await Task.Run(() =>
    {
        var spFileStream = new SpFileStream();
        try
        {
            var spVoice = new SpVoice();
            var voice = spVoice.GetVoices()
                .Cast<SpObjectToken>()
                .FirstOrDefault(x => x.GetAttribute("Name") == ID);
            if (voice is null)
                return;

            var param = parameter as SAPI5VoiceParameter
                ?? (SAPI5VoiceParameter)CreateVoiceParameter();

            spFileStream.Open(filePath, SpeechStreamFileMode.SSFMCreateForWrite);
            spVoice.AudioOutputStream = spFileStream;
            spVoice.Rate = (int)param.Speed;
            spVoice.Voice = voice;
            spVoice.Speak(text);
        }
        finally
        {
            spFileStream.Close();
        }
    });
}
finally
{
    semaphore.Release();
}
```

- `SemaphoreSlim` は同時実行数を1に制限します。サンプルでは複数の話者インスタンス間でも制限を共有するため、staticフィールドとして定義されています。
- `GetVoices` から `ID` と一致する話者を検索します。
- `AudioOutputStream` にファイルストリームを設定し、`Rate` と `Voice` を反映したうえで `Speak` を呼び出します。
- `finally` でストリームを閉じ、さらに外側の `finally` でセマフォを解放します。音声生成中に例外が発生しても、後続処理が待ち続けない構造です。

### 実装上の位置づけ

このサンプルはSAPI 5に登録されたローカル音声を対象とする実装です。独自の音声合成エンジンを接続する場合も、YMM4への接続点は `IVoicePlugin` と `IVoiceSpeaker` であり、話者一覧の取得方法と `CreateVoiceAsync` 内の音声生成処理をエンジンに合わせて置き換える構成になります。
