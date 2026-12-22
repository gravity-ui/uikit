<!--GITHUB_BLOCK-->

# Popup

<!--/GITHUB_BLOCK-->

`Popup` показывает содержимое поверх страницы и располагает его относительно элемента-якоря. Компонент построен на базе [Floating UI](https://floating-ui.com) и служит основой для всплывающих подсказок, поповеров и меню. Свойство `open` управляет видимостью `Popup`. По умолчанию дочерние элементы `Popup` отображаются внутри компонента [`Portal`](../Portal). Чтобы отключить это поведение, задайте свойство `disablePortal`.

```tsx
import {Popup} from '@gravity-ui/uikit';
```

## Элемент-якорь

Передайте в свойство `anchorElement` элемент, к которому нужно привязать `Popup`.

<!--SANDBOX
import {useState} from 'react';
import {Button, Popup} from '@gravity-ui/uikit';

export default function () {
    const [buttonElement, setButtonElement] = useState<HTMLButtonElement | null>(null);
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button ref={setButtonElement} onClick={() => setOpen((prevOpen) => !prevOpen)}>
                Toggle Popup
            </Button>
            <Popup anchorElement={buttonElement} open={open} placement="bottom">
                <div style={{padding: 5}}>
                    Content
                </div>
            </Popup>
        </>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
const [buttonElement, setButtonElement] = React.useState(null);
const [open, setOpen] = React.useState(false);

<Button ref={setButtonElement} onClick={() => setOpen((prevOpen) => !prevOpen)}>
  Toggle Popup
</Button>
<Popup anchorElement={buttonElement} open={open} placement="bottom">
  Content
</Popup>
```

<!--/GITHUB_BLOCK-->

## Расположение

Свойство `placement` задаёт положение `Popup` относительно элемента-якоря.
По умолчанию `Popup` использует [функцию `flip`](https://floating-ui.com/docs/flip), которая меняет сторону размещения, если для компонента не хватает места.
Если передать массив, первый элемент задаст основное положение, а остальные — [запасные варианты](https://floating-ui.com/docs/flip#fallbackplacements).
При значениях `auto`, `auto-start` и `auto-end` положение автоматически выбирает [функция `autoPlacement`](https://floating-ui.com/docs/autoPlacement).

<!--SANDBOX
import {Popup, PopupProps} from '@gravity-ui/uikit';
import {CSSProperties, useState} from 'react';

const anchorStyles: CSSProperties = {
    margin: '40px 100px',
    width: 320,
    height: 140,
    border: '2px dashed',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.5em',
};

function PopupInstance({children, ...props}: PopupProps) {
    return (
        <Popup open disablePortal {...props}>
            <div style={{padding: 5}}>{children}</div>
        </Popup>
    );
}

export default function () {
    const [anchorElement, setAnchorElement] = useState<HTMLDivElement | null>(null);

    return (
        <div>
            <div ref={setAnchorElement} style={anchorStyles}>
                Anchor
            </div>
            <PopupInstance anchorElement={anchorElement} placement="top-start">
                Top Start
            </PopupInstance>
            <PopupInstance anchorElement={anchorElement} placement="top">
                Top
            </PopupInstance>
            <PopupInstance anchorElement={anchorElement} placement="top-end">
                Top End
            </PopupInstance>
            <PopupInstance anchorElement={anchorElement} placement="right-start">
                Right Start
            </PopupInstance>
            <PopupInstance anchorElement={anchorElement} placement="right">
                Right
            </PopupInstance>
            <PopupInstance anchorElement={anchorElement} placement="right-end">
                Right End
            </PopupInstance>
            <PopupInstance anchorElement={anchorElement} placement="bottom-end">
                Bottom End
            </PopupInstance>
            <PopupInstance anchorElement={anchorElement} placement="bottom">
                Bottom
            </PopupInstance>
            <PopupInstance anchorElement={anchorElement} placement="bottom-start">
                Bottom Start
            </PopupInstance>
            <PopupInstance anchorElement={anchorElement} placement="left-end">
                Left End
            </PopupInstance>
            <PopupInstance anchorElement={anchorElement} placement="left">
                Left
            </PopupInstance>
            <PopupInstance anchorElement={anchorElement} placement="left-start">
                Left Start
            </PopupInstance>
        </div>
    );
};
SANDBOX-->

## Свойства

| Имя                          | Описание                                                                                                           |                              Тип                              | Значение по умолчанию |
| :--------------------------- | :----------------------------------------------------------------------------------------------------------------- | :-----------------------------------------------------------: | :-------------------: |
| anchorElement                | Элемент-якорь. Можно также передать `VirtualElement`.                                                              |                     `PopupAnchorElement`                      |                       |
| aria-describedby             | Атрибут `aria-describedby`. Используйте, если у компонента есть отдельные элементы с подписью и описанием.         |                           `string`                            |                       |
| aria-label                   | Атрибут `aria-label`. Используйте только при отсутствии видимой подписи.                                           |                           `string`                            |                       |
| aria-labelledby              | Атрибут `aria-labelledby`. Предпочтителен, если у компонента есть видимая подпись.                                 |                           `string`                            |                       |
| children                     | Любое содержимое, которое может отобразить React.                                                                  |                       `React.ReactNode`                       |                       |
| className                    | HTML-атрибут `class` корневого элемента.                                                                           |                           `string`                            |                       |
| container                    | DOM-элемент, в который компонент монтируется с помощью `Portal`.                                                   |                         `HTMLElement`                         |    `document.body`    |
| disableEscapeKeyDown         | Отключает закрытие по нажатию клавиши `Esc`.                                                                       |                           `boolean`                           |        `false`        |
| disableFocusOut              | Отключает закрытие при потере фокуса.                                                                              |                           `boolean`                           |        `false`        |
| disableOutsideClick          | Отключает закрытие при щелчке за пределами компонента.                                                             |                           `boolean`                           |        `false`        |
| disableVisuallyHiddenDismiss | Отключает визуально скрытые кнопки закрытия для пользователей экранных дикторов.                                   |                           `boolean`                           |       `!modal`        |
| disablePortal                | Отключает использование `Portal`.                                                                                  |                           `boolean`                           |        `false`        |
| disableTransition            | Отключает анимацию появления и исчезновения `Popup`.                                                               |                           `boolean`                           |        `false`        |
| floatingClassName            | Дополнительный CSS-класс для плавающего элемента `Floating UI`.                                                    |                           `string`                            |                       |
| floatingContext              | Контекст `Floating UI` для обработки взаимодействий с элементом.                                                   |                     `FloatingRootContext`                     |                       |
| floatingInteractions         | Переопределяет обработчики взаимодействий `Floating UI`.                                                           |                     `Array<ElementProps>`                     |                       |
| floatingMiddlewares          | Функции промежуточной обработки `Floating UI`. Полностью заменяют стандартный набор функций.                       |                      `Array<Middleware>`                      |                       |
| floatingStyles               | Стили плавающего элемента `Floating UI`.                                                                           |                     `React.CSSProperties`                     |                       |
| focusOrder                   | Порядок циклического перемещения фокуса.                                                                           |        `Array<'reference' \| 'floating' \| 'content'>`        |     `['content']`     |
| hasArrow                     | Показывает стрелку, направленную на элемент-якорь.                                                                 |                           `boolean`                           |        `false`        |
| id                           | HTML-атрибут `id`.                                                                                                 |                           `string`                            |                       |
| initialFocus                 | Элемент, который получает фокус при открытии. Числом можно задать индекс элемента в порядке обхода клавишей `Tab`. |               `number` `React.Ref<HTMLElement>`               |                       |
| keepMounted                  | Сохраняет `Popup` в DOM после скрытия.                                                                             |                           `boolean`                           |        `false`        |
| modal                        | Удерживает фокус внутри компонента.                                                                                |                           `boolean`                           |        `false`        |
| offset                       | Смещение относительно элемента-якоря в `Floating UI`.                                                              |                         `PopupOffset`                         |          `4`          |
| onOpenChange                 | Функция, которая вызывается при изменении состояния `open`.                                                        |                          `Function`                           |                       |
| onTransitionIn               | Вызывается в начале анимации открытия `Popup`.                                                                     |                          `Function`                           |                       |
| onTransitionInComplete       | Вызывается в конце анимации открытия `Popup`.                                                                      |                          `Function`                           |                       |
| onTransitionOut              | Вызывается в начале анимации закрытия `Popup`.                                                                     |                          `Function`                           |                       |
| onTransitionOutComplete      | Вызывается в конце анимации закрытия `Popup`.                                                                      |                          `Function`                           |                       |
| open                         | Управляет видимостью `Popup`.                                                                                      |                           `boolean`                           |        `false`        |
| placement                    | Положение относительно элемента-якоря в `Floating UI`.                                                             | `Placement` `Array<Placement>` `auto` `auto-start` `auto-end` |                       |
| qa                           | HTML-атрибут `data-qa` для тестирования.                                                                           |                           `string`                            |                       |
| returnFocus                  | Определяет, куда вернуть фокус при закрытии `Popup`.                                                               |              `boolean` `React.Ref<HTMLElement>`               |        `true`         |
| role                         | Роль `Popup` для вспомогательных технологий.                                                                       |                           `string`                            |                       |
| strategy                     | Стратегия позиционирования в `Floating UI`.                                                                        |                      `absolute` `fixed`                       |      `absolute`       |
| style                        | HTML-атрибут `style` корневого элемента.                                                                           |                     `React.CSSProperties`                     |                       |
| zIndex                       | Значение CSS-свойства `z-index`.                                                                                   |                           `number`                            |        `1000`         |

## CSS API

| Имя                          | Описание                 |
| :--------------------------- | :----------------------- |
| `--g-popup-background-color` | Цвет фона.               |
| `--g-popup-border-color`     | Цвет границы.            |
| `--g-popup-border-radius`    | Радиус скругления углов. |
| `--g-popup-border-width`     | Толщина границы.         |
