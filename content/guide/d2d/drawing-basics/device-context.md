# 4. DeviceContextとは何か

## DeviceContextの役割

ID2D1DeviceContext は、Direct2Dの描画命令を発行する中心的なオブジェクトです。ブラシやBitmapなどの描画用リソースを作成し、描画先を設定し、図形や画像を描画します。

YMM4のプラグインでは、通常 IGraphicsDevicesAndContext の DeviceContext プロパティから取得します。

~~~cs
public SampleShapeSource(IGraphicsDevicesAndContext devices)
{
    var dc = devices.DeviceContext;
}
~~~

YMM4が管理する描画環境を利用するため、プラグイン側でD3DデバイスやDirect2Dデバイスを独自に初期化する必要はありません。独自に別のデバイスを作成すると、YMM4から渡された画像やリソースと互換性がなくなる可能性があります。

## Device、DeviceContext、Factoryの関係

Direct2D 1.1以降では、概念的には次の関係になります。

Factory → Device → DeviceContext

- Factoryは、Geometryなどデバイス非依存リソースの生成に使います。
- Deviceは、Direct2Dが利用するデバイスを表します。
- DeviceContextは、実際の描画命令を発行し、デバイス依存リソースを作成します。

YMM4では、これらへのアクセスを IGraphicsDevicesAndContext およびその基底インターフェースから提供しています。FactoryやDeviceをプラグイン内で勝手に作り直すのではなく、渡された環境を一貫して使用してください。

## DeviceContextが持つ状態

DeviceContextは単なる描画関数の集合ではありません。描画先や変換行列、クリップ領域、描画単位など、後続の描画に影響する状態を持ちます。

たとえば、次の操作はDeviceContextの状態を変更します。

- Targetの変更
- Transformの変更
- クリップ領域のPush/Pop
- 描画単位やアンチエイリアス設定の変更

状態を変更した場合は、必要な範囲で元に戻してください。特にYMM4から渡されるDeviceContextは、他の描画処理でも利用される可能性があります。

## リソースの生成元を揃える

BrushやBitmapなどのデバイス依存リソースは、使用するDeviceContextと同じデバイス系列で作成する必要があります。異なるDeviceContextから作ったリソースを混ぜると、描画時に失敗することがあります。

~~~cs
var dc = devices.DeviceContext;
var brush = dc.CreateSolidColorBrush(new(1f, 1f, 1f, 1f));
~~~

このブラシは、上記のdcに対応するリソースです。別のデバイスで作られたDeviceContextへ流用する前提で保持しないでください。

## YMM4プラグインでの扱い

IGraphicsDevicesAndContext はYMM4から描画処理用クラスへ渡されます。たとえば図形プラグインの CreateShapeSource や映像エフェクトのプロセッサー生成時に受け取ります。

プラグイン側では、次のように役割を分けます。

1. YMM4から渡された IGraphicsDevicesAndContext を受け取る。
2. そこから DeviceContext やFactoryへアクセスする。
3. 対応するコンテキストから必要なリソースを作成する。
4. 描画処理でリソースを使用する。
5. 使用し終わったリソースを Dispose() する。

## 注意点

- DeviceContextは描画状態を持つため、状態変更を放置しないでください。
- デバイス依存リソースは、そのリソースを作成したデバイス系列で使用してください。
- YMM4から渡されたDeviceContextを、プラグイン独自の初期化処理で置き換えないでください。
- DeviceContextの寿命と、そのContextから作成したリソースの寿命を混同しないでください。

## まとめ

DeviceContextはDirect2Dの描画処理の中心です。YMM4プラグインでは、YMM4から渡されたコンテキストを使用し、そこから作成したリソースを適切な寿命で管理することが基本になります。
