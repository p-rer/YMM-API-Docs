# 1. Direct2Dの描画処理の流れ

## 描画処理の基本

Direct2Dでは、描画命令を発行する前に描画を開始し、命令を発行し終えたら描画を終了します。基本となるのが BeginDraw() と EndDraw() です。

YMM4のプラグインでは、YMM4から渡される IGraphicsDevicesAndContext の DeviceContext を使用します。プラグイン側で独自のDeviceContextを作るのではなく、渡されたコンテキストに対して描画命令を発行します。

基本的な順序は次の通りです。

1. 描画先を設定する。
2. BeginDraw() を呼び出す。
3. Clear() や FillRectangle() などの描画命令を発行する。
4. EndDraw() を呼び出す。
5. 必要に応じて描画先を元に戻す。

## BeginDrawとEndDraw

BeginDraw() は描画処理の開始を示します。描画命令はこの呼び出しの後にまとめて発行します。

EndDraw() は描画処理を終了し、描画中に記録されたエラーを返します。Direct2Dでは、描画命令を発行した時点ではエラーが確定せず、EndDraw() で報告される場合があります。そのため、描画処理の結果を確認する場合は戻り値を確認してください。

~~~cs
var dc = devices.DeviceContext;

dc.BeginDraw();
dc.Clear(null);
dc.FillRectangle(rect, whiteBrush);
var result = dc.EndDraw();

if (result.Failure)
{
    // 描画に失敗した場合の処理
}
~~~

上記は描画の流れを示す例です。実際のエラー処理では、発生したHRESULTを記録し、原因に応じて処理を分けます。すべての失敗を無条件に無視すると、描画されない原因を特定できなくなります。

## 描画先（Target）

DeviceContext.Target は描画命令の出力先です。BitmapやCommandListなど、Direct2Dが描画先として扱える画像リソースを設定します。

たとえばCommandListへ描画する場合は、次のようになります。

~~~cs
var dc = devices.DeviceContext;
commandList = dc.CreateCommandList();

// 共有DeviceContextの元のTargetを保存する。
using var previousTarget = dc.Target;
try
{
    dc.Target = commandList;
    dc.BeginDraw();
    dc.Clear(null);
    dc.FillRectangle(rect, whiteBrush);
    var result = dc.EndDraw();
}
finally
{
    // 元のTargetへ復元する。
    dc.Target = previousTarget;
}
commandList.Close();
~~~

この例では、描画先をCommandListに切り替えています。描画後に Target を処理前の状態へ復元しないと、同じDeviceContextを使う後続処理の描画先に影響する可能性があります。YMM4の描画コンテキストはプラグインだけが所有するものではないため、変更した状態を放置しないことが重要です。

例外が発生する可能性がある処理では、try/finally を使い、描画先を復元する経路を確保してください。ただし、EndDraw() を呼び出す前に例外が発生した場合の後始末は、描画状態がどこまで進んだかを考慮して実装する必要があります。

## Clearの意味

Clear() は描画先全体を指定色で塗りつぶします。引数に null を指定すると透明色でクリアします。透明な背景を持つ図形や合成用画像を作る場合は、通常は透明クリアを使用します。

~~~cs
dc.BeginDraw();
dc.Clear(null); // 透明
dc.FillRectangle(rect, whiteBrush);
dc.EndDraw();
~~~

黒でクリアした場合は透明ではなく、不透明な黒い画素になります。後段で画像を合成する場合、透明背景にしたいのか、黒背景にしたいのかを区別してください。

## YMM4のプラグインで気を付けること

- DeviceContextはYMM4から渡されたものを使用します。
- 描画命令は BeginDraw() と EndDraw() の組として扱います。
- EndDraw() の戻り値を確認し、失敗を黙殺しないでください。
- Targetを変更した場合は、処理後に元の状態へ戻します。元のTargetが必ずしも `null` とは限らないため、変更前の値を保存してください。
- 描画先やブラシなどのリソースは、使用するDeviceContextとの対応関係を崩さないでください。
- 描画処理の途中で例外が発生しても、状態やリソースが残らないように設計します。

## よくある問題

### 描画結果が別の場所に出る

Targetが意図したリソースになっているか確認してください。また、描画後にTargetを戻しているか確認します。

### 透明にしたつもりなのに黒くなる

Clear() に黒色を指定していないか確認してください。透明にする場合は Clear(null) を使用します。

### 描画命令は実行されるが結果が出ない

EndDraw() の戻り値を確認してください。Direct2Dでは描画中に発生したエラーが EndDraw() で報告されることがあります。また、描画先のサイズや座標、ブラシの状態も確認します。

## まとめ

Direct2Dの描画は、描画先を決めてから BeginDraw()、描画命令、EndDraw() の順に進みます。YMM4のプラグインでは、共有されるDeviceContextの状態を不用意に残さないこと、描画終了時のエラーを確認することが重要です。
