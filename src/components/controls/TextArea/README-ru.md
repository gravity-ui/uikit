<!--GITHUB_BLOCK-->

# TextArea

<!--/GITHUB_BLOCK-->

`TextArea` — поле для ввода многострочного текста в форме или диалоге, например описания или сообщения.

```tsx
import {TextArea} from '@gravity-ui/uikit';
```

## Внешний вид

Внешний вид `TextArea` задают свойства `view` и `pin`.

### Вид

`normal` — стандартное поле с обводкой. Используется по умолчанию.

<!--SANDBOX
import {TextArea} from '@gravity-ui/uikit';

export default function () {
    return <TextArea placeholder="Подсказка" />;
}
SANDBOX-->

`clear` — поле без обводки для использования в собственной обёртке.

<!--SANDBOX
import {TextArea} from '@gravity-ui/uikit';

export default function () {
    return <TextArea view="clear" placeholder="Подсказка" />;
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<TextArea view="normal" />
<TextArea view="clear" />
```

<!--/GITHUB_BLOCK-->

### Скругление углов

Свойство `pin` задаёт форму левого и правого краёв поля.

<!--SANDBOX
import {TextArea} from '@gravity-ui/uikit';

export default function () {
    return (
        <>
            <TextArea placeholder="Подсказка" pin="round-brick" />
            <TextArea placeholder="Подсказка" pin="brick-brick" />
            <TextArea placeholder="Подсказка" pin="brick-round" />
        </>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<TextArea pin="round-brick" />
<TextArea pin="brick-brick" />
<TextArea pin="brick-round" />
```

<!--/GITHUB_BLOCK-->

## Состояния

### Недоступное поле

Свойство `disabled` блокирует взаимодействие с полем.

<!--SANDBOX
import {TextArea} from '@gravity-ui/uikit';

export default function () {
    return <TextArea placeholder="Подсказка" disabled />;
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<TextArea disabled />
```

<!--/GITHUB_BLOCK-->

### Ошибка

Чтобы показать ошибку, задайте `validationState="invalid"`.
В свойстве `errorMessage` можно передать текст ошибки. Он появится под полем.

<!--SANDBOX
import {TextArea} from '@gravity-ui/uikit';

export default function () {
    return (
        <>
            <TextArea
                placeholder="Подсказка"
                errorMessage="Сообщение об ошибке"
                validationState="invalid"
            />
            <TextArea
                view="clear"
                placeholder="Подсказка"
                errorMessage="Сообщение об ошибке"
                validationState="invalid"
            />
        </>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<TextArea errorMessage="Сообщение об ошибке" validationState="invalid" />
```

<!--/GITHUB_BLOCK-->

## Размер

`s` — для таблиц и небольших карточек, где стандартное поле занимает слишком много места.

`m` — основной размер для большинства форм.

`l` — для шапок страниц, модальных и всплывающих окон.

`xl` — для промостраниц и лендингов.

<!--SANDBOX
import {TextArea} from '@gravity-ui/uikit';

export default function () {
    return (
        <>
            <TextArea placeholder="Подсказка" size="s" />
            <TextArea placeholder="Подсказка" size="m" />
            <TextArea placeholder="Подсказка" size="l" />
            <TextArea placeholder="Подсказка" size="xl" />
        </>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<TextArea size="s" />
<TextArea size="m" />
<TextArea size="l" />
<TextArea size="xl" />
```

<!--/GITHUB_BLOCK-->

## Количество строк

Свойство `rows` фиксирует число видимых строк и отключает автоматический расчёт высоты. Для автоматической высоты задайте границы через `minRows` и `maxRows`.
Чтобы задать высоту через `className` или `style`, укажите `rows={1}`.

<!--SANDBOX
import {TextArea} from '@gravity-ui/uikit';

export default function () {
    return (
        <>
            <div>
                rows = 2
                <TextArea placeholder="Подсказка" rows={2} />
            </div>
            <div>
                minRows = 2
                <TextArea placeholder="Подсказка" minRows={2} />
            </div>
            <div>
                maxRows = 2
                <TextArea placeholder="Подсказка" maxRows={2} />
            </div>
            <div>
                height = 200px
                <TextArea placeholder="Подсказка" rows={1} style={{height: 200}} />
            </div>
        </>
    );
}
SANDBOX-->

## Изменение размера поля

Чтобы пользователь мог менять размер поля, передайте CSS-свойство `resize` через `controlProps.style`. Если можно менять высоту, задайте `rows`, чтобы отключить её автоматический расчёт.

<!--SANDBOX
import {TextArea} from '@gravity-ui/uikit';

export default function () {
    return (
        <TextArea
            rows={4}
            placeholder="Подсказка"
            style={{width: 'auto', maxWidth: '100%'}}
            controlProps={{style: {resize: 'both'}}}
        />
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<TextArea rows={4} controlProps={{style: {resize: 'both'}}} />
```

<!--/GITHUB_BLOCK-->

## Свойства

| Название        | Описание                                                           |                         Тип                         |  По умолчанию   |
| :-------------- | :----------------------------------------------------------------- | :-------------------------------------------------: | :-------------: |
| autoComplete    | Атрибут `autocomplete` поля                                        |                 `boolean` `string`                  |                 |
| autoFocus       | Атрибут `autofocus` поля                                           |                      `boolean`                      |                 |
| className       | CSS-класс обёртки поля                                             |                      `string`                       |                 |
| controlProps    | HTML-атрибуты поля                                                 | `React.TextareaHTMLAttributes<HTMLTextAreaElement>` |                 |
| controlRef      | React-ссылка на поле                                               |          `React.Ref<HTMLTextAreaElement>`           |                 |
| defaultValue    | Начальное значение неуправляемого поля                             |                      `string`                       |                 |
| disabled        | Блокирует взаимодействие с полем                                   |                      `boolean`                      |     `false`     |
| errorMessage    | Текст ошибки                                                       |                      `string`                       |                 |
| hasClear        | Показывает кнопку очистки поля                                     |                      `boolean`                      |     `false`     |
| id              | Атрибут `id` поля                                                  |                      `string`                       |                 |
| maxRows         | Максимальное число видимых строк. Игнорируется, если задано `rows` |                      `number`                       |                 |
| minRows         | Минимальное число видимых строк. Игнорируется, если задано `rows`  |                      `number`                       |                 |
| name            | Атрибут `name` поля. По умолчанию генерируется автоматически       |                      `string`                       |                 |
| note            | Примечание справа под полем, в одной строке с сообщением об ошибке |                  `React.ReactNode`                  |                 |
| onBlur          | Получает событие потери фокуса                                     |                     `function`                      |                 |
| onChange        | Получает событие изменения значения поля пользователем             |                     `function`                      |                 |
| onFocus         | Получает событие получения фокуса                                  |                     `function`                      |                 |
| onKeyDown       | Получает событие нажатия клавиши                                   |                     `function`                      |                 |
| onKeyUp         | Получает событие отпускания клавиши                                |                     `function`                      |                 |
| onUpdate        | Получает новое значение поля при вводе                             |                     `function`                      |                 |
| pin             | Форма краёв поля                                                   |                      `string`                       | `"round-round"` |
| placeholder     | Подсказка в пустом поле                                            |                      `string`                       |                 |
| qa              | Атрибут `data-qa` для тестов                                       |                      `string`                       |                 |
| readOnly        | Запрещает редактирование значения                                  |                      `boolean`                      |     `false`     |
| rows            | Число видимых строк. По умолчанию высота зависит от содержимого    |                      `number`                       |                 |
| size            | Размер поля                                                        |              `"s"` `"m"` `"l"` `"xl"`               |      `"m"`      |
| tabIndex        | Атрибут `tabindex` поля                                            |                      `string`                       |                 |
| validationState | Результат проверки значения                                        |                     `"invalid"`                     |                 |
| value           | Значение поля                                                      |                      `string`                       |                 |
| view            | Вид поля                                                           |                `"normal"` `"clear"`                 |   `"normal"`    |

## CSS API

| Название                            | Описание                                                  |
| :---------------------------------- | :-------------------------------------------------------- |
| `--g-text-area-text-color`          | Цвет текста                                               |
| `--g-text-area-placeholder-color`   | Цвет подсказки                                            |
| `--g-text-area-background-color`    | Цвет фона                                                 |
| `--g-text-area-border-radius`       | Радиус скругления углов                                   |
| `--g-text-area-border-width`        | Толщина границы                                           |
| `--g-text-area-border-color`        | Цвет границы                                              |
| `--g-text-area-border-color-hover`  | Цвет границы при наведении                                |
| `--g-text-area-border-color-active` | Цвет границы активного поля                               |
| `--g-text-area-focus-outline-color` | Цвет обводки при фокусе. По умолчанию обводка отсутствует |
