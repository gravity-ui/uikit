<!--GITHUB_BLOCK-->

# Slider

<!--/GITHUB_BLOCK-->

```tsx
import {Slider} from '@gravity-ui/uikit';
```

`Slider` (слайдер) — это настраиваемый и отзывчивый React-компонент, который позволяет пользователям выбирать одно значение или диапазон значений из заданного набора данных.

## Варианты слайдера

### Одиночный слайдер

Представляет собой слайдер с одним ползунком для выбора одного значения. Используется по умолчанию.

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <Slider />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider />
```

<!--/GITHUB_BLOCK-->

### Слайдер диапазона

Представляет собой слайдер с двумя ползунками для выбора диапазона. Для его использования необходимо задать `defaultValue` (для неконтролируемого компонента) или `value` (для контролируемого компонента) в виде массива.

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <Slider defaultValue={[20, 40]} />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider defaultValue={[20, 40]} />
```

<!--/GITHUB_BLOCK-->

## Состояния

### `Disabled` (отключен)

Состояние `Slider`, при котором пользователь не может взаимодействовать с компонентом.

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <Slider disabled />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider disabled={true} />
```

<!--/GITHUB_BLOCK-->

### Только чтение

При `readOnly` ползунки сохраняют фокус по Tab и получают `aria-readonly="true"`. Мышь, касания и клавиатура не меняют значение. Слайдер по-прежнему отображает изменения `value`. Если заданы и `disabled`, и `readOnly`, действует `disabled`.

### `Error` (ошибка)

Состояние `Slider`, которое указывает на некорректный ввод данных пользователем. Для изменения внешнего представления `Slider` примените свойство `validationState`, задав ему значение `"invalid"`. Каждый активный ползунок получит `aria-invalid="true"`. Дополнительно через свойство `errorMessage` можно добавить текст сообщения, который будет отображаться под компонентом.

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <>
            <Box width="100%" maxWidth={300}>
                <Slider validationState="invalid" />
            </Box>
            <Box width="100%" maxWidth={300}>
                <Slider validationState="invalid" errorMessage="Error message" />
            </Box>
        </>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider validationState={"invalid"} />
<Slider validationState={"invalid"} errorMessage="Error message" />
```

<!--/GITHUB_BLOCK-->

## Размер

Для изменения размера `Slider` используйте свойство `size`. Размер по умолчанию — `m`.

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <>
            <Box width="100%" maxWidth={300}>
                <Slider size="s" />
            </Box>
            <Box width="100%" maxWidth={300}>
                <Slider size="m" />
            </Box>
            <Box width="100%" maxWidth={300}>
                <Slider size="l" />
            </Box>
            <Box width="100%" maxWidth={300}>
                <Slider size="xl" />
            </Box>
        </>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider size="s" />
<Slider size="m" />
<Slider size="l" />
<Slider size="xl" />
```

<!--/GITHUB_BLOCK-->

## Значение

### Минимальное и максимальное значения

Свойства `min` и `max` определяют пределы диапазона, который может обрабатывать `Slider`. Эти свойства необходимы для установки границ выбираемых значений.

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <>
            <Box width="100%" maxWidth={300}>
                <Slider min={10} />
            </Box>
            <Box width="100%" maxWidth={300}>
                <Slider max={50} />
            </Box>
            <Box width="100%" maxWidth={300}>
                <Slider min={20} max={60} />
            </Box>
        </>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider min={10} />
<Slider max={50} />
<Slider min={20} max={60} />
```

<!--/GITHUB_BLOCK-->

### `Step` (шаг)

Свойство `step` компонента `Slider` задает величину шага между минимальным и максимальным значениями. Оно контролирует изменение значения при перемещении ползунка.

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <Slider step={10} />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider step={10} />
```

<!--/GITHUB_BLOCK-->

### Метки

Свойство `marks` задает количество визуальных меток компонента `Slider`, указывающих на разные значения в диапазоне от минимума до максимума. Данное свойство делает слайдер более удобным для пользователя и улучшает его визуальное оформление, особенно в тех случаях, когда необходимо обозначить конкретные интервалы. Значение по умолчанию — 2 (`min` и `max`). Его можно использовать двумя способами:

- Для задания количества визуальных меток на слайдере:

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <Slider marks={11} />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider marks={11} />
```

<!--/GITHUB_BLOCK-->

- Для указания массива значений меток на слайдере:

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <Slider marks={[0, 50, 100]} />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider marks={[0, 50, 100]} />
```

<!--/GITHUB_BLOCK-->

Если в свойстве `marks` указать `0` или пустой массив (`[]`), то все метки компонента `Slider` будут скрыты.

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <Slider marks={0} />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider marks={0} />
```

<!--/GITHUB_BLOCK-->

> Значение метки можно выбрать, даже если оно не соответствует шагу (`step`).

Формат отображения значений меток можно изменить с помощью свойства `marksFormat`.

#### Определение доступных значений

Установка свойства `step` в `null` позволяет задать конкретные значения, которые будут доступны на слайдере, вместо непрерывного диапазона. Это особенно полезно в случаях, когда выбор возможен только из заранее определенных дискретных значений. При такой настройке свойства `min`, `max` и `marks` позволяют задать массив чисел, представляющих собой те значения, которые пользователи могут выбрать при работе с компонентом `Slider`.

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <Slider marks={[10, 20, 50, 55, 65, 80]} step={null} />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider marks={[10, 20, 50, 55, 65, 80]} step={null} />
```

<!--/GITHUB_BLOCK-->

## Стартовая точка трека

Свойство `startPoint` позволяет задать стартовое значение, относительно которого будет заполняться трек слайдера. При использовании слайдера диапазона либо при использовании инвертированного слайдера, это свойство игнорируется.

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <Slider startPoint={50} />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider startPoint={50} />
```

<!--/GITHUB_BLOCK-->

## Инвертированный трек

Свойство `inverted` позволяет инвертировать положение трека на слайдере.
По умолчанию (так же, как и при `false`) слайдер отображает трек от `min` до указателя слайдера.
При значении свойства `true` трек будет отображаться от значения слайдера до `max`.
Данное свойство игнорируется для слайдера диапазона.
При установке значения данного свойства в `true` значение свойства `startPoint` будет проигнорировано.

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <Slider inverted />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider inverted />
```

<!--/GITHUB_BLOCK-->

## Тултип

Свойство `tooltipDisplay` в компоненте `Slider` управляет поведением отображения тултипа с текущим значением при взаимодействии пользователя со слайдером. Значение `auto` позволяет отображать тултип только при наведении курсора на ползунок компонента `Slider` или получении компонентом фокуса.

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <Slider tooltipDisplay="on" />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider tooltipDisplay="on" />
```

<!--/GITHUB_BLOCK-->

Формат отображения значения тултипа можно изменить с помощью свойства `tooltipFormat`. Если не указать `tooltipformat`, то для отображения значения в тултипе будет использовано свойство `marksFormat`.

## Формы

По умолчанию сброс формы возвращает слайдер к начальному значению, в том числе без `name` или с `name=""`. Чтобы связать слайдер с внешней формой, передайте её идентификатор в `form`.

Задайте непустое `name`, чтобы отправлять значение слайдера. Для диапазона форма отправляет два значения с одним именем. В режиме `readOnly` значение отправляется, при `disabled` — нет.

Используйте `<Slider disableForm />`, чтобы исключить слайдер из отправки и сброса формы. Слайдер остаётся интерактивным и игнорирует `name` и `form`.

## Свойства

| Имя                                         | Описание                                                                                                                                                                                            |                         Тип                          | Значение по умолчанию |
| :------------------------------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------: | :-------------------: |
| apiRef                                      | Ссылка на свойства `focus` and `blur` компонента `Slider`.                                                                                                                                          |                `RefObject<SliderRef>`                |                       |
| aria-describedby                            | ID элемента, описывающего ползунок, или IDs для ползунков диапазона                                                                                                                                 |             `string` `[string, string]`              |                       |
| autoFocus                                   | Атрибут `autofocus` для контрола.                                                                                                                                                                   |                      `boolean`                       |                       |
| className                                   | Имя класса обертки контрола.                                                                                                                                                                        |                       `string`                       |                       |
| [defaultValue](#варианты-слайдера)          | Значение по умолчанию для контрола, используемое при неконтролируемом состоянии компонента. Если не заполнено, то использует мимнимальное значение слайдера                                         |             `number` `[number, number]`              |                       |
| [disabled](#disabled-отключен)              | Указывает на то, что пользователь не может взаимодействовать с контролом.                                                                                                                           |                      `boolean`                       |        `false`        |
| [disableForm](#формы)                       | Исключает слайдер из отправки и сброса формы                                                                                                                                                        |                      `boolean`                       |        `false`        |
| [errorMessage](#error-ошибка)               | Отображаемый текст ошибки.                                                                                                                                                                          |                       `string`                       |                       |
| form                                        | Идентификатор связанной формы                                                                                                                                                                       |                       `string`                       |                       |
| [marks](#метки)                             | Текстовые метки под слайдером. В данном свойстве можно задать количество меток или массив значений, для которых они должны отображаться. При указании `0` или `[]` метки не отображаются.           |                 `number` `number[]`                  |          `2`          |
| [marksFormat](#метки)                       | Определяет форматирование отображаемого значения метки.                                                                                                                                             |             `(value: number) => string`              |                       |
| [max](#минимальное-и-максимальное-значения) | Максимальное значение компонента.                                                                                                                                                                   |                       `number`                       |         `100`         |
| [min](#минимальное-и-максимальное-значения) | Минимальное значение компонента.                                                                                                                                                                    |                       `number`                       |          `0`          |
| name                                        | Имя поля для отправки значения слайдера                                                                                                                                                             |                       `string`                       |                       |
| onBlur                                      | Срабатывает, когда контрол теряет фокус. Передает событие фокуса в качестве аргумента обратного вызова.                                                                                             | `((e: FocusEvent<HTMLDivElement, Element>) => void)` |                       |
| onUpdate                                    | Получает новое значение при изменении пользователем или в результате сброса формы.                                                                                                                  |   `((value: number \| [number, number]) => void)`    |                       |
| onUpdateComplete                            | Получает значение при завершении взаимодействия или сбросе связанной формы, даже если при сбросе значение не изменилось.                                                                            |   `((value: number \| [number, number]) => void)`    |                       |
| onFocus                                     | Срабатывает, когда контрол получает фокус. Передает событие фокуса в качестве аргумента обратного вызова.                                                                                           | `((e: FocusEvent<HTMLDivElement, Element>) => void)` |                       |
| readOnly                                    | Запрещает менять значение и сохраняет возможность фокусировки                                                                                                                                       |                      `boolean`                       |        `false`        |
| [size](#размер)                             | Размер контрола.                                                                                                                                                                                    |               `"s"` `"m"` `"l"` `"xl"`               |         `"m"`         |
| [step](#step-шаг)                           | Величина, на которую изменяется значение слайдера при каждом перемещении ползунка. Если установить значение `null`, в качестве шагов будет использоваться свойство `marks`.                         |                   `number` `null`                    |          `1`          |
| [startPoint](#стартовая-точка-трека)        | Задает стартовое значение, относительно которого будет заполняться трек слайдера. При использовании слайдера диапазона либо при использовании инвертированного слайдера, это свойство игнорируется. |                       `number`                       |                       |
| [inverted](#инвертированный-трек)           | Инвертированное отображение трека (от текущего значения до `max`).                                                                                                                                  |                      `boolean`                       |                       |
| tabIndex                                    | Атрибут `tabIndex` для контрола.                                                                                                                                                                    |             `number` `[number, number]`              |                       |
| [tooltipDisplay](#тултип)                   | Управляет поведением отображения тултипа.                                                                                                                                                           |                  `off` `on` `auto`                   |         `off`         |
| [tooltipFormat](#тултип)                    | Определяет форматирование отображаемого значения тултипа. Если значение не задано, используется `marksFormat`.                                                                                      |             `(value: number) => string`              |                       |
| [validationState](#error-ошибка)            | Состояние валидации.                                                                                                                                                                                |                     `"invalid"`                      |                       |
| [value](#варианты-слайдера)                 | Значение контрола.                                                                                                                                                                                  |             `number` `[number, number]`              |                       |

## CSS API

В состояниях `disabled` и `invalid` ручка сохраняет цвет `--g-slider-handle-background-color`, если для этого состояния не задан отдельный цвет фона.

| Имя                                           | Описание                                                                                                                |
| :-------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------- |
| `--g-slider-rail-size`                        | Высота (толщина) рельса и закрашенного трека                                                                            |
| `--g-slider-rail-background-color`            | Цвет фона рельса                                                                                                        |
| `--g-slider-rail-background-color-disabled`   | Цвет фона рельса в состоянии `disabled`                                                                                 |
| `--g-slider-rail-background-color-error`      | Цвет фона рельса в состоянии `invalid`                                                                                  |
| `--g-slider-track-background-color`           | Цвет закрашенного трека                                                                                                 |
| `--g-slider-handle-size`                      | Диаметр ручки                                                                                                           |
| `--g-slider-handle-background-color`          | Цвет центра ручки                                                                                                       |
| `--g-slider-handle-border-color`              | Цвет обводки ручки                                                                                                      |
| `--g-slider-handle-border-width`              | Толщина обводки ручки                                                                                                   |
| `--g-slider-handle-background-color-disabled` | Цвет центра ручки в состоянии `disabled`                                                                                |
| `--g-slider-handle-background-color-error`    | Цвет центра ручки в состоянии `invalid`                                                                                 |
| `--g-slider-handle-focus-outline-color`       | Цвет кольца фокуса ручки                                                                                                |
| `--g-slider-handle-focus-outline-color-error` | Цвет кольца фокуса ручки в состоянии `invalid`                                                                          |
| `--g-slider-dot-size`                         | Диаметр точки метки                                                                                                     |
| `--g-slider-dot-background-color`             | Цвет точки метки                                                                                                        |
| `--g-slider-edge-offset`                      | Выступ дорожки и заливки за центр ручки в крайнем положении (по умолчанию — половина заданного диаметра ручки слайдера) |
| `--g-slider-mark-space`                       | Вертикальное пространство под рельсом, зарезервированное под метки                                                      |
| `--g-slider-part-pointer-events`              | Обработка событий указателя на дорожке, заливке, ползунках, подписях и точках меток                                     |
| `--g-slider-track-body-background-color`      | Фон заполненной части дорожки без выступа у края                                                                        |
| `--g-slider-track-paint-width`                | Ширина заливки, которую рисует псевдоэлемент `::before` трека                                                           |
| `--g-slider-mark-offset`                      | Отступ контейнера меток от нижней границы слайдера                                                                      |
| `--g-slider-mark-line-height`                 | Высота строки подписи метки                                                                                             |
| `--g-slider-track-visibility`                 | Видимость заливки в состояниях `disabled` и `invalid`                                                                   |
| `--g-slider-handle-inset`                     | Отступ ползунка и тултипа от начала строки при равных `min` и `max`                                                     |
