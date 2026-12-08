<!--GITHUB_BLOCK-->

# SliderInput

<!--/GITHUB_BLOCK-->

```tsx
import {SliderInput} from '@gravity-ui/uikit';
```

`SliderInput` — числовой контрол, объединяющий текстовое поле и примыкающий к его нижней границе слайдер: пользователь может либо ввести точное значение, либо выбрать его перетаскиванием ручки слайдера.

Поле сохраняет введённый текст, включая лишние цифры. Слайдер и форма используют последнее принятое значение. По `Enter` или при потере фокуса поле выбирает ближайшее допустимое число. Если введено не число, поле возвращает прежнее значение.

## Использование

По умолчанию `SliderInput` неуправляемый, начальное значение задаётся через `defaultValue`:

<!--SANDBOX
import {Box, SliderInput} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <SliderInput defaultValue={50} aria-label="Значение" />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<SliderInput defaultValue={50} aria-label="Значение" />
```

<!--/GITHUB_BLOCK-->

Для управляемого режима передайте `value` и обновляйте его в `onUpdate`:

```tsx
const [value, setValue] = React.useState(50);

<SliderInput value={value} onUpdate={setValue} aria-label="Значение" />;
```

`value` управляет слайдером и значением формы. Пока поле в фокусе, оно сохраняет новые цифры, даже если родитель подтверждает ввод с задержкой. Если родитель отклонил правку, поле восстановит `value` по `Enter` или при потере фокуса. Изменение `value` извне, не связанное с вводом, отменяет правку.

`onUpdate` сразу передаёт каждое допустимое значение при вводе или перемещении ползунка.

Ввод завершается по `Enter`, при потере фокуса или при отпускании ползунка либо клавиши изменения значения. Если к этому моменту принятое значение отличается от исходного, `onUpdateComplete` срабатывает один раз. Позднее подтверждение правки не вызывает `onUpdateComplete`, а потеря фокуса после `Enter` не дублирует вызов.

## Допустимые значения

`SliderInput` округляет `min`, `max`, `step` и значения в массиве `marks` до трёх знаков после запятой. Минимальный положительный шаг — `0.001`.

- Для `value` и `defaultValue` компонент выбирает ближайшее допустимое число.
- При `step={null}` можно выбрать только метки и границы диапазона.
- Число в `marks` задаёт количество равноотстоящих меток. Как и в `Slider`, их значения округляются до сотых. Третий знак сохраняется, если иначе сдвинутся границы или совпадут соседние метки.

`markFormat` меняет только подпись. Если он вернёт пустую строку, метку всё равно можно выбрать.

<!--SANDBOX
import {Box, SliderInput} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <SliderInput min={0} max={100} step={null} marks={[0, 25, 50, 75, 100]} defaultValue={50} aria-label="Значение" />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<SliderInput min={0} max={100} step={null} marks={[0, 25, 50, 75, 100]} defaultValue={50} />
```

<!--/GITHUB_BLOCK-->

## Работа с клавиатуры

Компонент содержит две позиции табуляции: текстовое поле и ручку слайдера. Если `min` равен `max`, в табуляции остаётся только текстовое поле.

Когда фокус находится в текстовом поле:

- `ArrowUp`/`ArrowDown` перемещают значение к соседнему допустимому. Если в поле набран черновик, являющийся числом, шаг делается от набранного числа;
- `Home`/`End` перемещают его к `min`/`max`;
- `Enter` коммитит текущий черновик, приводя его к ближайшему допустимому значению.

Ручка слайдера поддерживает обычное клавиатурное взаимодействие `Slider`.

## Размер

Свойство `size` задаёт размер. По умолчанию — `m`.

<!--SANDBOX
import {Box, SliderInput} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <SliderInput size="s" defaultValue={25} aria-label="Маленький" />
            <SliderInput size="m" defaultValue={50} aria-label="Средний" />
            <SliderInput size="l" defaultValue={75} aria-label="Большой" />
            <SliderInput size="xl" defaultValue={100} aria-label="Очень большой" />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<SliderInput size="s" />
<SliderInput size="m" />
<SliderInput size="l" />
<SliderInput size="xl" />
```

<!--/GITHUB_BLOCK-->

## Состояния

`disabled` отключает поле и слайдер. Для ошибки задайте `validationState="invalid"` и при необходимости `errorMessage`. Для пояснения используйте `note`.

`aria-describedby`, `note` и `errorMessage` описывают поле и ползунок. У группы нет описания. `controlProps` добавляет атрибуты и обработчики только видимому полю.

<!--SANDBOX
import {Box, SliderInput} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <SliderInput defaultValue={50} disabled aria-label="Недоступен" />
            <SliderInput defaultValue={70} validationState="invalid" errorMessage="Недопустимое значение" aria-label="Ошибка" />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<SliderInput defaultValue={50} disabled />
<SliderInput defaultValue={70} validationState="invalid" errorMessage="Недопустимое значение" />
```

<!--/GITHUB_BLOCK-->

## Использование в формах

Для отправки значения с формой укажите `name`. Его получит только скрытое поле. При `min === max` форма отправляет фиксированное значение, при `disabled` пропускает поле.

- До потери фокуса `requestSubmit()` отправляет последнее принятое значение. `Enter` сначала подтверждает ввод.
- При синхронной отправке из `onUpdate` или `controlProps.onChange` форма уже содержит новое допустимое число. Если текст некорректен или число лежит между допустимыми значениями, форма отправляет прежнее значение.
- В управляемом режиме после обработки события React снова использует `value`.

При сбросе формы `SliderInput` восстанавливает значение на момент монтирования с учётом текущих ограничений. Если оно изменилось, срабатывает `onUpdate`. Сброс не вызывает `onUpdateComplete`. Общий хук сброса игнорирует `event.preventDefault()`.

```tsx
<form>
  <SliderInput name="amount" defaultValue={35} aria-label="Сумма" />
</form>
```

## Свойства

| Имя              | Описание                                                                                    |              Тип              | Значение по умолчанию |
| :--------------- | :------------------------------------------------------------------------------------------ | :---------------------------: | :-------------------: |
| autoComplete     | HTML-атрибут `autocomplete`                                                                 |      `boolean` `string`       |                       |
| autoFocus        | HTML-атрибут `autofocus`                                                                    |           `boolean`           |                       |
| className        | Имя класса обёртки контрола                                                                 |           `string`            |                       |
| aria-describedby | ID элементов, описывающих и поле, и ручку слайдера                                          |           `string`            |                       |
| aria-label       | Доступное имя, передаваемое и полю, и ручке слайдера                                        |           `string`            |                       |
| aria-labelledby  | ID элементов, задающих имя и полю, и ручке слайдера                                         |           `string`            |                       |
| controlProps     | Дополнительные HTML-атрибуты и обработчики видимого поля                                    |   `SliderInputControlProps`   |                       |
| controlRef       | React-реф видимого элемента input                                                           | `React.Ref<HTMLInputElement>` |                       |
| defaultValue     | Начальное значение в неуправляемом режиме                                                   |           `number`            |         `min`         |
| disabled         | Отключает поле и слайдер                                                                    |           `boolean`           |        `false`        |
| endContent       | Пользовательский узел после поля ввода                                                      |       `React.ReactNode`       |                       |
| errorMessage     | Содержимое ошибки под контролом при `validationState="invalid"`                             |       `React.ReactNode`       |                       |
| form             | Связанный элемент формы                                                                     |           `string`            |                       |
| id               | HTML-атрибут `id`                                                                           |           `string`            |                       |
| label            | Подпись слева от поля ввода                                                                 |           `string`            |                       |
| marks            | Количество меток под слайдером или массив их значений. `0` или пустой массив скрывает метки |      `number` `number[]`      |          `2`          |
| markFormat       | Формат подписи метки                                                                        |  `(value: number) => string`  |                       |
| max              | Максимальное значение компонента                                                            |           `number`            |         `100`         |
| min              | Минимальное значение компонента                                                             |           `number`            |          `0`          |
| name             | Имя поля формы. Форма отправляет одно принятое значение                                     |           `string`            |                       |
| note             | Необязательный элемент под контролом                                                        |       `React.ReactNode`       |                       |
| onBlur           | Срабатывает, когда фокус покидает компонент целиком                                         |   `(e: FocusEvent) => void`   |                       |
| onFocus          | Вызывается, когда фокус попадает в контрол                                                  |   `(e: FocusEvent) => void`   |                       |
| onUpdate         | Срабатывает, когда пользователь выбирает или вводит новое допустимое значение               |   `(value: number) => void`   |                       |
| onUpdateComplete | Срабатывает в конце ввода, если принятое значение изменилось                                |   `(value: number) => void`   |                       |
| placeholder      | Подсказка в пустом поле                                                                     |           `string`            |                       |
| qa               | HTML-атрибут `data-qa`, используется в тестировании                                         |           `string`            |                       |
| ref              | React-реф оборачивающего элемента                                                           |  `React.Ref<HTMLDivElement>`  |                       |
| size             | Размер контрола                                                                             |   `"s"` `"m"` `"l"` `"xl"`    |         `"m"`         |
| startContent     | Пользовательский узел перед полем ввода                                                     |       `React.ReactNode`       |                       |
| step             | Шаг изменения значения. При `null` шаги задают метки `marks`                                |        `number` `null`        |          `1`          |
| style            | Стили обёртки контрола                                                                      |     `React.CSSProperties`     |                       |
| tabIndex         | HTML-атрибут `tabIndex` поля и ползунка                                                     |           `number`            |                       |
| validationState  | Состояние валидации                                                                         |          `"invalid"`          |                       |
| value            | Значение в управляемом режиме                                                               |           `number`            |                       |
