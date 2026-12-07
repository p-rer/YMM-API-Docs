# 場面切り替え

## ITransitionPluginを使用したスライド切り替え

このサンプルは、切り替え前後の画像を受け取り、時間に応じて合成するトランジションです。設定クラスが切り替え方式を保持し、描画クラスがイージング値から画像の移動量を計算します。

### 1. ITransitionPluginを実装する

[SampleTransitionPlugin.cs](`https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Transition/SampleTransitionPlugin.cs`)より引用

```cs
public class SampleTransitionPlugin : ITransitionPlugin
{
    public string Name => "サンプル場面切り替え";

    public ITransitionParameter CreateTransitionParameter()
    {
        return new SampleTransitionParameter();
    }
}
```

プラグインクラスは表示名とパラメーター生成だけを担当します。実際の切り替え処理は `SampleTransitionParameter` と `SampleTransitionSource` に分離されています。

### 2. TransitionParameterBaseを継承する

切り替えに使うイージング関数と加減速モードを編集項目として定義します。

[SampleTransitionParameter.cs](`https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Transition/SampleTransitionParameter.cs`)より引用

```cs
[Display(Name = "緩急", Description = "緩急")]
[EnumComboBox]
public EasingType EasingType { get => easingType; set => Set(ref easingType, value); }
EasingType easingType = EasingType.Expo;

[Display(Name = "加減速", Description = "加減速")]
[EnumComboBox]
public EasingMode EasingMode { get => easingMode; set => Set(ref easingMode, value); }
EasingMode easingMode = EasingMode.InOut;

public override ITransitionSource CreateTransition(
    IGraphicsDevicesAndContext devices, ID2D1Image before, ID2D1Image after)
{
    return new SampleTransitionSource(devices, before, after, this);
}
```

- `EasingType` は指数関数など、進行率の変化曲線を選択します。
- `EasingMode` は加速・減速の適用方法を選択します。
- `CreateTransition` は前後の画像と設定を描画ソースへ渡します。

### 3. ITransitionSourceで進行率と画像位置を計算する

[SampleTransitionSource.cs](`https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/Transition/SampleTransitionSource.cs`)より引用

```cs
var frame = desc.ItemPosition.Frame;
var length = desc.ItemDuration.Frame;
var screen = desc.ScreenSize;

var rate = (float)Easing.GetValue(
    sampleTransitionParameter.EasingType,
    sampleTransitionParameter.EasingMode,
    (double)frame / length);

var delta = new Vector2(screen.Width * rate, 0f);
```

- `frame / length` で切り替え区間の進行率を求めます。
- `Easing.GetValue` は選択されたイージング方式とモードを適用し、線形ではない進行率を返します。
- 進行率に画面幅を掛けることで、前の画像を横方向へ移動させる距離を求めます。

### 4. Direct2Dで前後の画像を合成する

```cs
dc.Target = commandList;
dc.BeginDraw();
dc.Clear(null);

dc.DrawImage(after);
dc.DrawImage(before, delta);

dc.EndDraw();
dc.Target = null;
commandList.Close();
```

後の画像を先に描画し、その上へ前の画像をオフセット付きで描画します。進行率が増えるにつれて前の画像が右へ移動し、背面にある後の画像が現れる構成です。生成したCommandListを `Output` としてYMM4へ返します。

### 5. 描画結果をキャッシュする

サンプルでは、前回の移動量と今回の移動量が同じなら再描画を行いません。

```cs
if (commandList != null && this.delta == delta)
    return;
```

移動量が変化した場合は古いCommandListを破棄して作り直します。これにより、同じフレームや同じ描画条件で不要なDirect2D処理を繰り返さない構成になっています。
