<!--GITHUB_BLOCK-->

# Компоненты вкладок

<!--/GITHUB_BLOCK-->

Вкладки позволяют переключаться между разделами содержимого на одной странице.

```tsx
import {TabProvider, TabList, Tab, TabPanel} from '@gravity-ui/uikit';
```

Переходите с прежнего компонента `Tabs`? См. [руководство по миграции](https://github.com/gravity-ui/uikit/blob/main/docs/migration-from-legacy-tabs.md).

<!--SANDBOX
import {useState} from 'react';
import {Tab, TabList, TabPanel, TabProvider} from '@gravity-ui/uikit';

export default function () {
    const [activeTab, setActiveTab] = useState('second');

    return (
        <TabProvider value={activeTab} onUpdate={setActiveTab}>
            <TabList>
                <Tab value="first">Первая вкладка</Tab>
                <Tab value="second">Выбранная вкладка</Tab>
                <Tab value="third" disabled>
                    Недоступная вкладка
                </Tab>
            </TabList>
            <div>
                <TabPanel value="first">Первая панель</TabPanel>
                <TabPanel value="second">Вторая панель</TabPanel>
                <TabPanel value="third">Третья панель</TabPanel>
            </div>
        </TabProvider>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
const [activeTab, setActiveTab] = React.useState('second');

return (
  <TabProvider value={activeTab} onUpdate={setActiveTab}>
    <TabList>
      <Tab value="first">Первая вкладка</Tab>
      <Tab value="second">Выбранная вкладка</Tab>
      <Tab value="third" disabled>
        Недоступная вкладка
      </Tab>
    </TabList>
    <div>
      <TabPanel value="first">Первая панель</TabPanel>
      <TabPanel value="second">Вторая панель</TabPanel>
      <TabPanel value="third">Третья панель</TabPanel>
    </div>
  </TabProvider>
);
```

<!--/GITHUB_BLOCK-->

### Компоненты

- [TabProvider](#tabprovider)
- [TabList](#tablist)
- [Tab](#tab)
- [TabPanel](#tabpanel)

## TabProvider

Управляет выбором вкладки и связывает список вкладок с их панелями.

## Свойства

| Название | Описание                                        |            Тип            | По умолчанию |
| :------- | :---------------------------------------------- | :-----------------------: | :----------: |
| children | Вкладки и их панели, в том числе внутри обёрток |     `React.ReactNode`     |              |
| value    | Значение выбранной вкладки                      |         `string`          |              |
| onUpdate | Обработчик выбора вкладки                       | `(value: string) => void` |              |

## TabList

Контейнер для списка вкладок `Tab`.

### Размер

Размер вкладок задаётся свойством `size`. По умолчанию используется `m`.

<!--SANDBOX
import {Tab, TabList} from '@gravity-ui/uikit';

export default function () {
    return (
        <>
            <TabList value="second" size="m">
                <Tab value="first">Первая вкладка M</Tab>
                <Tab value="second">Вторая вкладка M</Tab>
            </TabList>
            <TabList value="second" size="l">
                <Tab value="first">Первая вкладка L</Tab>
                <Tab value="second">Вторая вкладка L</Tab>
            </TabList>
            <TabList value="second" size="xl">
                <Tab value="first">Первая вкладка XL</Tab>
                <Tab value="second">Вторая вкладка XL</Tab>
            </TabList>
        </>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<TabList value="second" size="m">
    <Tab value="first">Первая вкладка M</Tab>
    <Tab value="second">Вторая вкладка M</Tab>
</TabList>
<TabList value="second" size="l">
    <Tab value="first">Первая вкладка L</Tab>
    <Tab value="second">Вторая вкладка L</Tab>
</TabList>
<TabList value="second" size="xl">
    <Tab value="first">Первая вкладка XL</Tab>
    <Tab value="second">Вторая вкладка XL</Tab>
</TabList>
```

<!--/GITHUB_BLOCK-->

### Свойства

Помимо перечисленных свойств, `TabList` поддерживает все атрибуты элемента `div`.

| Название        | Описание                                                                                                       |               Тип                | По умолчанию |
| :-------------- | :------------------------------------------------------------------------------------------------------------- | :------------------------------: | :----------: |
| children        | Список вкладок, в том числе внутри обёрток                                                                     |        `React.ReactNode`         |              |
| value           | Значение выбранной вкладки                                                                                     |             `string`             |              |
| onUpdate        | Обработчик выбора вкладки                                                                                      |    `(value: string) => void`     |              |
| className       | CSS-класс элемента                                                                                             |             `string`             |              |
| activateOnFocus | Выбирать вкладку при получении фокуса. Используйте, если содержимое панели загружается мгновенно               |            `boolean`             |   `false`    |
| size            | Размер вкладок                                                                                                 |        `"m"` `"l"` `"xl"`        |    `"m"`     |
| contentOverflow | Если вкладки не помещаются в строку, перенести их на новую строку, включить прокрутку или собрать в меню «Ещё» | `"wrap"` `"scroll"` `"collapse"` |   `"wrap"`   |
| moreLabel       | Подпись кнопки меню скрытых вкладок, когда выбранная вкладка видна в списке                                    |        `React.ReactNode`         |   `"Ещё"`    |
| qa              | Атрибут `data-qa` для тестов                                                                                   |             `string`             |              |

## Tab

Отображает отдельную вкладку.

### Иконка

Свойство `icon` добавляет иконку перед названием вкладки.

<!--SANDBOX
import {Gear} from '@gravity-ui/icons';
import {Icon, Tab, TabList} from '@gravity-ui/uikit';

export default function () {
    return (
        <TabList value="first">
            <Tab value="first" icon={<Icon size={16} data={Gear} />}>
                Вкладка с иконкой
            </Tab>
            <Tab value="second">Вкладка без иконки</Tab>
        </TabList>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<TabList value="first">
  <Tab value="first" icon={<Icon size={16} data={GearIcon} />}>
    Вкладка с иконкой
  </Tab>
  <Tab value="second">Вкладка без иконки</Tab>
</TabList>
```

<!--/GITHUB_BLOCK-->

### Состояния

Чтобы запретить выбор вкладки, задайте свойство `disabled`.

<!--SANDBOX
import {Tab, TabList} from '@gravity-ui/uikit';

export default function () {
    return (
        <TabList value="first">
            <Tab value="first">Первая вкладка</Tab>
            <Tab value="inactive">Другая вкладка</Tab>
            <Tab value="second" disabled>
                Недоступная вкладка
            </Tab>
        </TabList>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<TabList value="first">
  <Tab value="first">Первая вкладка</Tab>
  <Tab value="inactive">Другая вкладка</Tab>
  <Tab value="second" disabled>
    Недоступная вкладка
  </Tab>
</TabList>
```

<!--/GITHUB_BLOCK-->

### Счётчик

Используйте `counter`, чтобы показать количество объектов на вкладке.

<!--SANDBOX
import {Tab, TabList} from '@gravity-ui/uikit';

export default function () {
    return (
        <TabList value="first">
            <Tab value="first" counter={13}>
                Первая вкладка
            </Tab>
            <Tab value="second" counter={3}>
                Вторая вкладка
            </Tab>
        </TabList>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<TabList value="first">
  <Tab value="first" counter={13}>
    Первая вкладка
  </Tab>
  <Tab value="second" counter={3}>
    Вторая вкладка
  </Tab>
</TabList>
```

<!--/GITHUB_BLOCK-->

### Метка

Свойство `label` добавляет метку после названия вкладки.

<!--SANDBOX
import {Tab, TabList} from '@gravity-ui/uikit';

export default function () {
    return (
        <TabList value="first">
            <Tab value="first" label={{content: 'Метка 1'}}>
                Первая вкладка
            </Tab>
            <Tab value="second" label={{content: 'Метка 2'}}>
                Вторая вкладка
            </Tab>
        </TabList>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<TabList value="first">
  <Tab value="first" label={{content: 'Метка 1'}}>
    Первая вкладка
  </Tab>
  <Tab value="second" label={{content: 'Метка 2'}}>
    Вторая вкладка
  </Tab>
</TabList>
```

<!--/GITHUB_BLOCK-->

### Переполнение списка вкладок

Задайте `contentOverflow="collapse"` у `TabList`, чтобы перенести вкладки, которые не помещаются в строку, в меню «Ещё».

<!--LANDING_BLOCK
<ExampleBlock
    code={`
<TabList value="first" contentOverflow="collapse" style={{maxWidth: 320}}>
    <Tab value="first">Первая вкладка</Tab>
    <Tab value="second">Вторая вкладка</Tab>
    <Tab value="third">Третья вкладка</Tab>
    <Tab value="fourth">Четвёртая вкладка</Tab>
    <Tab value="fifth">Пятая вкладка</Tab>
</TabList>
`}
>
    <UIKit.TabList value="first" contentOverflow="collapse" style={{maxWidth: 320}}>
        <UIKit.Tab value="first">Первая вкладка</UIKit.Tab>
        <UIKit.Tab value="second">Вторая вкладка</UIKit.Tab>
        <UIKit.Tab value="third">Третья вкладка</UIKit.Tab>
        <UIKit.Tab value="fourth">Четвёртая вкладка</UIKit.Tab>
        <UIKit.Tab value="fifth">Пятая вкладка</UIKit.Tab>
    </UIKit.TabList>
</ExampleBlock>
LANDING_BLOCK-->

<!--GITHUB_BLOCK-->

```tsx
<TabList value="first" contentOverflow="collapse" style={{maxWidth: 320}}>
  <Tab value="first">Первая вкладка</Tab>
  <Tab value="second">Вторая вкладка</Tab>
  <Tab value="third">Третья вкладка</Tab>
  <Tab value="fourth">Четвёртая вкладка</Tab>
  <Tab value="fifth">Пятая вкладка</Tab>
</TabList>
```

<!--/GITHUB_BLOCK-->

### Свойства

Помимо перечисленных свойств, `Tab` поддерживает атрибуты элемента `button` или `a`.

| Название  | Описание                           |         Тип         | По умолчанию |
| :-------- | ---------------------------------- | :-----------------: | :----------: |
| value     | Значение вкладки                   |      `string`       |              |
| title     | Заголовок вкладки                  |      `string`       |              |
| icon      | Иконка перед названием             |  `React.ReactNode`  |              |
| counter   | Содержимое счётчика после названия |  `number` `string`  |              |
| href      | Адрес ссылки                       |      `string`       |              |
| label     | Метка `Label` в конце вкладки      |  `React.ReactNode`  |              |
| disabled  | Запрещает выбор вкладки            |      `boolean`      |              |
| component | Заменяет корневой компонент        | `React.ElementType` |              |
| children  | Содержимое вкладки                 |  `React.ReactNode`  |              |
| qa        | Атрибут `data-qa` для тестов       |      `string`       |              |

## TabPanel

Контейнер для содержимого выбранной вкладки.

### Свойства

Помимо перечисленных свойств, `TabPanel` поддерживает все атрибуты элемента `div`.

| Название | Описание                     |        Тип        | По умолчанию |
| :------- | :--------------------------- | :---------------: | :----------: |
| children | Содержимое панели            | `React.ReactNode` |              |
| value    | Значение выбранной вкладки   |     `string`      |              |
| qa       | Атрибут `data-qa` для тестов |     `string`      |              |

## CSS API

| Название                     | Описание                       |
| :--------------------------- | :----------------------------- |
| `--g-tabs-border-width`      | Толщина границы списка вкладок |
| `--g-tabs-item-height`       | Высота вкладки                 |
| `--g-tabs-item-border-width` | Толщина границы вкладки        |
| `--g-tabs-item-gap`          | Расстояние между вкладками     |
