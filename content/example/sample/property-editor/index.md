# プロパティエディタ

プロパティエディタサンプルは、YMM4のアイテム編集欄で利用できる標準コントロールと、独自の編集コントロールを実装する方法をまとめたものです。設定値をどのUIで編集させるかを理解する際の参照になります。

## 標準コントロール

`SampleParameterClass` には、アニメーションスライダー、数値スライダー、色選択、フォルダー・ファイル選択、列挙型、フォント、テキスト、トグルなどのプロパティが定義されています。各プロパティには `Display` 属性で項目名や説明を付け、`AnimationSlider` や `ColorPicker` などの編集コントロール属性で表示形式を指定します。

| コントロール | 用途 |
| --- | --- |
| `AnimationSlider` | キーフレームで変化する値 |
| `TextBoxSlider` | 数値入力とスライダー |
| `ColorPicker` | 色の選択 |
| `DirectorySelector` / `FileSelector` | フォルダー・ファイルの選択 |
| `EnumComboBox` | enum値の選択 |
| `FontComboBox` | フォントの選択 |
| `TextEditor` | テキストの編集 |
| `ToggleSlider` | bool値の切り替え |

子クラスのプロパティも編集欄に展開する場合は、親プロパティの `Display` 属性に `AutoGenerateField = true` を指定する例が示されています。

## 独自コントロール

独自コントロールは、WPFのControlと、それを生成・バインドする `PropertyEditorAttribute2` 派生属性を組み合わせて実装します。コントロール側は `IPropertyEditorControl` または `IPropertyEditorControl2` を実装し、値の変更をYMM4の編集処理へ通知します。

### 増減ボタン

`IncreaseDecreaseButton` は整数値を増減させるWPF UserControlです。依存関係プロパティとして値を公開し、変更前後に `BeginEdit` と `EndEdit` を発生させることで、編集操作をUndo/Redoの対象にします。対応するAttributeはコントロールを生成し、対象プロパティとのBindingを設定します。

### リストエディタ

`SampleListEditor` は、複数選択・追加・削除・並べ替えを扱うリスト編集コントロールです。複数の選択アイテムに対するプロパティ編集を扱い、変更をImmutableListの差し替えとして反映します。Undo/Redoでリスト自体が復元される構造を利用し、選択中の要素を維持する実装例になっています。

## 関連コード

- [SampleParameterClass.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/PropertyEditor/SampleParameterClass.cs)
- [CustomPropertyEditor](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/tree/master/YMM4SamplePlugin/PropertyEditor/CustomPropertyEditor)
- [上流README](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/PropertyEditor/README.md)
