<!--GITHUB_BLOCK-->

# SliderInput

<!--/GITHUB_BLOCK-->

`SliderInput` позволяет ввести число в поле или выбрать его, перетаскивая ручку слайдера вдоль нижней границы поля.

```tsx
import {SliderInput} from '@gravity-ui/uikit';
```

Поле использует `NumberInput`. Дробную часть можно отделить точкой или запятой. При вставке поле отфильтровывает лишние символы. Например, `12kg` и `1e2` превращаются в `12`.

## Использование

По умолчанию `SliderInput` работает в неуправляемом режиме. Задайте начальное значение через `defaultValue`.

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

В управляемом режиме передайте `value` и обновляйте его в `onUpdate`.

```tsx
const [value, setValue] = React.useState(50);

<SliderInput value={value} onUpdate={setValue} aria-label="Значение" />;
```

При изменении `value` поле принимает новое значение, даже если пользователь продолжает ввод. Если родитель отклонил правку, поле восстановит `value` по `Enter` или при потере фокуса.

`onUpdate` передаёт каждое новое допустимое число. Пока поле пустое или число лежит между допустимыми значениями, слайдер и форма сохраняют последнее принятое значение. По `Enter` или при потере фокуса поле выбирает ближайшее допустимое число. Если числа нет, поле восстанавливает принятое значение.

`onUpdateComplete` срабатывает один раз, если за время ввода принятое значение изменилось. Ввод завершается по `Enter`, при потере фокуса или при отпускании ручки либо клавиши изменения значения. Позднее обновление от родителя не вызывает `onUpdateComplete`.

## Допустимые значения

`SliderInput` округляет `min`, `max`, `step` и значения меток до сотых. Минимальный положительный шаг — `0.01`.

- Для `value` и `defaultValue` компонент выбирает ближайшее допустимое число.
- Метки и границы диапазона доступны при любом шаге. При `step={null}` можно выбрать только их.
- Число в `marks` задаёт количество равноотстоящих меток.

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

Клавиша `Tab` переводит фокус с поля на ручку слайдера. Если `min` равен `max`, фокус получает только поле.

Когда фокус в поле, доступны следующие клавиши.

- `ArrowUp` и `ArrowDown` выбирают соседнее допустимое значение. Если в поле есть число, шаг отсчитывается от него.
- `Home` и `End` выбирают `min` и `max` соответственно.
- `Enter` подтверждает ввод и выбирает ближайшее допустимое значение.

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

`readOnly` запрещает менять значение, сохраняя возможность фокусировки. `disabled` отключает и поле, и слайдер.

Для ошибки задайте `validationState="invalid"` и `errorMessage`. Чтобы показать сообщение во всплывающей подсказке, укажите `errorPlacement="inside"`. У поля и ручки общие `aria-describedby`, `note` и сообщение об ошибке.

<!--SANDBOX
import {Box, SliderInput} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <SliderInput defaultValue={40} readOnly aria-label="Только чтение" />
            <SliderInput defaultValue={50} disabled aria-label="Недоступен" />
            <SliderInput defaultValue={70} validationState="invalid" errorMessage="Недопустимое значение" aria-label="Ошибка" />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<SliderInput defaultValue={40} readOnly />
<SliderInput defaultValue={50} disabled />
<SliderInput defaultValue={70} validationState="invalid" errorMessage="Недопустимое значение" />
```

<!--/GITHUB_BLOCK-->

## Использование в формах

Задайте `name`, чтобы форма отправляла одно принятое значение, в том числе при `readOnly` или `min === max`. При `disabled` форма пропускает поле. Без имени или с пустым `name` компонент не отправляет значение и не реагирует на сброс формы.

`Enter` подтверждает ввод перед отправкой. Если вызвать `requestSubmit()` внутри `onUpdate` или `onChange`, форма может отправить прежнее значение до того, как React обновит поле.

Сброс формы восстанавливает начальное значение с учётом текущих ограничений, в том числе при `readOnly` и `disabled`. Если это число отличается от текущего, `onUpdate` получает его.

`onUpdateComplete` срабатывает один раз, если значение сброса принято и отличается от значения в начале редактирования. Если редактирование уже завершено, компонент сравнивает его со значением перед сбросом.

```tsx
<form>
  <SliderInput name="amount" defaultValue={35} aria-label="Сумма" />
</form>
```

## Свойства

| Имя              | Описание                                                                                    |                Тип                 | Значение по умолчанию |
| :--------------- | :------------------------------------------------------------------------------------------ | :--------------------------------: | :-------------------: |
| autoComplete     | HTML-атрибут `autocomplete`                                                                 |         `boolean` `string`         |                       |
| autoFocus        | HTML-атрибут `autofocus`                                                                    |             `boolean`              |                       |
| className        | Имя класса обёртки контрола                                                                 |              `string`              |                       |
| aria-describedby | ID элементов, описывающих и поле, и ручку слайдера                                          |              `string`              |                       |
| aria-label       | Доступное имя, передаваемое и полю, и ручке слайдера                                        |              `string`              |                       |
| aria-labelledby  | ID элементов, задающих имя и полю, и ручке слайдера                                         |              `string`              |                       |
| controlProps     | HTML-атрибуты видимого поля                                                                 | `NumberInputProps['controlProps']` |                       |
| controlRef       | React-реф видимого элемента input                                                           |   `React.Ref<HTMLInputElement>`    |                       |
| defaultValue     | Начальное значение в неуправляемом режиме                                                   |              `number`              |         `min`         |
| disabled         | Отключает поле и слайдер                                                                    |             `boolean`              |        `false`        |
| endContent       | Пользовательский узел после поля ввода                                                      |         `React.ReactNode`          |                       |
| errorMessage     | Содержимое ошибки при `validationState="invalid"`                                           |         `React.ReactNode`          |                       |
| errorPlacement   | Показ ошибки под полем или во всплывающей подсказке                                         |       `"outside"` `"inside"`       |      `"outside"`      |
| form             | Связанный элемент формы                                                                     |              `string`              |                       |
| id               | HTML-атрибут `id`                                                                           |              `string`              |                       |
| label            | Подпись слева от поля ввода                                                                 |              `string`              |                       |
| marks            | Количество меток под слайдером или массив их значений. `0` или пустой массив скрывает метки |        `number` `number[]`         |          `2`          |
| markFormat       | Формат подписи метки                                                                        |    `(value: number) => string`     |                       |
| max              | Максимальное значение компонента                                                            |              `number`              |         `100`         |
| min              | Минимальное значение компонента                                                             |              `number`              |          `0`          |
| name             | Имя поля формы. Форма отправляет одно принятое значение                                     |              `string`              |                       |
| note             | Необязательный элемент под контролом                                                        |         `React.ReactNode`          |                       |
| onBlur           | Срабатывает, когда фокус покидает компонент целиком                                         |     `(e: FocusEvent) => void`      |                       |
| onChange         | Срабатывает при редактировании видимого поля                                                |     `(e: ChangeEvent) => void`     |                       |
| onFocus          | Срабатывает, когда фокус попадает в компонент                                               |     `(e: FocusEvent) => void`      |                       |
| onKeyDown        | Срабатывает при нажатии клавиши в поле                                                      |    `(e: KeyboardEvent) => void`    |                       |
| onKeyUp          | Срабатывает при отпускании клавиши в поле                                                   |    `(e: KeyboardEvent) => void`    |                       |
| onUpdate         | Срабатывает, когда пользователь выбирает или вводит новое допустимое значение               |     `(value: number) => void`      |                       |
| onUpdateComplete | Срабатывает, если ввод или сброс формы изменил принятое значение                            |     `(value: number) => void`      |                       |
| pin              | Форма границ поля                                                                           |     `NumberInputProps['pin']`      |    `"round-round"`    |
| placeholder      | Подсказка в пустом поле                                                                     |              `string`              |                       |
| qa               | HTML-атрибут `data-qa`, используется в тестировании                                         |              `string`              |                       |
| readOnly         | Запрещает менять значение, сохраняя возможность фокусировки                                 |             `boolean`              |        `false`        |
| ref              | React-реф оборачивающего элемента                                                           |    `React.Ref<HTMLDivElement>`     |                       |
| size             | Размер контрола                                                                             |      `"s"` `"m"` `"l"` `"xl"`      |         `"m"`         |
| startContent     | Пользовательский узел перед полем ввода                                                     |         `React.ReactNode`          |                       |
| step             | Шаг изменения значения. При `null` шаги задают метки `marks`                                |          `number` `null`           |          `1`          |
| style            | Стили обёртки контрола                                                                      |       `React.CSSProperties`        |                       |
| tabIndex         | HTML-атрибут `tabIndex` поля и ползунка                                                     |              `number`              |                       |
| validationState  | Состояние валидации                                                                         |            `"invalid"`             |                       |
| value            | Значение в управляемом режиме                                                               |              `number`              |                       |
