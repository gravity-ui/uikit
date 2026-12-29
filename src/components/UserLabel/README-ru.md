# UserLabel

`UserLabel` — компактная метка с аватаром и именем или адресом электронной почты пользователя. Она подходит для упоминаний в тексте и списков. Для развёрнутого профиля используйте `User`, для одного изображения — `Avatar`.

## Тип

Свойство `type` определяет вид аватара. Используйте `"person"` для пользователя, `"email"` для адреса электронной почты и `"empty"` для метки без аватара.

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

При `type="person"` в свойство `avatar` можно передать URL изображения, объект со свойствами [Avatar](../Avatar/README.md) или собственный React-элемент.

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

Задайте `onClick`, чтобы обрабатывать нажатия на метку, и `onCloseClick`, чтобы добавить кнопку закрытия.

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

| Имя          | Описание                                                   |                                        Тип                                         | Значение по умолчанию |
| :----------- | :--------------------------------------------------------- | :--------------------------------------------------------------------------------: | :-------------------: |
| type         | Внешний вид аватара.                                       |                           `'person'` `'email'` `'empty'`                           |      `'person'`       |
| view         | Внешний вид компонента `UserLabel`.                        |                               `'outlined'` `'clear'`                               |     `'outlined'`      |
| size         | Размер аватара.                                            |                  `'3xs'` `'2xs'` `'xs'` `'s'` `'m'` `'l'` `'xl'`                   |         `'s'`         |
| avatar       | Аватар пользователя.                                       | [Свойства аватара](../Avatar/README.md#properties) `string` и `React.ReactElement` |                       |
| text         | Текст метки.                                               |                                 `React.ReactNode`                                  |                       |
| description  | Описание пользователя. Отображается в размерах `l` и `xl`. |                                 `React.ReactNode`                                  |                       |
| onClick      | Обработчик события `click` для компонента.                 |                                     `Function`                                     |                       |
| onCloseClick | Обработчик события `click` для кнопки с иконкой крестика.  |                                     `Function`                                     |                       |
| className    | Пользовательский CSS-класс корневого элемента.             |                                      `string`                                      |                       |
| style        | HTML-атрибут `style`.                                      |                               `React.CSSProperties`                                |                       |
| qa           | HTML-атрибут `data-qa`, используется для тестирования.     |                                      `string`                                      |                       |

## API CSS

| Имя                                      | Описание                                               |
| :--------------------------------------- | :----------------------------------------------------- |
| `--g-user-label-size`                    | Ширина и высота аватара, а также высота метки.         |
| `--g-user-label-border-radius`           | Радиус скругления углов метки.                         |
| `--g-user-label-padding`                 | Горизонтальные отступы внутри метки.                   |
| `--g-user-label-gap`                     | Расстояние между аватаром, текстом и кнопкой закрытия. |
| `--g-user-label-text-font-weight`        | Насыщенность шрифта основного текста.                  |
| `--g-user-label-text-font-size`          | Размер шрифта основного текста.                        |
| `--g-user-label-text-line-height`        | Высота строки основного текста.                        |
| `--g-user-label-description-font-weight` | Насыщенность шрифта описания.                          |
| `--g-user-label-description-font-size`   | Размер шрифта описания.                                |
| `--g-user-label-description-line-height` | Высота строки описания.                                |
