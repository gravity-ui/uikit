<!--GITHUB_BLOCK-->

# List

<!--/GITHUB_BLOCK-->

`List` отображает список интерактивных элементов. Пользователь может перемещаться по списку с клавиатуры, выбирать элементы, менять их порядок и выполнять действия. Выбор, виртуализацию и перетаскивание можно включить независимо друг от друга.

<!--GITHUB_BLOCK-->

Если вы переходите с `List` версии 7, прочитайте [руководство по миграции](../../../docs/migration-from-legacy-list.md).

<!--/GITHUB_BLOCK-->

- [Базовое использование](#базовое-использование)
- [Размеры](#размеры)
- [Получение данных элемента](#получение-данных-элемента)
  - [getItemChildren](#getitemchildren)
  - [getItemContent](#getitemcontent)
  - [getItemDisabled](#getitemdisabled)
  - [getItemId](#getitemid)
  - [getItemTextValue](#getitemtextvalue)
- [Действия с элементами](#действия-с-элементами)
- [renderItem](#renderitem)
  - [List.ItemView](#listitemview)
  - [Своя разметка](#своя-разметка)
  - [Ссылки](#ссылки)
- [Активный элемент](#активный-элемент)
- [Выбор](#выбор)
  - [Одиночный выбор](#одиночный-выбор)
  - [Множественный выбор](#множественный-выбор)
- [Виртуализация](#виртуализация)
- [Интерактивные строки](#интерактивные-строки)
- [Перетаскивание](#перетаскивание)
  - [@hello-pangea/dnd](#hello-pangeadnd)
  - [Другие библиотеки](#другие-библиотеки)
- [useListFocusOwner](#uselistfocusowner)
- [Императивный API](#императивный-api)
  - [focus](#focus)
  - [scrollToItem](#scrolltoitem)
- [Доступность](#доступность)
  - [Управление с клавиатуры](#управление-с-клавиатуры)
- [Свойства](#свойства)
  - [List](#list-1)
  - [ListApi](#listapi)
  - [ListItemContext](#listitemcontext)
  - [ListItemHelpers](#listitemhelpers)
  - [Атрибуты данных](#атрибуты-данных)
  - [ListVirtualizer](#listvirtualizer)
  - [ListDndAdapter](#listdndadapter)

## Базовое использование

```tsx
import {List} from '@gravity-ui/uikit';

const languages = ['TypeScript', 'JavaScript', 'Python', 'Go', 'Rust', 'Kotlin'];

function LanguageList() {
  return <List aria-label="Languages" items={languages} />;
}
```

<ListExample />

У списка нет собственной видимой подписи. Задайте доступное имя с помощью `aria-label` или `aria-labelledby`. Если пропустить оба атрибута, в режиме разработки появится предупреждение.

## Размеры

Свойство `size` задаёт размер строк — `s`, `m` (по умолчанию), `l` или `xl`. От размера зависят высота и отступы строк и заголовков разделов. Подробнее см. в разделе [Размеры `ListItemView`](../ListItemView/README-ru.md#размеры).

<ListSizes />

## Получение данных элемента

В `items` можно передать исходные объекты. Чтобы список мог получить из них идентификатор, содержимое строки, текст для поиска по первым буквам, признак недоступности или элементы раздела, задайте соответствующие функции. Если структура данных подходит для функций по умолчанию, указывать их явно не нужно.

Обработчик `onItemAction` получает исходный элемент, а функция `renderItem` — этот же элемент вместе с состоянием строки.

| Функция            | Что возвращает                    | По умолчанию                        |
| :----------------- | :-------------------------------- | :---------------------------------- |
| `getItemChildren`  | Дочерние элементы раздела         | `item.children`                     |
| `getItemContent`   | Содержимое строки                 | Сама строка                         |
| `getItemDisabled`  | Недоступен ли элемент             | `item.disabled`                     |
| `getItemId`        | Идентификатор элемента            | `item.id`, для строки — сама строка |
| `getItemTextValue` | Текст для поиска по первым буквам | Содержимое, если это строка         |

Чтобы добавить иконку, описание или собственную разметку строки, используйте [`renderItem`](#renderitem).

### getItemChildren

`(item: T) => readonly T[] | undefined` возвращает элементы раздела. По умолчанию функция читает поле `children`, если оно содержит массив.

Элемент с дочерними элементами становится разделом. Его строка служит заголовком, за которым следуют варианты для выбора. При навигации и выборе список пропускает заголовок. Скринридер озвучивает каждый вариант вместе с названием раздела.

> **Примечание.** Список поддерживает один уровень вложенности. Если у элемента внутри раздела есть дочерние элементы, в режиме разработки появится предупреждение. Вложенные элементы отображаются как обычные варианты.

```tsx
import {List} from '@gravity-ui/uikit';

const documents = [
  {
    id: 'recent',
    name: 'Recent',
    children: [
      {id: 'report', name: 'Annual report'},
      {id: 'plan', name: 'Marketing plan'},
    ],
  },
  {
    id: 'all',
    name: 'All',
    children: [
      {id: 'backlog', name: 'Backlog'},
      {id: 'sync', name: 'Team sync'},
    ],
  },
];

function DocumentList() {
  return <List aria-label="Documents" items={documents} getItemContent={(item) => item.name} />;
}
```

<ListSections />

### getItemContent

`(item: T) => React.ReactNode` возвращает содержимое строки. По умолчанию функция выводит строковые значения как есть. Для данных другого типа строка останется пустой, а в режиме разработки появится предупреждение.

Функция может вернуть любой узел React, например иконку или компонент `<Text>` рядом с подписью. Для поиска по первым буквам в таком содержимом укажите `getItemTextValue`.

Результат функции попадает в `children` строки. Слоты `startContent`, `description` и `endContent` задаются через свойства компонента строки в [`renderItem`](#listitemview). Там же можно задать собственную разметку.

```tsx
import {CircleCheck, TriangleExclamation} from '@gravity-ui/icons';
import {Flex, Icon, List} from '@gravity-ui/uikit';

const services = [
  {id: 'api', name: 'API gateway', healthy: true},
  {id: 'database', name: 'Database', healthy: false},
  {id: 'cdn', name: 'CDN', healthy: true},
];

function ServiceList() {
  return (
    <List
      aria-label="Services"
      items={services}
      getItemContent={(service) => (
        <Flex gap="spacing-2" alignItems="center">
          <Icon data={service.healthy ? CircleCheck : TriangleExclamation} size={14} />
          {service.name}
        </Flex>
      )}
      getItemTextValue={(service) => service.name}
    />
  );
}
```

<ListItemContent />

### getItemDisabled

`(item: T) => boolean` определяет, недоступен ли элемент. По умолчанию функция читает поле `disabled`.

Недоступный элемент не реагирует на наведение и нажатие. Стрелки, `Home`, `End` и поиск по первым буквам пропускают его. Пользователь не может выбрать такой элемент. Если активного элемента нет, при переходе по `Tab` фокус получает доступная строка. Скринридер по-прежнему видит недоступный элемент с атрибутом `aria-disabled`. Для стилизации используйте `data-disabled`. В управляемом режиме `selectedIds` может содержать идентификатор недоступного элемента.

### getItemId

`(item: T) => string` возвращает идентификатор элемента. Для строки идентификатором по умолчанию служит сама строка, для остальных типов — значение поля `id`.

Идентификаторы используются в `activeItemId`, `selectedIds`, `onItemAction` и адаптере перетаскивания. От них зависят и идентификаторы строк в DOM. Используйте уникальные идентификаторы, которые сохраняются между рендерами, иначе выбор и курсор могут сместиться. Если идентификатор отсутствует или повторяется, в режиме разработки появится предупреждение. Список не подставляет индекс элемента вместо идентификатора.

### getItemTextValue

`(item: T) => string` возвращает текст для поиска по первым буквам. По умолчанию функция использует содержимое строки, если это текст.

Значение используется только для поиска. Скринридер получает доступное имя из содержимого строки или из `aria-label` в вашей разметке. Если содержимое не является строкой и функция не задана, в режиме разработки появится предупреждение, а поиск пропустит элемент.

## Действия с элементами

`onItemAction` вызывается при нажатии на строку мышью или клавишей `Enter`. Если включён выбор, обработчик также вызывается по `Space`. Первые два аргумента — идентификатор и сам элемент. Третий аргумент — событие `MouseEvent` или `KeyboardEvent`. Различить их можно проверкой `'key' in event`. По событию можно узнать, какие клавиши-модификаторы были зажаты, и отменить стандартное действие браузера. Пример приведён в разделе [Ссылки](#ссылки).

При нажатии мышью на вариант списка библиотека также отправляет событие в `eventBroker`. Подписчики получают `componentId: 'g-List'` и `eventId: 'click'`. Префикс к идентификатору компонента добавляет сам брокер. Нажатия клавиш, клики по недоступным строкам и заголовкам разделов не попадают в аналитику.

```tsx
import {Flex, List, Text} from '@gravity-ui/uikit';

const commands = [
  {id: 'copy', title: 'Copy'},
  {id: 'paste', title: 'Paste'},
  {id: 'duplicate', title: 'Duplicate'},
  {id: 'delete', title: 'Delete'},
];

function CommandList() {
  const [currentId, setCurrentId] = React.useState();

  return (
    <Flex direction="column" gap="spacing-2">
      <List
        aria-label="Actions"
        items={commands}
        getItemContent={(command) => command.title}
        onItemAction={setCurrentId}
      />
      <Text color="secondary">You applied item ID: {currentId}</Text>
    </Flex>
  );
}
```

<ListActions />

## renderItem

Функция `renderItem(ctx, helpers)` позволяет настроить отображение строки. В `ctx` передаются элемент, его содержимое и состояние. Объект `helpers` содержит функции, которые возвращают свойства корневого элемента строки (`getItemProps()`), её представления (`getItemViewProps()`) и ячеек сетки (`getCellProps()`).

Функция вызывается для всех строк, включая заголовки разделов. Для заголовка `ctx.kind === 'section'`, `getItemProps()` возвращает свойства заголовка, а `getItemViewProps()` — только `size`, поскольку у заголовка нет собственных состояний. Проверьте тип строки и отобразите заголовок через `List.SectionHeader`.

```tsx
renderItem={(ctx, {getItemProps, getItemViewProps}) =>
  ctx.kind === 'section' ? (
    <List.SectionHeader {...getItemProps()} {...getItemViewProps()}>
      {ctx.content}
    </List.SectionHeader>
  ) : (
    <List.ItemView {...getItemProps()} {...getItemViewProps()}>
      {ctx.content}
    </List.ItemView>
  )
}
```

> **Примечание.** Для сложных строк используйте `List.ItemView`. Компонент задаёт размеры, отступы, типографику и индикацию состояний по правилам дизайн-системы. Собственная разметка нужна, только если доступных слотов недостаточно.

### List.ItemView

По умолчанию список отображает строки с помощью `List.ItemView`. Через его свойства можно добавить иконку в начале строки, описание и содержимое в конце. Для строк вне списка доступен отдельный компонент [`ListItemView`](../ListItemView/README-ru.md) с дополнительными свойствами для работы с деревом.

```tsx
import {Clock, Envelope, Star} from '@gravity-ui/icons';
import {Icon, Label, List} from '@gravity-ui/uikit';

const mailboxes = [
  {id: 'inbox', name: 'Inbox', description: 'Unread first', icon: Envelope, count: 24},
  {id: 'starred', name: 'Starred', description: 'Flagged by you', icon: Star, count: 3},
  {id: 'snoozed', name: 'Snoozed', description: 'Back later today', icon: Clock, count: 1},
];

function MailboxList() {
  return (
    <List
      aria-label="Mailboxes"
      items={mailboxes}
      getItemTextValue={(mailbox) => mailbox.name}
      renderItem={(ctx, {getItemProps, getItemViewProps}) => (
        <List.ItemView
          {...getItemProps()}
          {...getItemViewProps()}
          startContent={<Icon data={ctx.item.icon} size={16} />}
          description={ctx.item.description}
          endContent={<Label>{ctx.item.count}</Label>}
        >
          {ctx.item.name}
        </List.ItemView>
      )}
    />
  );
}
```

<ListItemSlots />

### Своя разметка

`renderItem` может вернуть произвольную разметку. Свойства списка по-прежнему доступны через `getItemProps()`. Внешний вид строки и индикацию состояний вы задаёте самостоятельно.

Для отображения курсора клавиатуры используйте `ctx.state.cursorVisible`, как это делает стандартная строка. Состояние `active` получает и последняя строка под указателем мыши. Оно сохраняется после потери фокуса, поэтому подсветка только по `active` может остаться на экране. Для подсветки при наведении обычно достаточно CSS-псевдокласса `:hover`.

```tsx
import {Avatar, Flex, List, Text} from '@gravity-ui/uikit';

function TeammateList({users}) {
  return (
    <List
      aria-label="Teammates"
      items={users}
      style={{gap: 8}}
      getItemTextValue={(user) => user.name}
      renderItem={(ctx, {getItemProps}) => (
        <div
          {...getItemProps()}
          className="teammate" // the hover lives in the CSS of the consumer
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: 12,
            borderRadius: 12,
            cursor: 'pointer',
            outline: `2px solid var(${
              ctx.state.active && ctx.state.cursorVisible
                ? '--g-color-line-brand'
                : '--g-color-line-generic'
            })`,
          }}
        >
          <Avatar text={ctx.item.name} size="l" />
          <Flex direction="column">
            <Text variant="subheader-1">{ctx.item.name}</Text>
            <Text color="secondary" variant="caption-2">
              {ctx.item.role}
            </Text>
          </Flex>
        </div>
      )}
    />
  );
}
```

<ListCustomMarkup />

`getItemProps(overrides)` объединяет переданные свойства со свойствами списка. Обработчики вызываются по очереди, а значения `className`, `ref` и `style` объединяются.

### Ссылки

Если отобразить строку как ссылку, браузер покажет адрес в строке состояния и позволит открыть ссылку в новой вкладке через контекстное меню или среднюю кнопку мыши. Переход по клику обрабатывает браузер с учётом модификаторов. `Ctrl`/`Cmd` + клик открывает фоновую вкладку, `Shift` + клик — новое окно. Клавишу `Enter` перехватывает список. Обработайте переход с клавиатуры в `onItemAction`, проверив тип события.

> **Важно.** Атрибут `role="option"` переопределяет роль ссылки, поэтому скринридер озвучивает строку как вариант списка. Включите в доступное имя всё, что пользователь должен знать до активации. Например, в примере иконка показывает, что ссылка откроется в новой вкладке, а доступное имя сообщает об этом словами. Чтобы скринридер распознавал ссылку, поместите её в ячейку [сетки](#интерактивные-строки). Там она сохранит свою роль.

```tsx
import {ArrowUpRightFromSquare} from '@gravity-ui/icons';
import {Icon, List} from '@gravity-ui/uikit';

const specs = [
  {
    id: 'listbox',
    name: 'ARIA listbox pattern',
    description: 'w3.org',
    href: 'https://www.w3.org/WAI/ARIA/apg/patterns/listbox/',
  },
  {
    id: 'grid',
    name: 'ARIA grid pattern',
    description: 'w3.org',
    href: 'https://www.w3.org/WAI/ARIA/apg/patterns/grid/',
  },
  {
    id: 'components',
    name: 'Gravity UI components',
    description: 'gravity-ui.com',
    href: 'https://gravity-ui.com/components',
  },
];

function SpecList() {
  return (
    <List
      aria-label="Specifications"
      items={specs}
      getItemTextValue={(spec) => spec.name}
      onItemAction={(id, spec, event) => {
        // A click is the browser's own navigation; Enter is the list's
        if ('key' in event) {
          window.open(spec.href, '_blank', 'noopener,noreferrer');
        }
      }}
      renderItem={(ctx, {getItemProps, getItemViewProps}) => (
        <List.ItemView
          component="a"
          href={ctx.item.href}
          target="_blank"
          rel="noopener noreferrer"
          {...getItemProps({'aria-label': `${ctx.item.name}, opens in a new tab`})}
          {...getItemViewProps()}
          description={ctx.item.description}
          endContent={<Icon data={ArrowUpRightFromSquare} size={14} />}
        >
          {ctx.item.name}
        </List.ItemView>
      )}
    />
  );
}
```

<ListLinks />

## Активный элемент

Активным может быть только один элемент. Именно к нему применяются команды клавиатуры. При работе мышью активная строка следует за указателем, а при работе с клавиатуры — за нажатиями стрелок. Вид подсветки зависит от способа ввода. Активацию при наведении можно отключить с помощью `activateOnHover`.

Пока фокус DOM находится на строке списка, он перемещается вместе с активным элементом, в том числе при наведении мыши. Активная строка служит единственной точкой перехода по `Tab`, поэтому эта клавиша выводит фокус из списка из любой строки. Если активного элемента нет, `Tab` переводит фокус на первую выбранную строку, а `Shift` + `Tab` — на последнюю выбранную. Если выбор пуст, фокус получает первая или последняя строка соответственно. Когда фокус находится вне списка или на интерактивном элементе ячейки, наведение меняет только подсветку и точку перехода по `Tab`.

Тёмный курсор клавиатуры виден только в том списке, с которым работает пользователь. При переходе к мыши курсор скрывается, а строку под указателем подсвечивает `:hover`. При потере фокуса курсор также исчезает. Он появляется снова, когда фокус возвращается в список или пользователь нажимает клавишу в нём.

Управлять активным элементом можно через `activeItemId` и `onActiveItemUpdate`. Значение `null` означает, что активного элемента нет. Когда вы задаёте идентификатор из кода, список перемещает подсветку, точку перехода по `Tab` и фокус DOM, если он находился на строке. При программной активации курсор всегда виден, например после нажатия кнопки рядом со списком.

Список прокручивает собственный контейнер, чтобы активная строка оставалась видимой при монтировании, навигации с клавиатуры и изменении соседних строк. При изменении `activeItemId` прокрутка срабатывает, если указатель находится вне списка. Наведение на строку не вызывает прокрутку. Ограничьте высоту корневого элемента и задайте `overflow: auto`. Если контейнер нельзя прокрутить, список использует `scrollIntoView` только при навигации с клавиатуры. Чтобы прокрутить список в другой момент или до другой строки, вызовите [scrollToItem](#scrolltoitem).

```tsx
import {Button, Flex, List} from '@gravity-ui/uikit';

const languages = ['TypeScript', 'JavaScript', 'Python', 'Go', 'Rust', 'Kotlin'];

function LanguageList() {
  const [activeItemId, setActiveItemId] = React.useState(languages[1]);

  return (
    <Flex direction="column" gap="spacing-2">
      <Flex gap="spacing-2">
        <Button onClick={() => setActiveItemId(languages[0])}>First</Button>
        <Button onClick={() => setActiveItemId(languages[languages.length - 1])}>Last</Button>
        <Button onClick={() => setActiveItemId(null)}>None</Button>
      </Flex>
      <List
        aria-label="Languages"
        items={languages}
        activeItemId={activeItemId}
        onActiveItemUpdate={setActiveItemId}
      />
    </Flex>
  );
}
```

<ListControlledActivation />

## Выбор

По умолчанию выбор выключен. Включите его с помощью `selectionMode`. Выбранные элементы задаются массивом идентификаторов. В управляемом режиме используйте `selectedIds` и `onSelectedUpdate`, в неуправляемом — `defaultSelectedIds`. Пользователь не может выбрать заголовки разделов и недоступные элементы. Если задан `onItemAction`, он вызывается сразу после обновления выбора. В режиме `single` выбранная строка выделяется фоном, в `multiple` — галочкой. Отдельной настройки для индикации выбора нет.

### Одиночный выбор

Можно выбрать один элемент. При выборе другого элемента подсветка переходит на него. Повторное нажатие на выбранную строку сохраняет выбор.

```tsx
import {List} from '@gravity-ui/uikit';

const languages = ['TypeScript', 'JavaScript', 'Python', 'Go', 'Rust', 'Kotlin'];

function LanguagePicker() {
  const [selectedIds, setSelectedIds] = React.useState([languages[0]]);

  return (
    <List
      aria-label="Languages"
      items={languages}
      selectionMode="single"
      selectedIds={selectedIds}
      onSelectedUpdate={setSelectedIds}
    />
  );
}
```

<ListSingleSelection />

### Множественный выбор

Можно выбрать любое количество элементов. Повторное нажатие на выбранную строку снимает выбор. Галочки помогают отличить выбранные строки от активной, которая выделяется фоном. Пользователь может выбрать все элементы или диапазон от последнего выбранного элемента. Сочетания клавиш перечислены в разделе [Управление с клавиатуры](#управление-с-клавиатуры). Список вычисляет диапазон по данным, поэтому в него входят и строки за пределами видимой области при виртуализации.

```tsx
import {Flex, List, Text} from '@gravity-ui/uikit';

const languages = ['TypeScript', 'JavaScript', 'Python', 'Go', 'Rust', 'Kotlin'];

function LanguagePicker() {
  const [selectedIds, setSelectedIds] = React.useState([]);

  return (
    <Flex direction="column" gap="spacing-2">
      <List
        aria-label="Languages"
        items={languages}
        selectionMode="multiple"
        selectedIds={selectedIds}
        onSelectedUpdate={setSelectedIds}
      />
      <Text color="secondary">Selected: {selectedIds.join(', ') || 'nothing'}</Text>
    </Flex>
  );
}
```

<ListMultipleSelection />

## Виртуализация

Оберните список в `<ListVirtualizer>`, чтобы отображать только строки в видимой области. Так можно работать со списками из десятков тысяч элементов. Ограничьте высоту корневого элемента `List`, который служит контейнером прокрутки.

До рендера строки обёртка оценивает её высоту по `estimateItemSize`. Затем она измеряет фактическую высоту и обновляет оценку, если включено свойство `measure`. По умолчанию измерение включено, поэтому строки разной высоты работают без дополнительной настройки. Отключайте измерение, только если все строки имеют одинаковую высоту и вы точно указали её в `estimateItemSize`. Остальные свойства описаны в разделе [ListVirtualizer](#listvirtualizer).

Обёртка действует на один уровень списков. Если внутри строки виртуализированного списка есть другой список, он отображает все свои строки в обычном потоке. Это относится и к компонентам со встроенным списком, например `Select`.

Свойство `minItemsCount` задаёт порог виртуализации. Если строк с учётом заголовков разделов меньше этого значения, все они попадут в DOM без дополнительных атрибутов ARIA для виртуализации. Поэтому одну обёртку можно разместить в корне приложения и виртуализировать только длинные списки. При переходе через порог сохраняются активная строка и выбор. Вложенная обёртка переопределяет только явно указанные свойства, а остальные наследует от внешней. Значение `minItemsCount={0}` включает виртуализацию при любой длине списка, а `minItemsCount={Infinity}` отключает её.

Код виртуализации загружается отдельно при первом рендере списка, которому он нужен. Пока идёт загрузка, в том же контейнере отображаются первые строки.

> **Примечание.** При серверном рендеринге нельзя измерить видимую область, поэтому в исходный HTML попадают только первые строки. Виртуализация начинает работать после гидратации. Если в HTML нужны все строки, отключите виртуализацию.

```tsx
import {List} from '@gravity-ui/uikit';
import {ListVirtualizer} from '@gravity-ui/uikit/virtualizer';

function TrackList({tracks}) {
  return (
    <ListVirtualizer estimateItemSize={28}>
      <List
        aria-label="Archive"
        style={{height: 480}}
        items={tracks}
        getItemContent={(track) => track.title}
      />
    </ListVirtualizer>
  );
}
```

<ListVirtualized />

## Интерактивные строки

Если в строке есть кнопка, чекбокс или область перетаскивания, задайте списку `role="grid"`. Внутри обычного варианта списка интерактивные элементы недопустимы. В сетке содержимое строки располагается в ячейках. Клавиша `→` переводит фокус на интерактивные элементы, а `←` перемещает его в обратном направлении и возвращает на строку.

```tsx
import {TrashBin} from '@gravity-ui/icons';
import {Button, Icon, List} from '@gravity-ui/uikit';

function TaskList({tasks, removeTask}) {
  return (
    <List
      role="grid"
      aria-label="Tasks"
      items={tasks}
      getItemContent={(task) => task.title}
      renderItem={(ctx, {getItemProps, getItemViewProps, getCellProps}) => (
        <List.ItemView
          {...getItemProps()}
          {...getItemViewProps()}
          endContent={
            <span {...getCellProps()}>
              {/* the list is a single tab stop, so the button is reached with ←/→ */}
              <Button
                tabIndex={-1}
                aria-label={`Delete ${ctx.item.title}`}
                onClick={() => removeTask(ctx.id)}
              >
                <Icon data={TrashBin} />
              </Button>
            </span>
          }
        >
          <span {...getCellProps()}>{ctx.content}</span>
        </List.ItemView>
      )}
    />
  );
}
```

<ListInteractiveRows />

По умолчанию список сам оборачивает содержимое в ячейку. В собственном `renderItem` задайте свойства ячеек через `getCellProps()`. В обычном списке функция возвращает пустой объект, поэтому один `renderItem` подходит для обоих вариантов. Укажите для интерактивных элементов `tabIndex={-1}`, чтобы список оставался единой точкой перехода по `Tab`.

## Перетаскивание

Чтобы пользователь мог менять порядок строк, подключите библиотеку перетаскивания и передайте адаптер в свойство `dnd`. Библиотека отслеживает указатель, ваш код меняет порядок данных, а список отмечает перетаскиваемую строку, рисует линию вставки и приостанавливает активацию строк при наведении. Возможность перетаскивать строки с клавиатуры зависит от библиотеки. Например, `@hello-pangea/dnd` поддерживает эту функцию.

В стандартной строке для области перетаскивания предусмотрен слот `dragHandle` компонента `List.ItemView`. Он занимает первую ячейку перед галочкой и отступом вложенности, поэтому всегда остаётся у края строки.

### @hello-pangea/dnd

Для рекомендуемой библиотеки в `@gravity-ui/uikit/hello-pangea-dnd` есть готовая обёртка. Используйте её вместе с `role="grid"`.

```tsx
import {List} from '@gravity-ui/uikit';
import {ListHelloPangeaDnd} from '@gravity-ui/uikit/hello-pangea-dnd';

function Playlist() {
  const [tracks, setTracks] = React.useState(initialTracks);

  return (
    <ListHelloPangeaDnd items={tracks} onItemsUpdate={setTracks}>
      <List role="grid" aria-label="Playlist" items={tracks} getItemContent={(t) => t.title} />
    </ListHelloPangeaDnd>
  );
}
```

В примере список получает [роль сетки](#интерактивные-строки), поскольку область перетаскивания в этой библиотеке — кнопка. Её можно разместить внутри ячейки сетки.

<ListDragAndDrop />

После перетаскивания `onItemsUpdate` получает результат вызова `moveItem(items, fromId, toId, position, getId?)`. Эта функция меняет порядок элементов на верхнем уровне массива. Если порядок сохранился, она возвращает ссылку на исходный массив, поэтому обращайтесь с результатом как с неизменяемым значением.

Примеры собственной разметки строк, виртуализации и работы с несколькими списками есть в документации [HelloPangeaDnd](../HelloPangeaDnd/README.md) и в [примере перетаскивания с виртуализацией](https://preview.gravity-ui.com/uikit/?path=/story/components-data-display-list--drag-and-drop-virtualized). Ниже показан список со своей разметкой строк.

<ListDragAndDropCustomRow />

Готовая обёртка поддерживает плоские списки. Для остальных случаев подключите библиотеку самостоятельно через адаптер `dnd`, как описано в разделе [Другие библиотеки](#другие-библиотеки).

### Другие библиотеки

Адаптер — объект с необязательными полями. В нём можно задать две функции для получения свойств, состояние перетаскивания, заполнитель и стандартную функцию отображения строки. Состав объекта зависит от способа подключения библиотеки. Полный список полей приведён в разделе [ListDndAdapter](#listdndadapter).

- **Свойства и состояние.** Адаптер регистрирует строки и область сброса через `getItemDndProps` и `getContainerDndProps`. Если библиотека принимает элементы, передайте `ref`. Состояние передаётся через `draggingId` и `dropTarget`.
- **Только состояние.** Библиотека подключается внутри `renderItem` с помощью хука для каждой строки или компонента-обёртки. Её свойства передаются напрямую.

> **Важно.** Передавайте состояние перетаскивания через `draggingId` и `dropTarget` при обоих способах подключения. Без этих данных активный элемент продолжит следовать за указателем, перетаскиваемая строка останется без отметки, а подсветка при наведении сохранится.

При реализации адаптера учитывайте следующие требования.

- Сохраняйте стабильную ссылку `ref` между рендерами. В `getItemDndProps` для каждого идентификатора нужна своя стабильная ссылка. Иначе библиотека будет заново регистрировать элемент при каждом рендере, а во время перетаскивания это происходит часто.
- Строки мемоизированы. Чтобы обработчики не использовали устаревшие данные из замыкания, читайте актуальные `items` через `ref`.
- Событие `dragover` срабатывает при смещении на каждый пиксель. Вызывайте `setState` только при изменении `dropTarget`.
- Свойства `role`, `id` и `tabIndex` задаёт список. Если их передаст адаптер, список проигнорирует эти значения и выведет предупреждение в режиме разработки.

Выберите один способ показать место вставки.

- **Линия вставки.** Задайте `dropTarget`. Список присвоит строке атрибут `data-drop-target` со значением `before` или `after`. Это работает и с собственным `renderItem`.
- **Сдвиг соседних строк.** Примените трансформации библиотеки и оставьте `dropTarget` пустым. Место вставки покажет промежуток между строками.

Для настройки стилей список добавляет перетаскиваемой строке атрибут `data-dragging`, а корневому элементу — `data-drag-active`.

Если обёртка получает список через `children`, она может передать ему адаптер через `ListDndContext` из основного модуля библиотеки. Так работает `ListHelloPangeaDnd`. Свойство `dnd` имеет приоритет над контекстом. Если заданы оба варианта, в режиме разработки появится предупреждение. Список не передаёт контекст другим спискам внутри своих строк.

В [примерах интеграции перетаскивания](https://preview.gravity-ui.com/uikit/?path=/story/components-data-display-list-drag-and-drop-integrations--pragmatic-drag-and-drop) показаны оба подхода для обычных и виртуализированных списков. Полный код каждого примера доступен на вкладке Code.

- **pragmatic-drag-and-drop** использует адаптер со свойствами и состоянием. Список рисует линию вставки. Примеры для [обычного списка](https://preview.gravity-ui.com/uikit/?path=/story/components-data-display-list-drag-and-drop-integrations--pragmatic-drag-and-drop) и [списка с виртуализацией](https://preview.gravity-ui.com/uikit/?path=/story/components-data-display-list-drag-and-drop-integrations--pragmatic-drag-and-drop-virtualized).
- **dnd-kit** передаёт через адаптер только состояние и использует `useSortable` в компоненте строки. Соседние строки сдвигаются. Не передавайте все `attributes` из `useSortable` через оператор расширения, поскольку в них есть `role` и `tabIndex`, которыми управляет список. Примеры для [обычного списка](https://preview.gravity-ui.com/uikit/?path=/story/components-data-display-list-drag-and-drop-integrations--dnd-kit) и [списка с виртуализацией](https://preview.gravity-ui.com/uikit/?path=/story/components-data-display-list-drag-and-drop-integrations--dnd-kit-virtualized).

## useListFocusOwner

Иногда списком управляют из другого элемента, например из поля фильтра над списком, комбобокса или поля `Select` с выпадающим списком. Пользователь должен иметь возможность вводить текст и перемещаться по строкам стрелками. Чтобы ввод не прерывался, фокус должен оставаться в поле.

Хук `useListFocusOwner()` возвращает объект, который связывает список с элементом в фокусе. Передайте полю свойства из этого объекта, а списку — сам объект. Фокус DOM останется в поле, а скринридер узнает об активной строке через `aria-activedescendant`.

Хук вызывается без аргументов и возвращает объект со следующим методом.

| Название      | Описание                                                                                                                                                        |                            Тип                             |
| :------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------: |
| getInputProps | Возвращает свойства элемента, который удерживает фокус, например поля ввода или кнопки комбобокса. Объединяет свойства по тем же правилам, что и `getItemProps` | `(overrides?: HTMLAttributes) => ListFocusOwnerInputProps` |

Метод `getInputProps()` возвращает следующие свойства.

| Название              | Описание                                                                                           |               Тип                |
| :-------------------- | :------------------------------------------------------------------------------------------------- | :------------------------------: |
| role                  | Роль поля, которое управляет списком. Измените её, если используете другой сценарий взаимодействия |           `'combobox'`           |
| aria-expanded         | Смонтирован ли связанный список                                                                    |            `boolean`             |
| aria-controls         | Идентификатор связанного списка                                                                    |      `string \| undefined`       |
| aria-activedescendant | Идентификатор активной строки списка в DOM                                                         |      `string \| undefined`       |
| onKeyDown             | Обработчик клавиатуры для списка. Ваш обработчик выполняется после него                            | `(event: KeyboardEvent) => void` |

При подключении внешнего элемента меняется управление списком.

- Единственной точкой перехода по `Tab` становится поле ввода. Нажатие на строку выполняет действие и сохраняет фокус в поле.
- Клавиши `↑`, `↓`, `PageUp`, `PageDown` и `Enter` управляют списком из поля. При перемещении список прокручивается до активной строки. **Клавиши перемещения текстового курсора остаются у поля.** В `input`, `textarea` и элементах с `contenteditable` клавиши `Home` и `End` перемещают текстовый курсор. Так рекомендует руководство APG для редактируемого комбобокса. Стрелки при этом позволяют циклически обходить список. В однострочном поле `PageUp` и `PageDown` управляют списком. Если текстового курсора нет, `Home` и `End` также управляют списком.
- В текстовом поле `Space` вводит пробел. Если текстового курсора нет, например на кнопке комбобокса без ввода текста, `Space` передаётся списку. В режиме выбора клавиша выбирает строку, а при выключенном выборе ничего не делает. Нажатие на саму кнопку при этом не происходит. `Ctrl`/`Cmd` + `A` выделяет текст в поле.
- В текстовом поле ввод символов фильтрует варианты, поэтому поиск по первым буквам отключён. Если текстового курсора нет, поиск по первым буквам работает.
- При множественном выборе `Shift` + `↑`/`↓` расширяет диапазон.

При подключении списка учитывайте следующие особенности.

- Управляйте активным элементом из кода и при фильтрации делайте активным первое совпадение. Тогда `Enter` применит видимый результат.
- Монтируйте список во всплывающей панели только на время её показа. Если скрыть панель и оставить список смонтированным, стрелки продолжат перемещать активный элемент, а `aria-expanded` сохранит значение `true`.
- Связывайте каждый список с отдельным элементом. Для двух одновременно смонтированных списков вызовите хук дважды.
- Свойства подходят и для других элементов, например для кнопки комбобокса без ввода текста.
- Если список постоянно виден, как в примере, и семантика комбобокса не подходит, переопределите `role` и `aria-expanded` через `getInputProps`.
- Все ячейки [сетки](#интерактивные-строки) доступны с клавиатуры только при перемещении фокуса по строкам. Когда фокус остаётся в поле ввода, `←` и `→` перемещают текстовый курсор.

```tsx
import {Flex, List, TextInput, useListFocusOwner} from '@gravity-ui/uikit';

const frameworks = ['React', 'Vue', 'Svelte', 'Solid', 'Angular', 'Qwik', 'Preact'];

const filterFrameworks = (query) =>
  frameworks.filter((name) => name.toLowerCase().includes(query.trim().toLowerCase()));

function FrameworkPicker() {
  const [query, setQuery] = React.useState('');
  const [activeItemId, setActiveItemId] = React.useState(null);
  const focusOwner = useListFocusOwner();
  const {onKeyDown, ...inputProps} = focusOwner.getInputProps({'aria-label': 'Framework'});

  const handleQuery = (value) => {
    setQuery(value);
    // Typing is filtering: the activity moves to the first match
    setActiveItemId(filterFrameworks(value)[0] ?? null);
  };

  return (
    <Flex direction="column" gap="spacing-2">
      <TextInput
        value={query}
        onUpdate={handleQuery}
        controlProps={inputProps}
        // TextInput sets its own onKeyDown after spreading controlProps —
        // the keyboard of the list is handed to it through a separate prop
        onKeyDown={onKeyDown}
      />
      <List
        focusOwner={focusOwner}
        aria-label="Frameworks"
        items={filterFrameworks(query)}
        activeItemId={activeItemId}
        onActiveItemUpdate={setActiveItemId}
        onItemAction={(id) => setQuery(id)}
      />
    </Flex>
  );
}
```

<ListFocusOwner />

## Императивный API

Список сам удерживает [активную строку](#активный-элемент) в поле зрения и переносит на неё фокус DOM. Чтобы управлять прокруткой или фокусом из кода, передайте `apiRef` и вызовите метод [ListApi](#listapi). Через `ref` по-прежнему доступен корневой элемент.

| Метод                         | Действие                                               |
| :---------------------------- | :----------------------------------------------------- |
| [focus](#focus)               | Переводит фокус в список на строку, доступную по `Tab` |
| [scrollToItem](#scrolltoitem) | Прокручивает список до указанной строки                |

При монтировании вызывайте методы в `useLayoutEffect` компонента, который рендерит список. К этому моменту ссылка уже установлена. С `ListVirtualizer` вызов может отложиться до появления видимых строк.

```tsx
import {Button, Flex, List} from '@gravity-ui/uikit';
import type {ListApi} from '@gravity-ui/uikit';

const hours = Array.from({length: 24}, (_, hour) => String(hour).padStart(2, '0'));

function HourColumn() {
  const apiRef = React.useRef<ListApi>(null);
  const [selectedIds, setSelectedIds] = React.useState(['09']);
  // Когда фокус вне списка, focus() возвращает его на выбранную строку.
  const [activeItemId, setActiveItemId] = React.useState<string | null>(null);
  const shownRef = React.useRef(false);

  // При монтировании прокручиваем сразу, при выборе другого значения — плавно.
  React.useLayoutEffect(() => {
    apiRef.current?.scrollToItem(selectedIds[0], {
      align: 'center',
      behavior: shownRef.current ? 'smooth' : 'instant',
    });
    shownRef.current = true;
  }, [selectedIds]);

  return (
    <Flex direction="column" gap="spacing-2">
      <Flex gap="spacing-2">
        <Button onClick={() => setSelectedIds(['00'])}>Midnight</Button>
        <Button onClick={() => setSelectedIds(['12'])}>Noon</Button>
        <Button onClick={() => apiRef.current?.focus({scroll: 'center'})}>Focus the list</Button>
      </Flex>
      <List
        apiRef={apiRef}
        aria-label="Hours"
        items={hours}
        selectionMode="single"
        selectedIds={selectedIds}
        onSelectedUpdate={setSelectedIds}
        activeItemId={activeItemId}
        onActiveItemUpdate={setActiveItemId}
        activateOnHover={false}
        containerProps={{
          onBlur: (event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setActiveItemId(null);
            }
          },
        }}
        style={{height: 200, overflow: 'auto'}}
      />
    </Flex>
  );
}
```

<ListScrollAndFocus />

### focus

`(options?: ListFocusOptions) => void` переводит фокус на активную строку. Если активной строки нет, метод выбирает первую выбранную строку, а при пустом выборе — первую доступную. Отключённые строки пропускаются. Строка становится активной, и `onActiveItemUpdate` получает её идентификатор.

| Название     | Описание                                                                                                                          |              Тип              | По умолчанию |
| :----------- | :-------------------------------------------------------------------------------------------------------------------------------- | :---------------------------: | :----------: |
| focusVisible | Показывать клавиатурный курсор, как `focusVisible` у `HTMLElement.focus()`. При `false` курсор появится с первым нажатием клавиши |           `boolean`           |    `true`    |
| scroll       | Положение строки после прокрутки, как у `align` в [scrollToItem](#scrolltoitem). Значение `'none'` отключает прокрутку            | `'none'` \| `ListScrollAlign` | `'nearest'`  |

- При переходе в список после щелчка мышью передайте `focusVisible: false`, чтобы скрыть клавиатурный курсор.
- Прокрутка мгновенная и прерывает текущую. После плавного `scrollToItem` передайте `scroll: 'none'`.
- Если корневой элемент нельзя прокрутить, `focus()` использует `scrollIntoView`, поэтому может прокрутиться страница.
- Метод пропускает вызов, если фокус уже внутри списка, задан `focusOwner`, список скрыт или все строки недоступны.
- Чтобы фокус возвращался на выбранную строку, сбрасывайте `activeItemId` в `null`, когда фокус уходит из списка, и отключите `activateOnHover`, как в примере выше.
- С `ListVirtualizer` метод ждёт, пока нужная строка отрендерится, в том числе при загрузке модуля и гидратации. Если за это время фокус переместится, вызов отменяется.

### scrollToItem

`(id: string, options?: ListScrollOptions) => void` прокручивает список до строки с заданным идентификатором, включая отключённые элементы и заголовки разделов. Метод сохраняет активную строку и фокус DOM, поэтому работает и с `focusOwner`. Неизвестный идентификатор игнорируется.

| Название | Описание                                                                                                                                                        |            Тип            | По умолчанию |
| :------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-----------------------: | :----------: |
| align    | `'nearest'` возвращает скрытую строку к ближайшему краю видимой области. `'start'`, `'center'` и `'end'` выравнивают строку по началу, центру или концу области |     `ListScrollAlign`     | `'nearest'`  |
| behavior | `'smooth'` включает плавную прокрутку. При `prefers-reduced-motion: reduce` прокрутка всегда мгновенная                                                         | `'instant'` \| `'smooth'` | `'instant'`  |

- Метод прокручивает только корневой элемент списка. Ограничьте его высоту и задайте `overflow: auto`. Для `ListVirtualizer` достаточно ограничить высоту.
- Прокрутка останавливается у границ содержимого. Чтобы центрировать крайние строки, добавьте вертикальные отступы примерно в половину высоты контейнера.
- Плавную прокрутку прерывают колесо мыши, касание, нажатие кнопки мыши или клавиши навигации, а также следующая прокрутка списка.
- Изменение `activeItemId` прокручивает список до активной строки перед выполнением `useLayoutEffect`. Вызывайте `scrollToItem` в этом хуке, чтобы сохранить нужную позицию. При изменении строк список возвращает активную строку в поле зрения, только если она была видна.
- С `ListVirtualizer` можно перейти к ещё не отрисованной строке. Вызов во время загрузки модуля или гидратации повторится мгновенно, когда появится видимая область. Если до этого список прокрутится или пользователь начнёт прокрутку, повтор отменяется.

## Доступность

По умолчанию список получает роль `listbox`, а его элементы — `option`. Весь список занимает одну позицию в порядке перехода по `Tab`. При включённом выборе список отмечает выбранные строки атрибутом `aria-selected`, а в режиме `multiple` также получает `aria-multiselectable`. При виртуализации список нумерует строки с помощью `aria-setsize` и `aria-posinset` для `listbox` или `aria-rowcount` и `aria-rowindex` для `grid`. Скринридер озвучивает вариант вместе с названием раздела. При настройке компонента выполните следующие действия.

- **Задайте доступное имя** с помощью `aria-label` или `aria-labelledby`. У списка нет собственной видимой подписи.
- **Передайте `getItemTextValue`**, если содержимое строки отличается от простого текста. Это позволит искать по первым буквам.
- **Примените свойства из `getItemProps()`** к корневому элементу строки в своём `renderItem`, чтобы сохранить роль, идентификатор, обработчики клавиатуры и состояние строки.
- **Укажите `role="grid"`**, если в строках есть интерактивные элементы. Задайте им `tabIndex={-1}`. Фокус на них переводится с помощью `←` и `→`. Подробнее см. в разделе [Интерактивные строки](#интерактивные-строки).
- **Подключите поле ввода, которое удерживает фокус**, через [useListFocusOwner](#uselistfocusowner). Хук задаст `aria-activedescendant` автоматически.

### Управление с клавиатуры

| Клавиша                           | Действие                                                                                                                                                                                                                                                                                                                                |
| :-------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `↑` / `↓`                         | Перейти к предыдущему или следующему элементу. Дойдя до края, перемещение продолжается с противоположного конца списка                                                                                                                                                                                                                  |
| `PageUp` / `PageDown`             | Перейти на десять элементов вверх или вниз с остановкой на первом или последнем элементе. Если активного элемента ещё нет, `PageDown` начинает с начала списка, а `PageUp` — с конца                                                                                                                                                    |
| `Home` / `End`                    | Перейти к первому или последнему элементу. Если фокус находится в `input`, `textarea` или элементе с `contenteditable`, эти клавиши перемещают текстовый курсор согласно рекомендациям APG для редактируемого комбобокса                                                                                                                |
| Символьные клавиши                | Перейти к элементу, текст которого начинается с введённых символов. Запрос сбрасывается через секунду после последнего нажатия. Повторный ввод одного символа циклически переключает элементы, которые с него начинаются. Символы поиска не активируют горячие клавиши приложения. Если фокус в текстовом поле, символы вводятся в него |
| `Enter`                           | Выполнить действие для активного элемента (`onItemAction`)                                                                                                                                                                                                                                                                              |
| `Space`                           | Выбрать активный элемент, если выбор включён. Во время поиска по первым буквам добавить пробел в запрос. Это относится и к внешнему элементу без текстового курсора                                                                                                                                                                     |
| `Shift` + клик, `Shift` + `↑`/`↓` | Выбрать диапазон в режиме `multiple`. При нажатом `Shift` стрелки останавливаются на границах списка                                                                                                                                                                                                                                    |
| `Shift` + `Space`                 | Выбрать диапазон до активного элемента в режиме `multiple`                                                                                                                                                                                                                                                                              |
| `Ctrl`/`Cmd` + `A`                | Выбрать все элементы в режиме `multiple`. При внешнем управлении фокусом сочетание обрабатывает поле ввода                                                                                                                                                                                                                              |
| `←` / `→`                         | Перейти к интерактивным элементам ячейки или обратно к строке в режиме `role="grid"`. В интерфейсе справа налево направления меняются местами                                                                                                                                                                                           |
| `Tab`                             | Выйти из списка. Список занимает одну позицию в порядке перехода по `Tab`                                                                                                                                                                                                                                                               |

## Свойства

### List

| Название            | Описание                                                                                                                                     |                                 Тип                                 |           По умолчанию           |
| :------------------ | :------------------------------------------------------------------------------------------------------------------------------------------- | :-----------------------------------------------------------------: | :------------------------------: |
| items               | Данные списка в виде строк или объектов                                                                                                      |                           `readonly T[]`                            |                                  |
| aria-label          | Доступное имя списка для скринридера                                                                                                         |                              `string`                               |                                  |
| aria-labelledby     | Идентификатор элемента, который задаёт имя списка вместо `aria-label`                                                                        |                              `string`                               |                                  |
| getItemId           | Уникальный идентификатор элемента                                                                                                            |                        `(item: T) => string`                        |          `(i) => i.id`           |
| getItemDisabled     | Недоступен ли элемент                                                                                                                        |                       `(item: T) => boolean`                        |      `(i) => !!i.disabled`       |
| getItemChildren     | Дочерние элементы раздела                                                                                                                    |              `(item: T) => readonly T[] \| undefined`               | `item.children`, если это массив |
| getItemContent      | Содержимое строки                                                                                                                            |                   `(item: T) => React.ReactNode`                    |   Сам элемент, если это строка   |
| getItemTextValue    | Текст для поиска по первым буквам                                                                                                            |                        `(item: T) => string`                        |    `content`, если это строка    |
| activeItemId        | Идентификатор активного элемента в управляемом режиме. Значение `null` снимает активацию                                                     |                          `string \| null`                           |                                  |
| defaultActiveItemId | Идентификатор изначально активного элемента в неуправляемом режиме                                                                           |                              `string`                               |                                  |
| onActiveItemUpdate  | Обработчик смены активного элемента                                                                                                          |                   `(id: string \| null) => void`                    |                                  |
| onItemAction        | Обработчик нажатия мышью или клавишей `Enter`, а при включённом выборе также клавишей `Space`                                                | `(id: string, item: T, event: MouseEvent \| KeyboardEvent) => void` |                                  |
| selectionMode       | Режим выбора                                                                                                                                 |                      `'single' \| 'multiple'`                       |                                  |
| selectedIds         | Идентификаторы выбранных элементов в управляемом режиме                                                                                      |                         `readonly string[]`                         |                                  |
| defaultSelectedIds  | Идентификаторы изначально выбранных элементов в неуправляемом режиме                                                                         |                         `readonly string[]`                         |                                  |
| onSelectedUpdate    | Обработчик изменения выбора                                                                                                                  |                      `(ids: string[]) => void`                      |                                  |
| dnd                 | Адаптер перетаскивания. Имеет приоритет над `ListDndContext`                                                                                 |                         `ListDndAdapter<T>`                         |                                  |
| role                | Роль ARIA. Для строк с интерактивными элементами укажите `grid`                                                                              |                        `'listbox' \| 'grid'`                        |           `'listbox'`            |
| focusOwner          | Внешний элемент управления фокусом (`useListFocusOwner`)                                                                                     |                          `ListFocusOwner`                           |                                  |
| activateOnHover     | Активировать строку при движении указателя над ней. Перемещение строк под неподвижным указателем не меняет активный элемент                  |                              `boolean`                              |              `true`              |
| renderItem          | Функция отображения строки                                                                                                                   |                      `(ctx, helpers) => node`                       |                                  |
| id                  | Базовый идентификатор для строк и значение внешнего атрибута `aria-controls`                                                                 |                              `string`                               |     Создаётся автоматически      |
| size                | Размер строк                                                                                                                                 |                     `'s' \| 'm' \| 'l' \| 'xl'`                     |              `'m'`               |
| className           | CSS-класс корневого элемента                                                                                                                 |                              `string`                               |                                  |
| style               | Встроенные стили корневого элемента                                                                                                          |                        `React.CSSProperties`                        |                                  |
| containerProps      | Дополнительные свойства DOM корневого элемента, например `onScroll` и `data-*`. Объединяются со свойствами списка по правилам `getItemProps` |                   `ListPropsOverrides` без `ref`                    |                                  |
| qa                  | Значение атрибута `data-qa` корневого элемента для тестов                                                                                    |                              `string`                               |                                  |
| apiRef              | Ссылка на [императивный API](#императивный-api)                                                                                              |                        `React.Ref<ListApi>`                         |                                  |
| ref                 | Ссылка на корневой элемент                                                                                                                   |                     `React.Ref<HTMLDivElement>`                     |                                  |

Для использования в `renderItem` у компонента есть два статических свойства. `List.ItemView` отображает обычные строки, `List.SectionHeader` — заголовки разделов. Заголовок занимает одну строку и обрезается с многоточием, если текст не помещается. Вместе со списком экспортируются функция перестановки элементов `moveItem` и контекст `ListDndContext` для передачи адаптера из обёртки. Инструменты для рекомендуемой библиотеки перетаскивания доступны в отдельном модуле `@gravity-ui/uikit/hello-pangea-dnd`. Подробнее см. в разделе [HelloPangeaDnd](../HelloPangeaDnd/README.md).

### ListApi

Объект, доступный через `apiRef`. Тип `ListScrollAlign` задаёт допустимые значения `align`.

| Название     | Описание                                     |                         Тип                         |
| :----------- | :------------------------------------------- | :-------------------------------------------------: |
| focus        | [Перевести фокус в список](#focus)           |       `(options?: ListFocusOptions) => void`        |
| scrollToItem | [Прокрутить список до строки](#scrolltoitem) | `(id: string, options?: ListScrollOptions) => void` |

### ListItemContext

Первый аргумент `renderItem` содержит данные строки.

| Название            | Описание                                                                             |                    Тип                     |
| :------------------ | :----------------------------------------------------------------------------------- | :----------------------------------------: |
| id                  | Идентификатор элемента, который использует список                                    |                  `string`                  |
| item                | Исходный элемент                                                                     |                    `T`                     |
| index               | Индекс среди отображаемых строк с учётом заголовков разделов                         |                  `number`                  |
| kind                | Тип строки — вариант или заголовок раздела                                           |           `'item' \| 'section'`            |
| content             | Результат `getItemContent`                                                           |       `React.ReactNode \| undefined`       |
| state.active        | Активна ли строка                                                                    |                 `boolean`                  |
| state.cursorVisible | Виден ли курсор клавиатуры. Свойство есть только у активной строки                   |           `boolean \| undefined`           |
| state.disabled      | Результат `getItemDisabled`                                                          |                 `boolean`                  |
| state.selected      | Выбрана ли строка. Свойство доступно при включённом выборе                           |           `boolean \| undefined`           |
| state.dragging      | Перетаскивается ли строка. Свойство доступно при заданном `dnd`                      |           `boolean \| undefined`           |
| state.dropTarget    | Край строки, у которого будет вставлен элемент. Свойство доступно при заданном `dnd` | `'before' \| 'after' \| null \| undefined` |

### ListItemHelpers

Второй аргумент `renderItem` содержит функции для получения свойств строки. Каждая функция объединяет переданные ей значения со свойствами списка. Обработчики вызываются по очереди, значения `className`, `ref` и `style` объединяются, а ключи со значением `undefined` пропускаются.

| Название         | Описание                                                                                                                                                                                                                                |
| :--------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| getItemProps     | Свойства корневого элемента строки, включая роль, идентификатор в DOM, `tabIndex`, обработчики и атрибуты данных                                                                                                                        |
| getItemViewProps | Возвращает `size`, `active` и `disabled` для `List.ItemView`, а при включённом выборе — ещё `selected` и `selectionStyle`. Во время перетаскивания также возвращает `hovered: false`. Для заголовка раздела возвращается только `size`. |
| getCellProps     | Свойства ячейки при `role="grid"`. В режиме `listbox` возвращает пустой объект, поэтому один `renderItem` подходит для обоих режимов                                                                                                    |

При создании обёртки над `renderItem` используйте типы `ListItemDOMProps`, `ListCellDOMProps`, `ListItemViewStateProps` и `ListPropsOverrides` для результатов функций и переопределяемых свойств. Для свойств адаптера перетаскивания предусмотрен тип `ListDndProps`.

### Атрибуты данных

Список добавляет атрибуты строкам и корневому элементу, чтобы стилизовать собственную разметку через CSS. Когда состояние выключено, список удаляет соответствующий атрибут. Проверяйте его наличие с помощью CSS-селектора, например `[data-selected]`.

| Атрибут            | Элемент          | Условие                                                                          |
| :----------------- | :--------------- | :------------------------------------------------------------------------------- |
| `data-active`      | Строка           | Строка активна                                                                   |
| `data-disabled`    | Строка           | Элемент недоступен                                                               |
| `data-selected`    | Строка           | Строка выбрана при включённом выборе                                             |
| `data-dragging`    | Строка           | Строку перетаскивают при заданном `dnd`                                          |
| `data-drop-target` | Строка           | Место вставки у этой строки. Значения `before` и `after` указывают на её край    |
| `data-drag-active` | Корневой элемент | В списке идёт перетаскивание                                                     |
| `data-first-row`   | Заголовок        | Заголовок раздела стоит первой строкой списка. Над ним нет отступа и разделителя |
| `data-qa`          | Корневой элемент | Задано значение свойства `qa`                                                    |

### ListVirtualizer

Обёртка для [виртуализации](#виртуализация) импортируется из `@gravity-ui/uikit/virtualizer`. Для неё требуется дополнительная зависимость `@tanstack/react-virtual`.

| Название         | Описание                                                                                                                    |             Тип             |       По умолчанию       |
| :--------------- | :-------------------------------------------------------------------------------------------------------------------------- | :-------------------------: | :----------------------: |
| children         | Вложенный `<List>`                                                                                                          |         `ReactNode`         |                          |
| estimateItemSize | Оценка высоты строки до рендера. Можно передать число или функцию, которая принимает контекст строки                        | `number \| (ctx) => number` | Зависит от `size` списка |
| measure          | Измерять фактическую высоту строк после монтирования. Поддерживает строки разной высоты                                     |          `boolean`          |          `true`          |
| minItemsCount    | Минимальное число строк для включения виртуализации. В `Select` учитываются только варианты, без заголовков групп и фильтра |          `number`           |           `0`            |
| overscan         | Количество дополнительных строк за пределами видимой области                                                                |          `number`           |           `5`            |

Вложенная обёртка наследует все свойства, которые вы не указали явно, от внешней обёртки. В таблице приведены значения по умолчанию для самой внешней обёртки.

### ListDndAdapter

Свойство `dnd` принимает объект типа `ListDndAdapter<T>` для настройки [перетаскивания](#перетаскивание). Здесь `T` — тип элемента списка.

| Название              | Описание                                                                                                                               |                          Тип                          |
| :-------------------- | :------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------: |
| getContainerDndProps? | Свойства корневого элемента списка, который служит областью сброса. Для библиотек, регистрирующих элемент, передайте `ref`             |                 `() => ListDndProps`                  |
| getItemDndProps?      | Свойства строки. `getItemProps` добавляет их после базовых свойств и перед пользовательскими переопределениями                         |            `(id: string) => ListDndProps`             |
| draggingId?           | Идентификатор перетаскиваемого элемента. Определяет `ctx.state.dragging` и `data-dragging`                                             |                   `string \| null`                    |
| dropTarget?           | Объект `{id, position}` определяет `ctx.state.dropTarget`. Индикатор места вставки рисует список                                       | `{id: string; position: 'before' \| 'after'} \| null` |
| placeholder?          | Последний дочерний элемент корневого контейнера, например заполнитель промежутка в `@hello-pangea/dnd`. При виртуализации пропускается |                      `ReactNode`                      |
| renderItem?           | Функция отображения строки, если у списка нет своего `renderItem`. Сохраняйте ссылку на функцию между рендерами                        |     `(ctx: ListItemContext<T>, helpers) => node`      |
