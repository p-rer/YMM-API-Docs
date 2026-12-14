# 6. Brushの種類と使い方

## Brushとは

Brushは、図形や文字などを塗りつぶすときに使用する描画リソースです。色そのものを描画するのではなく、「どのような塗りつぶしを行うか」を表します。

Direct2Dには複数のBrushが用意されています。用途に応じて使い分けることで、単色だけでなくグラデーションや画像による塗りつぶしも実現できます。

## SolidColorBrush

ID2D1SolidColorBrush は、単色で塗りつぶすためのBrushです。

~~~cs
var whiteBrush = devices.DeviceContext.CreateSolidColorBrush(
    new(1f, 1f, 1f, 1f));
~~~

色の各成分は通常0から1の範囲で指定します。最後の値はアルファで、1が不透明、0が透明です。

作成したBrushは使い回せます。色が変わる場合はBrushの色を更新するか、必要に応じて作り直します。毎フレーム新しいBrushを作成する必要はありません。

## LinearGradientBrush

線形グラデーションは、指定した始点から終点に向かって色を変化させます。複数のGradientStopを設定することで、色の変化位置を制御できます。

概念的には次の要素で構成されます。

- グラデーションの始点
- グラデーションの終点
- 各位置の色と位置を持つGradientStop
- 補間方法

GradientStopの位置はグラデーション内の相対位置を表します。0が始点、1が終点です。位置を昇順に並べ、意図した色の遷移になるように設定します。

## RadialGradientBrush

放射状グラデーションは、中心から外側へ向かって色を変化させます。中心位置、楕円の半径、グラデーション停止点を指定して表現します。

円形の光や柔らかい陰影など、中心から広がる塗りつぶしに向いています。

## BitmapBrush

BitmapBrushは、Bitmapを繰り返しまたは変換して図形の内部へ描画するBrushです。画像をパターンとして敷き詰める場合などに使用します。

BitmapBrush自体もデバイス依存リソースです。元になるBitmapとBrushの両方の寿命を管理してください。

## BrushのOpacityとTransform

Brushには不透明度や変換を設定できます。Opacityを下げると塗りつぶしが半透明になり、Transformを設定するとBrushのパターンやグラデーションの座標を変えられます。

ただし、BrushのOpacityと、図形全体の合成時の不透明度は意味が異なる場合があります。複数の要素を合成する際は、どの段階で不透明度を適用するかを決めてください。

## リソース管理

BrushはDeviceContextから作成するデバイス依存リソースです。作成したDeviceContextと対応する環境で使用し、不要になったら Dispose() します。

~~~cs
ID2D1SolidColorBrush? brush = null;

try
{
    brush = devices.DeviceContext.CreateSolidColorBrush(new(1f, 1f, 1f, 1f));
    // brushを使った描画
}
finally
{
    brush?.Dispose();
}
~~~

実際のプラグインでは、毎回このように作成・破棄するのではなく、描画ソースのインスタンスが保持し、最後の Dispose() で解放する構成が一般的です。

## よくある問題

### 色が想定と違う

色成分を0から255の整数として渡していないか確認してください。Brushの色指定は通常0から1の浮動小数点です。

### 透明にならない

アルファ成分が1になっていないか確認します。また、描画先のアルファモードや背景のクリア方法も結果に影響します。

### 描画のたびに重くなる

Update のたびにBrushを作成していないか確認してください。値が変わらないBrushは保持して使い回します。

## まとめ

Brushは塗りつぶし方法を表すリソースです。単色にはSolidColorBrush、色の変化にはGradientBrush、画像パターンにはBitmapBrushを使用します。いずれもデバイスとの対応関係とDisposeを意識して管理してください。
