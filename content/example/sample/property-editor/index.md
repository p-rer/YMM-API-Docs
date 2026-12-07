# プロパティエディタ

## 標準コントロールと独自WPFコントロール

このサンプルは、YMM4のアイテム編集欄にプロパティを表示する方法と、標準コントロールにない独自の編集UIを追加する方法を示します。中心となるのは `SampleParameterClass` と、`PropertyEditorAttribute2` を継承する属性クラスです。

### 1. 標準のプロパティエディタを指定する

YMM4の標準コントロールは、プロパティに `Display` と編集コントロール属性を付けて指定します。

[SampleParameterClass.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/PropertyEditor/SampleParameterClass.cs)より引用

```cs
[Display(GroupName = "グループ名", Name = "アニメーション")]
[AnimationSlider("F0", "%", 0, 100)]
public Animation Animation { get; } = new Animation(100, 0, 100);

[Display(GroupName = "グループ名", Name = "色")]
[ColorPicker]
public Color Color { get => color; set => Set(ref color, value); }

[Display(GroupName = "グループ名", Name = "ファイル")]
[FileSelector(YukkuriMovieMaker.Settings.FileGroupType.ImageItem)]
public string File { get => file; set => Set(ref file, value); }
```

- `Display` は項目名・説明・グループなど、編集欄での表示情報を定義します。
- `AnimationSlider`、`ColorPicker`、`FileSelector` などの属性が、値の編集に使うUIを選択します。
- 数値入力には `TextBoxSlider`、列挙型には `EnumComboBox`、フォントには `FontComboBox`、テキストには `TextEditor`、真偽値には `ToggleSlider` などを指定できます。
- 子クラスのプロパティを展開する場合は、親プロパティの `Display(AutoGenerateField = true)` を使用します。

### 2. PropertyEditorAttribute2で独自コントロールを登録する

独自UIを追加する場合、WPFコントロールだけでなく、そのコントロールを生成して対象プロパティへBindingする属性クラスも実装します。

[IncreaseDecreaseButtonAttribute.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/PropertyEditor/CustomPropertyEditor/IncreaseDecreaseButtonAttribute.cs)より引用

```cs
internal class IncreaseDecreaseButtonAttribute : PropertyEditorAttribute2
{
    public override FrameworkElement Create()
    {
        return new IncreaseDecreaseButton();
    }

    public override void SetBindings(FrameworkElement control, ItemProperty[] itemProperties)
    {
        var editor = (IncreaseDecreaseButton)control;
        editor.SetBinding(
            IncreaseDecreaseButton.ValueProperty,
            ItemPropertiesBinding.Create(itemProperties));
    }

    public override void ClearBindings(FrameworkElement control)
    {
        BindingOperations.ClearBinding(control, IncreaseDecreaseButton.ValueProperty);
    }
}
```

- `Create` は編集欄に配置するWPFコントロールを生成します。
- `SetBindings` は編集対象の `ItemProperty[]` をコントロールの依存関係プロパティへ結び付けます。`ItemPropertiesBinding.Create` を使用するため、複数アイテム選択時の編集にも対応します。
- `ClearBindings` はコントロールを再利用・破棄する際にBindingを解除します。

### 3. IPropertyEditorControlで編集操作をUndo/Redoへ接続する

[IncreaseDecreaseButton.xaml.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/PropertyEditor/CustomPropertyEditor/IncreaseDecreaseButton.xaml.cs)より引用

```cs
public partial class IncreaseDecreaseButton : UserControl, IPropertyEditorControl
{
    public int Value
    {
        get => (int)GetValue(ValueProperty);
        set => SetValue(ValueProperty, value);
    }

    public static readonly DependencyProperty ValueProperty =
        DependencyProperty.Register(
            nameof(Value), typeof(int), typeof(IncreaseDecreaseButton),
            new FrameworkPropertyMetadata(
                0, FrameworkPropertyMetadataOptions.BindsTwoWayByDefault));

    public event EventHandler? BeginEdit;
    public event EventHandler? EndEdit;
}
```

`Value` はWPFの依存関係プロパティとして公開され、Bindingの対象になります。`IPropertyEditorControl` の `BeginEdit` と `EndEdit` は、値の変更操作の開始・終了をYMM4側へ通知するために使われます。サンプルの増減コマンドでは、値を書き換える前に `BeginEdit`、書き換え後に `EndEdit` を呼び出すことで、操作をUndo/Redoの単位として扱います。

### 4. SampleListEditorで複数選択リストを編集する

リストエディタは `ImmutableList<SampleEntry>` を対象とし、複数選択・追加・削除・並べ替えを提供します。属性クラスは編集対象プロパティをコントロールへ渡し、コントロール側は各アイテムのリストを更新します。

[SampleListEditor.xaml.cs](https://github.com/manju-summoner/YukkuriMovieMaker4PluginSamples/blob/master/YMM4SamplePlugin/PropertyEditor/CustomPropertyEditor/SampleListEditor.xaml.cs)より引用

```cs
void EditAll(Func<ImmutableList<SampleEntry>,
    ImmutableList<SampleEntry>?> edit)
{
    if (ItemProperties is null)
        return;

    BeginEdit?.Invoke(this, EventArgs.Empty);
    foreach (var itemProperty in ItemProperties)
    {
        var entries = itemProperty.GetValue<ImmutableList<SampleEntry>>();
        if (entries is null)
            continue;
        var newEntries = edit(entries);
        if (newEntries is not null)
            itemProperty.SetValue(newEntries);
    }
    EndEdit?.Invoke(this, EventArgs.Empty);
}
```

- `ItemProperties` には、同時編集対象となる各アイテムのプロパティが格納されます。
- `EditAll` は同じ編集関数を各アイテムのリストへ適用し、変更を一つの編集操作として囲みます。
- リストは要素を直接変更するのではなく、新しいImmutableListを作ってプロパティ全体を差し替えます。
- 並べ替えでは元の `SampleEntry` インスタンスを新しいリストへ移すため、ListBoxの選択状態が同じ要素に追従します。

### 実装の構成

標準コントロールは属性を付けるだけで利用できますが、独自コントロールでは「WPFコントロール」「プロパティエディタ属性」「Binding」「編集開始・終了通知」を組み合わせる必要があります。サンプルの2つの独自コントロールは、単一値の編集とコレクションの編集という異なるケースを示しています。
