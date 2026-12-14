# 3. 座標系とTransform

## Direct2Dの座標

Direct2Dの基本的な座標は、左上を原点とし、右方向がXの正方向、下方向がYの正方向です。座標値は通常DIP（Device Independent Pixel）を基準とします。

DIPは物理ピクセルと同じとは限りません。一般的な定義では96 DPIを基準とし、表示DPIに応じて物理ピクセルへ変換されます。そのため、画面上のピクセル数だけを前提に座標を扱うと、DPIが異なる環境で見た目が変わる場合があります。

## Transform

DeviceContextのTransformは、描画する図形や画像に適用する変換行列です。平行移動、拡大縮小、回転、せん断などを表現できます。

~~~cs
var dc = devices.DeviceContext;
var previousTransform = dc.Transform;

try
{
    // 描画内容を右へ移動する
    dc.Transform = Matrix3x2.CreateTranslation(100, 50);

    dc.BeginDraw();
    dc.DrawImage(image);
    dc.EndDraw();
}
finally
{
    // 共有DeviceContextの変更前の状態へ戻す。
    dc.Transform = previousTransform;
}
~~~

この例では、描画内容がX方向へ100、Y方向へ50移動します。実際に使用する行列型や名前空間は、プロジェクトで参照しているVortice.Mathematicsのバージョンに合わせてください。

## 変換の適用順序

複数の変換を組み合わせる場合、行列の積の順序によって結果が変わります。たとえば、原点を中心に回転してから移動する場合と、移動してから回転する場合では、回転中心が異なります。

画面上の特定の点を中心に回転させる場合は、概念的には次の順に変換します。

1. 回転中心が原点に来るように平行移動する。
2. 回転する。
3. 元の位置へ平行移動する。

行列の乗算規約やベクトルの扱いはライブラリによって表現が異なるため、コードにするときは使用している行列型の規約を確認してください。

## 描画範囲とクリッピング

Transformは描画座標を変換しますが、描画可能な範囲そのものを無制限に広げるものではありません。描画先の範囲外に出た画素は、通常その描画先には現れません。

特定の矩形内だけを描画したい場合は、クリップ領域を使用します。クリップをPushした場合は対応するPopを必ず実行し、状態を積み残さないでください。

~~~cs
dc.PushAxisAlignedClip(rect, AntialiasMode.PerPrimitive);
try
{
    // rectの内側に限定して描画する
}
finally
{
    dc.PopAxisAlignedClip();
}
~~~

## YMM4での注意

YMM4側の描画処理も同じDeviceContextを利用するため、Transformを変更したまま戻さない実装は避けてください。プラグイン内で必要な変換を設定し、描画後は元の状態に戻す設計にします。

また、アイテムの位置やサイズ、描画画像の座標系とDirect2DのDIPを混同しないでください。どの値がYMM4側の座標で、どの値がDirect2D側の座標なのかを明確にしてから変換します。

## まとめ

Direct2Dの座標は左上原点で、基本単位はDIPです。Transformを使うと描画位置や大きさ、向きを変更できますが、行列の適用順序とDeviceContextの状態復元に注意してください。
