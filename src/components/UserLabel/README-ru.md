# UserLabel

Компонент `UserLabel` служит для отображения пользователей и любой связанной с ними информации.

## Тип

Используется для управления внешним видом аватара. Выберите `"person"` для персонализированной сущности или `"email"` для адреса электронной почты. Если аватар не нужен, выберите `"empty"`.

<!--SANDBOX
import {UserLabel} from '@gravity-ui/uikit';

export default function () {
    return (
        <>
            <UserLabel type="person" text="Charles Darwin" />
            <UserLabel type="email" text="email@example.com" />
            <UserLabel type="empty" text="Alan Turing" />
        </>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<UserLabel type="person" text="Charles Darwin (person)" />
<UserLabel type="email" text="email@example.com (email)" />
<UserLabel type="empty" text="Alan Turing (empty)" />
```

<!--/GITHUB_BLOCK-->

## Аватар

`UserLabel` можно использовать с пользовательским аватаром, но только при `type: 'person'`. Можно передать изображение, свойство компонента [Avatar](../Avatar/README.md) или пользовательский узел React.

<!--SANDBOX
import {GraduationCap} from '@gravity-ui/icons';
import {UserLabel} from '@gravity-ui/uikit';

export default function () {
    return (
        <>
            <UserLabel
                type="person"
                avatar="https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/Charles_Darwin_by_Julia_Margaret_Cameron%2C_c._1868.jpg/193px-Charles_Darwin_by_Julia_Margaret_Cameron%2C_c._1868.jpg"
                text="Charles Darwin"
            />
            <UserLabel type="person" avatar={{icon: GraduationCap}} text="Charles Darwin" />
        </>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
import {GraduationCap} from '@gravity-ui/icons';

<UserLabel type="person" avatar="<url>" text="Charles Darwin" />
<UserLabel type="person" avatar={{icon: GraduationCap}} text="Charles Darwin" />
```

<!--/GITHUB_BLOCK-->

## Интерактивность

`UserLabel` также поддерживает интерактивные функции, такие как кликабельность и возможность закрытия.

<!--SANDBOX
import {UserLabel} from '@gravity-ui/uikit';

export default function () {
    return (
        <>
            <UserLabel text="Charles Darwin" onClick={() => alert('onClick triggered')} />
            <UserLabel text="Charles Darwin" onCloseClick={() => alert('onCloseClick triggered')} />
        </>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<UserLabel text="Charles Darwin" onClick={() => alert('onClick triggered')} />
<UserLabel text="Charles Darwin" onCloseClick={() => alert('onCloseClick triggered')} />
```

<!--/GITHUB_BLOCK-->

## Свойства

| Имя          | Описание                                                  |                                        Тип                                         | Значение по умолчанию |
| :----------- | :-------------------------------------------------------- | :--------------------------------------------------------------------------------: | :-------------------: |
| type         | Внешний вид аватара.                                      |                           `'person'` `'email'` `'empty'`                           |      `'person'`       |
| avatar       | Аватар пользователя.                                      | [Свойства аватара](../Avatar/README.md#properties) `string` и `React.ReactElement` |                       |
| text         | Текст метки.                                              |                                 `React.ReactNode`                                  |                       |
| description  | Дополнительное описание пользователя.                     |                                 `React.ReactNode`                                  |                       |
| view         | Внешний вид компонента `UserLabel`.                       |                               `'outlined'` `'clear'`                               |     `'outlined'`      |
| onClick      | Обработчик события `click` для компонента.                |                                     `Function`                                     |                       |
| onCloseClick | Обработчик события `click` для кнопки с иконкой крестика. |                                     `Function`                                     |                       |
| className    | Пользовательский CSS-класс корневого элемента.            |                                      `string`                                      |                       |
| style        | HTML-атрибут `style`.                                     |                               `React.CSSProperties`                                |                       |
| qa           | HTML-атрибут `data-qa`, используется для тестирования.    |                                      `string`                                      |                       |
| size         | Размер аватара.                                           |                  `'3xs'` `'2xs'` `'xs'` `'s'` `'m'` `'l'` `'xl'`                   |         `'s'`         |

## API CSS

| Имя                          | Описание              |
| :--------------------------- | :-------------------- |
| `--g-user-label-font-size`   | Размер шрифта текста. |
| `--g-user-label-line-height` | Высота строки текста. |
