# 音声合成

音声合成サンプルは、WindowsのSpeech API（SAPI 5）を利用する音声合成プラグインです。YMM4に話者一覧を提示する部分、話者ごとの設定を保持する部分、実際に音声を生成する部分に分かれています。

## クラス構成

| クラス | 役割 |
| --- | --- |
| `SAPI5VoicePlugin` | `IVoicePlugin` を実装し、利用可能な話者一覧とその更新処理を提供します。 |
| `SAPI5VoiceParameter` | `VoiceParameterBase` を継承し、話速などの話者設定を保持します。 |
| `SAPI5VoiceSpeaker` | `IVoiceSpeaker` を実装し、話者の識別情報・設定生成・音声合成を担います。 |
| `SAPI5VoiceSettings` | 話者設定や利用可能な話者一覧を管理します。 |

## 話者一覧

`SAPI5VoicePlugin.Voices` は設定に保存された話者情報から `SAPI5VoiceSpeaker` を生成します。`CanUpdateVoices` と `IsVoicesCached` は話者一覧の再取得・キャッシュ状態をYMM4へ伝え、`UpdateVoicesAsync` が一覧を更新します。

## 話者とパラメーター

各話者は `API` と `ID` の組み合わせで識別されます。`CreateVoiceParameter` は話者に対応する設定クラスを生成し、`MigrateParameter` はプロジェクトに保存された既存パラメーターが現在の話者で利用可能かを判定します。サンプルの `SAPI5VoiceParameter` には話速の設定が定義されています。

## 音声合成

`SAPI5VoiceSpeaker` が `IVoiceSpeaker` の音声合成処理を実装します。サンプルではSAPI 5の音声合成APIを利用し、話者IDや話速などの設定を反映します。また、同時実行数に制限がある音声合成APIを想定し、静的な `SemaphoreSlim` によって処理の並列数を制御する例も含まれています。

## 関連コード

- [SAPI5VoicePlugin.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Voice/SAPI5VoicePlugin.cs)
- [SAPI5VoiceParameter.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Voice/SAPI5VoiceParameter.cs)
- [SAPI5VoiceSpeaker.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Voice/SAPI5VoiceSpeaker.cs)
- [SAPI5VoiceSettings.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Voice/SAPI5VoiceSettings.cs)
- [上流README](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Voice/README.md)
