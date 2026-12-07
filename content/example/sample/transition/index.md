# 場面切り替え

場面切り替えサンプルは、切り替え前後の映像を受け取り、時間に応じて合成するトランジションを実装しています。サンプルでは、前の映像を横方向へ移動させ、後の映像を見せるスライド型の切り替えを行います。

## クラス構成

| クラス | 役割 |
| --- | --- |
| `SampleTransitionPlugin` | `ITransitionPlugin` を実装し、場面切り替えパラメーターを生成します。 |
| `SampleTransitionParameter` | `TransitionParameterBase` を継承し、イージング方式・モードと描画ソース生成を定義します。 |
| `SampleTransitionSource` | `ITransitionSource` を実装し、前後の映像を合成して出力します。 |

## 設定項目

パラメータークラスには、イージングの種類を選ぶ `EasingType` と、加速・減速のモードを選ぶ `EasingMode` が用意されています。これらは `EnumComboBox` で編集でき、切り替え中の移動量を決めるために使われます。

## 描画処理

`SampleTransitionSource.Update` は、現在フレームと切り替え全体の長さから進行率を求め、イージング関数を通して移動量を算出します。CommandListには後の映像を描画したうえで、前の映像を算出したオフセットで重ねます。進行率が変化しない場合は再描画を省略する構成です。

## 関連コード

- [SampleTransitionPlugin.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Transition/SampleTransitionPlugin.cs)
- [SampleTransitionParameter.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Transition/SampleTransitionParameter.cs)
- [SampleTransitionSource.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Transition/SampleTransitionSource.cs)
- [上流README](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Transition/README.md)
