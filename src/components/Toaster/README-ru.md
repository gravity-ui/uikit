<!--GITHUB_BLOCK-->

# Toaster

<!--/GITHUB_BLOCK-->

`Toaster` — компонент для настраиваемых уведомлений.

## Использование Toaster

Чтобы показывать тосты в вашем приложении, необходимо обернуть приложение в `ToasterProvider`.

```jsx
import {Toaster, ToasterComponent, ToasterProvider} from '@gravity-ui/uikit';

const toaster = new Toaster();

const root = ReactDOMClient.createRoot(document.getElementById('root'));
root.render(
  <ToasterProvider toaster={toaster}>
    <App />
    <ToasterComponent className="optional additional classes" />
  </ToasterProvider>,
);
```

Экземпляр `toaster` хранит состояние уведомлений. К нему обращаются хук `useToaster` и компонент высшего порядка `withToaster`.

Вы также можете использовать `toaster` напрямую в различных частях вашего приложения (вне React):

```js
toaster.add({
  name: 'welcome',
  title: 'Привет!',
});
```

Необходимо использовать один и тот же экземпляр `Toaster` в React и за его пределами, чтобы все тосты отображались в одном контейнере на экране. Вы можете реализовать эту логику самостоятельно или импортировать готовый экземпляр из модуля `toaster-singleton`.

```js
import {toaster} from '@gravity-ui/uikit/toaster-singleton';
```

## Использование `useToaster`

Вы можете показывать тосты с помощью хука `useToaster` в компонентах вашего приложения:

```jsx
import {useToaster} from '@gravity-ui/uikit';
import {useEffect} from 'react';

export function FoobarComponent() {
  const {add} = useToaster();

  useEffect(() => {
    add({
      name: 'welcome',
      title: 'Привет!',
    });
  }, [add]);

  return null;
}
```

Хук возвращает [методы](#методы) `add`, `update`, `remove`, `removeAll` и `has`.

## Использование `Toaster` как HOC

Для классовых компонентов можно использовать HOC `withToaster`, который добавит свойство `toaster` в ваш компонент.

```jsx
import {Component} from 'react';
import {withToaster} from '@gravity-ui/uikit';

class FoobarComponent extends Component {
  componentDidMount() {
    this.props.toaster.add({name: 'welcome', title: 'Привет!'});
  }

  render() {
    return null;
  }
}

const FoobarWithToaster = withToaster()(FoobarComponent);
```

## Свойства

Свойства `ToasterComponent` управляют отображением уведомлений.

| Имя       | Описание                                                                                                 |    Тип    | Значение по умолчанию |
| :-------- | :------------------------------------------------------------------------------------------------------- | :-------: | :-------------------: |
| className | Дополнительный CSS-класс контейнера уведомлений в портале.                                               | `string`  |                       |
| mobile    | Включает мобильное представление. Если свойство не задано, компонент использует результат `useMobile()`. | `boolean` |                       |
| hasPortal | Отображает уведомления внутри `Portal`. При `false` список выводится на месте `ToasterComponent`.        | `boolean` |        `true`         |

## Аргументы конструктора

Создайте экземпляр с помощью `new Toaster()` без аргументов. Передайте его в `ToasterProvider`, а свойства `className` и `mobile` задайте у `ToasterComponent`.

## Методы

| Название метода               | Параметры                       | Описание                                                                                      |
| :---------------------------- | :------------------------------ | :-------------------------------------------------------------------------------------------- |
| add(toastOptions)             | `Object`                        | Создаёт уведомление. Если уведомление с таким именем уже есть, заменяет его.                  |
| remove(name)                  | `string`                        | Вручную удаляет существующее уведомление.                                                     |
| removeAll()                   |                                 | Удаляет все уведомления.                                                                      |
| update(name, overrideOptions) | `string`, `Partial<ToastProps>` | Обновляет указанные свойства уведомления, например `title`, `theme`, `content` или `actions`. |
| has(name)                     | `string`                        | Проверяет наличие тоста с заданным именем в списке отображаемых тостов.                       |

## Дополнительно о методе `add`

Он принимает аргумент `toastOptions` с данными текущего уведомления:

| Параметр   | Тип                                     | Обязательное | Значение по умолчанию | Описание                                                                                                                                                                                                                                                |
| :--------- | :-------------------------------------- | :----------- | :-------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| name       | `string`                                | Да           |                       | Уникальное имя уведомления.                                                                                                                                                                                                                             |
| title      | `string`                                |              |                       | Заголовок уведомления.                                                                                                                                                                                                                                  |
| className  | `string`                                |              |                       | CSS-класс.                                                                                                                                                                                                                                              |
| autoHiding | `number` или `false`                    |              | 5000                  | Время задержки в миллисекундах перед скрытием уведомления. Для отключения автоматического скрытия тоста установите значение `false`.                                                                                                                    |
| content    | `node`                                  |              | `undefined`           | Содержимое уведомления. Оно может включать [все, что можно отобразить: числа, строки, элементы или массив](https://reactjs.org/docs/typechecking-with-proptypes.html#proptypes).                                                                        |
| theme      | `string`                                |              | `"normal"`            | Тема уведомления. Возможные значения: `"normal"`, `"info"`, `"success"`, `"warning"`, `danger`, `"utility"`. Если для `theme` установить любое значение, кроме `"normal"`, в заголовок уведомления добавится иконка. _По умолчанию иконка отсутствует_. |
| isClosable | `boolean`                               |              | `true`                | Конфигурация, управляющая отображением иконки X, которая позволяет пользователю закрыть уведомление.                                                                                                                                                    |
| actions    | `ToastAction[] \| () => ReactElement`   |              | `undefined`           | Массив [действий](./types.ts#L12), отображаемых после `content`, или коллбек, возвращающий элемент React.                                                                                                                                               |
| renderIcon | `(toastProps: ToastProps) => ReactNode` |              | `undefined`           | Используется для кастомизации иконки тоста. По умолчанию используется поведение на основе типа.                                                                                                                                                         |

Каждое действие (`action`) — это объект со следующими параметрами:

| Параметр         | Тип                                             | Обязательное | Значение по умолчанию | Описание                                                             |
| :--------------- | :---------------------------------------------- | :----------- | :-------------------- | :------------------------------------------------------------------- |
| label            | `string`                                        | Да           |                       | Описание действия.                                                   |
| onClick          | `() => void`                                    | Да           |                       | Обработчик клика по действию.                                        |
| view             | [`ButtonView`](../Button/README-ru.md#свойства) |              | `outlined`            | Внешний вид действия, соответствует `view` для `<Button/>`.          |
| removeAfterClick | `boolean`                                       |              | `true`                | Включает или отключает закрытие уведомления после клика по действию. |

## API CSS

| Имя                        | Описание                   |
| :------------------------- | :------------------------- |
| `--g-toaster-width`        | Ширина контейнера.         |
| `--g-toaster-item-padding` | Отступы элемента.          |
| `--g-toaster-item-gap`     | Интервал между элементами. |
