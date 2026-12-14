# CommandListで描画結果を保持する

## CommandListとは

ID2D1CommandList は、Direct2Dの描画命令を記録しておくための画像リソースです。通常の描画先Bitmapのように画素そのものを直接保持するのではなく、描画命令を後から再生できる形で記録します。記録内容は、すべてのリソースを静的に複製するわけではありません。BitmapやEffectは実際のリソースへの参照として保持されます。Brush自体は値として記録されますが、BitmapBrushが使用するBitmapやGradientBrushが使用するGradientStopCollectionは参照されます。Geometry、StrokeStyle、Meshは不変オブジェクトとして値渡しされます。そのため、CommandListが参照するBitmapやEffectなどの寿命も管理する必要があります。

YMM4の図形プラグインでは、描画結果をCommandListに記録し、ID2D1Image として Output から返す構成が使われています。

## CommandListを作成して描画する

基本的な流れは次の通りです。

1. DeviceContextからCommandListを作成する。
2. CommandListをDeviceContextのTargetに設定する。
3. BeginDrawを呼ぶ。
4. 描画命令を発行する。
5. EndDrawを呼ぶ。
6. Targetを処理前の状態へ復元する。
7. CommandListをCloseする。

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
    dc.FillRectangle(rect, brush);
    var result = dc.EndDraw();
}
finally
{
    // 元のTargetへ復元する。
    dc.Target = previousTarget;
}
commandList.Close();
~~~

Close() を呼ぶことで、記録した描画命令が確定します。Close前のCommandListを完成済みの出力として扱わないでください。

## CommandListをOutputとして返す

CommandListは ID2D1Image として扱えるため、YMM4の描画ソースのOutputとして返せます。

~~~cs
public ID2D1Image Output =>
    commandList ?? throw new InvalidOperationException(
        "Updateを呼び出してからOutputを参照してください。");
~~~

この例では、UpdateでCommandListが作成される前にOutputを参照すると例外になります。YMM4側からの呼び出し順序を踏まえ、初期状態でも安全に扱えるようにする必要があります。

## キャッシュとして使う

CommandListの利点の一つは、同じ描画結果を再利用できることです。たとえば、図形のサイズや色が変わっていない場合は前回のCommandListを使い続けられます。

~~~cs
if (commandList is not null && this.size == currentSize)
    return;

commandList?.Dispose();
commandList = devices.DeviceContext.CreateCommandList();
~~~

キャッシュ判定には、描画結果に影響する値をすべて含める必要があります。サイズだけでなく、色、頂点、画像、変換行列などが描画に関係するなら、それらの変更も検出します。

## Bitmapとの違い

CommandListとBitmapはいずれも ID2D1Image として扱えますが、保持しているものが異なります。

| 項目 | CommandList | Bitmap |
|:--|:--|:--|
| 保持するもの | 描画命令 | ピクセルデータ |
| 主な用途 | 描画処理の記録と再利用 | 画像データの保持 |
| 内容の更新 | 命令を再記録する | ピクセルを書き換える、または作り直す |
| 画像としての利用 | DrawImageなどで描画可能 | DrawImageなどで描画可能 |

どちらが適切かは、描画内容を命令として再利用したいのか、確定したピクセル画像として扱いたいのかで決まります。

## Dispose

CommandListはデバイス依存リソースです。作り直す場合は古いCommandListを先に破棄し、描画ソースが不要になったときにも Dispose() します。

~~~cs
public void Dispose()
{
    commandList?.Dispose();
    commandList = null;
}
~~~

CommandListをOutputとして外部へ渡す場合、Outputの参照を誰が所有するかを明確にしてください。YMM4側が参照している間に元のリソースを破棄しないよう、APIの呼び出しタイミングと所有権を確認します。

## よくある問題

### CommandListが空になる

描画先にCommandListを設定したか、BeginDrawとEndDrawを呼んだか、最後にCloseしたかを確認します。

### 前のフレームの内容が残る

再利用時に描画内容を更新する必要があるのか、古いCommandListを破棄して新しいものを作るべきかを確認します。CommandListはピクセルバッファではなく描画命令の記録です。

### メモリやGPUリソースの使用量が増える

更新のたびに古いCommandListを破棄しているか確認してください。キャッシュ対象の値が変わらない場合は再生成を省略します。

## まとめ

CommandListは描画命令と関連リソースへの参照を記録し、画像として再利用するためのリソースです。YMM4の図形プラグインではOutputとして返せますが、描画の開始・終了・Close、キャッシュ条件、Disposeを正しく管理してください。
