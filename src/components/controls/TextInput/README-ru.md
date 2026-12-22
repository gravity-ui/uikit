<!--GITHUB_BLOCK-->

# TextInput

<!--/GITHUB_BLOCK-->

`TextInput` — поле для ввода текста, чисел и символов в одну строку. Подходит для форм, диалогов, поиска и фильтрации.

```tsx
import {TextInput} from '@gravity-ui/uikit';
```

## Внешний вид

Внешний вид `TextInput` задают свойства `view` и `pin`.

### Вид

`normal` — стандартное поле с обводкой. Используется по умолчанию.

<!--SANDBOX
import {TextInput} from '@gravity-ui/uikit';

export default function () {
    return <TextInput placeholder="Подсказка" />;
}
SANDBOX-->

`clear` — поле без обводки для использования в собственной обёртке.

<!--SANDBOX
import {TextInput} from '@gravity-ui/uikit';

export default function () {
    return <TextInput view="clear" placeholder="Подсказка" />;
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<TextInput view="normal" />
<TextInput view="clear" />
```

<!--/GITHUB_BLOCK-->

### Скругление углов

Свойство `pin` задаёт форму левого и правого краёв поля.

<!--SANDBOX
import {TextInput} from '@gravity-ui/uikit';

export default function () {
    return (
        <>
            <TextInput placeholder="Подсказка" pin="round-brick" />
            <TextInput placeholder="Подсказка" pin="brick-brick" />
            <TextInput placeholder="Подсказка" pin="brick-round" />
        </>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<TextInput pin="round-brick" />
<TextInput pin="brick-brick" />
<TextInput pin="brick-round" />
```

<!--/GITHUB_BLOCK-->

## Состояния

### Недоступное поле

Свойство `disabled` блокирует взаимодействие с полем.

<!--SANDBOX
import {TextInput} from '@gravity-ui/uikit';

export default function () {
    return <TextInput placeholder="Подсказка" disabled />;
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<TextInput disabled />
```

<!--/GITHUB_BLOCK-->

### Ошибка

Чтобы показать ошибку, задайте `validationState="invalid"`. Текст из `errorMessage` по умолчанию появляется под полем.
При `errorPlacement="inside"` сообщение появляется при наведении на иконку внутри поля.

<!--SANDBOX
import {TextInput} from '@gravity-ui/uikit';

export default function () {
    return (
        <>
            <TextInput
                placeholder="Подсказка"
                errorMessage="Сообщение об ошибке"
                validationState="invalid"
            />
            <TextInput
                placeholder="Подсказка"
                errorPlacement="inside"
                errorMessage="Сообщение об ошибке"
                validationState="invalid"
            />
        </>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<TextInput errorMessage="Сообщение об ошибке" validationState="invalid" />
<TextInput errorPlacement="inside" errorMessage="Сообщение об ошибке" validationState="invalid" />
```

<!--/GITHUB_BLOCK-->

## Размер

`s` — для таблиц и небольших карточек, где стандартное поле занимает слишком много места.

`m` — основной размер для большинства форм.

`l` — для шапок страниц, модальных и всплывающих окон.

`xl` — для промостраниц и лендингов.

<!--SANDBOX
import {TextInput} from '@gravity-ui/uikit';

export default function () {
    return (
        <>
            <TextInput placeholder="Подсказка" size="s" />
            <TextInput placeholder="Подсказка" size="m" />
            <TextInput placeholder="Подсказка" size="l" />
            <TextInput placeholder="Подсказка" size="xl" />
        </>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<TextInput size="s" />
<TextInput size="m" />
<TextInput size="l" />
<TextInput size="xl" />
```

<!--/GITHUB_BLOCK-->

## Подпись

Свойство `label` добавляет подпись перед вводимым значением.

- Если задано свойство `startContent`, подпись располагается после его содержимого.
- Подпись занимает не больше половины ширины поля.

<!--SANDBOX
import {TextInput} from '@gravity-ui/uikit';

export default function () {
    return (
        <>
            <TextInput placeholder="Подсказка" label="Подпись" />
            <TextInput placeholder="Подсказка" label="Очень длинная подпись с большим количеством символов" />
        </>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<TextInput label="Подпись" />
```

<!--/GITHUB_BLOCK-->

## Дополнительное содержимое

### В начале поля

Свойство `startContent` добавляет содержимое перед подписью `label` — слева от неё или справа в режиме [RTL](https://developer.mozilla.org/en-US/docs/Glossary/RTL).

<!--SANDBOX
import {Label, TextInput} from '@gravity-ui/uikit';

export default function () {
    return (
        <TextInput
            placeholder="Поиск"
            label="Подпись"
            startContent={<Label size="s">Слева</Label>}
        />
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<TextInput startContent={<Label>Слева</Label>} />
```

<!--/GITHUB_BLOCK-->

### В конце поля

Свойство `endContent` добавляет содержимое после кнопки очистки `hasClear` — справа от неё или слева в режиме [RTL](https://developer.mozilla.org/en-US/docs/Glossary/RTL).

<!--SANDBOX
import {Label, TextInput} from '@gravity-ui/uikit';

export default function () {
    return (
        <TextInput
            hasClear
            placeholder="Подсказка"
            endContent={<Label size="s">Справа</Label>}
        />
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<TextInput endContent={<Label>Справа</Label>} />
```

<!--/GITHUB_BLOCK-->

## Свойства

| Название        | Описание                                                           |                                  Тип                                  |  По умолчанию   |
| :-------------- | :----------------------------------------------------------------- | :-------------------------------------------------------------------: | :-------------: |
| autoComplete    | Атрибут `autocomplete` поля                                        |                          `boolean` `string`                           |                 |
| autoFocus       | Атрибут `autofocus` поля                                           |                               `boolean`                               |                 |
| className       | CSS-класс обёртки поля                                             |                               `string`                                |                 |
| controlProps    | HTML-атрибуты поля                                                 |             `React.InputHTMLAttributes<HTMLInputElement>`             |                 |
| controlRef      | React-ссылка на поле                                               |                     `React.Ref<HTMLInputElement>`                     |                 |
| defaultValue    | Начальное значение неуправляемого поля                             |                               `string`                                |                 |
| disabled        | Блокирует взаимодействие с полем                                   |                               `boolean`                               |     `false`     |
| endContent      | Содержимое после поля, кнопки очистки и иконки ошибки              |                           `React.ReactNode`                           |                 |
| errorMessage    | Текст ошибки                                                       |                               `string`                                |                 |
| errorPlacement  | Расположение сообщения об ошибке                                   |                          `outside` `inside`                           |    `outside`    |
| hasClear        | Показывает кнопку очистки поля                                     |                               `boolean`                               |     `false`     |
| id              | Атрибут `id` поля                                                  |                               `string`                                |                 |
| label           | Подпись перед вводимым значением                                   |                               `string`                                |                 |
| name            | Атрибут `name` поля. По умолчанию генерируется автоматически       |                               `string`                                |                 |
| note            | Примечание справа под полем, в одной строке с сообщением об ошибке |                           `React.ReactNode`                           |                 |
| onBlur          | Получает событие потери фокуса                                     |                              `function`                               |                 |
| onChange        | Получает событие изменения значения поля пользователем             |                              `function`                               |                 |
| onFocus         | Получает событие получения фокуса                                  |                              `function`                               |                 |
| onKeyDown       | Получает событие нажатия клавиши                                   |                              `function`                               |                 |
| onKeyUp         | Получает событие отпускания клавиши                                |                              `function`                               |                 |
| onUpdate        | Получает новое значение поля при вводе                             |                              `function`                               |                 |
| pin             | Форма краёв поля                                                   |                               `string`                                | `'round-round'` |
| placeholder     | Подсказка в пустом поле                                            |                               `string`                                |                 |
| qa              | Атрибут `data-qa` для тестов                                       |                               `string`                                |
| readOnly        | Запрещает редактирование значения                                  |                               `boolean`                               |     `false`     |
| size            | Размер поля                                                        |                       `"s"` `"m"` `"l"` `"xl"`                        |      `"m"`      |
| startContent    | Содержимое перед подписью и полем ввода                            |                           `React.ReactNode`                           |                 |
| tabIndex        | Атрибут `tabindex` поля                                            |                               `string`                                |                 |
| type            | Тип поля                                                           | `"email"` `"number"` `"password"` `"search"` `"tel"` `"text"` `"url"` |                 |
| validationState | Результат проверки значения                                        |                              `"invalid"`                              |                 |
| value           | Значение поля                                                      |                               `string`                                |                 |
| view            | Вид поля                                                           |                         `"normal"` `"clear"`                          |   `"normal"`    |

## CSS API

| Название                             | Описание                                                  |
| :----------------------------------- | :-------------------------------------------------------- |
| `--g-text-input-text-color`          | Цвет текста                                               |
| `--g-text-input-label-color`         | Цвет подписи                                              |
| `--g-text-input-placeholder-color`   | Цвет подсказки                                            |
| `--g-text-input-background-color`    | Цвет фона                                                 |
| `--g-text-input-border-radius`       | Радиус скругления углов                                   |
| `--g-text-input-border-width`        | Толщина границы                                           |
| `--g-text-input-border-color`        | Цвет границы                                              |
| `--g-text-input-border-color-hover`  | Цвет границы при наведении                                |
| `--g-text-input-border-color-active` | Цвет границы активного поля                               |
| `--g-text-input-focus-outline-color` | Цвет обводки при фокусе. По умолчанию обводка отсутствует |
