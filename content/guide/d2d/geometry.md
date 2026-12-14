# 7. Geometryで図形を定義する

## Geometryとは

Geometryは、図形の形状そのものを表すDirect2Dのオブジェクトです。矩形や楕円のような基本形状だけでなく、直線、ベジェ曲線、円弧を組み合わせた複雑なパスも表現できます。

Geometryは図形の輪郭や塗りつぶし領域を定義するものであり、色や線の太さは保持しません。実際に描画するときはBrushやStrokeStyleと組み合わせます。

## 基本的なGeometry

よく使用するGeometryには次のものがあります。

- RectangleGeometry：矩形
- EllipseGeometry：楕円
- RoundedRectangleGeometry：角丸矩形
- PathGeometry：複数の線分や曲線を組み合わせたパス
- GeometryGroup：複数のGeometryをまとめるもの

基本形状で表現できる場合は専用のGeometryを使い、自由な頂点列や曲線を表現する場合はPathGeometryを使います。

## PathGeometryを作成する

PathGeometryはFactoryから作成し、GeometrySinkを開いて図形の輪郭を定義します。

~~~cs
var geometry = devices.D2D.Factory.CreatePathGeometry();

using (var sink = geometry.Open())
{
    sink.BeginFigure(points[0], FigureBegin.Filled);
    sink.AddLines(points[1..]);
    sink.EndFigure(FigureEnd.Closed);
    sink.Close();
}
~~~

- BeginFigure で輪郭の開始点を指定します。
- AddLines で線分を追加します。
- EndFigure で輪郭を終了します。
- FigureEnd.Closed は始点と終点を接続します。
- sink.Close() でGeometryへの書き込みを完了します。

塗りつぶしを行わず輪郭だけを描画する場合は、図形の塗りつぶし種別や描画方法を用途に合わせて選択します。

## Geometryを描画する

Geometryの塗りつぶしには FillGeometry、輪郭の描画には DrawGeometry を使用します。

~~~cs
dc.BeginDraw();
dc.Clear(null);
dc.FillGeometry(geometry, brush);
dc.DrawGeometry(geometry, brush, 2f);
var result = dc.EndDraw();
~~~

FillGeometry はGeometryの内部をBrushで塗りつぶします。DrawGeometry は輪郭線を描画し、線幅を指定します。線の端点や角の形状を細かく制御する場合はStrokeStyleを使用します。

## Geometryはデバイス非依存

PathGeometryなどのGeometryはFactoryから作成され、通常はDeviceContextに紐づくGPUリソースではありません。そのため、BrushやBitmapとは異なり、デバイスロスト時にも再利用できる種類のリソースです。

ただし、Geometryを作成したFactoryの寿命は管理する必要があります。また、Geometryの頂点や曲線が変わった場合は、新しい形状を作り直す必要があります。

## Geometryの再生成

頂点列が変わるたびにGeometryを作り直す場合は、古いGeometryを破棄してから新しいものを作成します。

~~~cs
geometry?.Dispose();
geometry = devices.D2D.Factory.CreatePathGeometry();
~~~

GeometrySinkを閉じる前にGeometryを使用しないでください。定義が完了していないGeometryを描画処理へ渡すことはできません。

## FillRule

複数の輪郭が重なるGeometryでは、どの領域を内部とみなすかが重要になります。Direct2Dでは塗りつぶし規則（FillRule）を指定できます。

代表的なものは次の2種類です。

- Alternate：交差回数の偶奇によって内部かどうかを判定する。
- Winding：輪郭の向きと交差方向を考慮して内部かどうかを判定する。

穴のある図形や自己交差するパスでは、FillRuleによって塗りつぶし結果が変わります。意図した輪郭の向きと規則を揃えてください。

## Geometryの結合や解析

Geometryには、複数の形状を結合したり、輪郭を解析したりする機能があります。たとえば、図形同士の和・積・差を求める処理や、パス上の位置・接線を調べる処理に利用できます。

これらは単なる描画とは異なり、図形データそのものを変換・解析する処理です。処理結果を新しいGeometryとして保持する場合は、そのGeometryも明示的に破棄してください。

## YMM4での利用例

YMM4の図形プラグインでは、頂点情報をAnimationとして保持し、Update で現在フレームの座標を取得してPathGeometryを更新する構成が考えられます。

ただし、アニメーション値が変わらないフレームで毎回Geometryを再生成する必要はありません。前回の頂点列と今回の頂点列を比較し、形状が変化した場合だけ作り直すことで、プレビュー時の負荷を抑えられます。

## まとめ

Geometryは図形の形状を保持し、Brushはその図形をどのように塗るかを表します。PathGeometryではGeometrySinkを使って輪郭を定義し、FillGeometryやDrawGeometryで描画します。形状が変わらない場合は再利用し、作り直す場合は古いGeometryを破棄してください。
