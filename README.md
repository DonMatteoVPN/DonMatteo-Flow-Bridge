<div align="center">

<img src="assets/dm-flow-logo.png" alt="DonMatteo Eco System — Flow Bridge" width="160" />

# DonMatteo Eco System — Flow Bridge

**Полный доступ к [Google Flow](https://flow.google.com/) с любого Google-аккаунта в один клик — без настроек и лишних действий.**

[![Version](https://img.shields.io/badge/Версия-2.2.0-ff8a2b?style=for-the-badge)](https://github.com/DonMatteoVPN/DonMatteo-Flow-Bridge/releases/latest)
[![OTA](https://img.shields.io/badge/Обновления-OTA_Авто-2ee59d?style=for-the-badge)](#автоматические-обновления-ota)
[![Shop](https://img.shields.io/badge/DonMatteo_Shop-Лицензии_на_Автоустановщики-ff6b00?style=for-the-badge)](https://reshala-app-portal.ru/)
[![Ecosystem](https://img.shields.io/badge/GitHub-Профиль_Экосистемы-38bdf8?style=for-the-badge)](https://github.com/DonMatteoVPN)

</div>

---

## Зачем нужен Flow Bridge

Сервис **[Google Flow](https://flow.google.com/)** часто блокирует доступ для аккаунтов из ряда стран. **Flow Bridge** от **DonMatteo Eco System** автоматически снимает региональные ограничения прямо в вашем браузере — достаточно установить один раз, и Google Flow открывается свободно.

* **Автообновление правил по воздуху (OTA)** — расширение само синхронизирует актуальные правила обхода из `remote-config.json` без повторного скачивания архива.
* **Встроенное интерактивное меню** — прямо на странице Google Flow появляется фирменная иконка DonMatteo (можно перетаскивать или свернуть к краю экрана) с быстрым доступом к статусу, магазину и GitHub экосистемы.
* **Полная безопасность** — инструмент работает локально для домена `flow.google.com` и не собирает личные данные.
* **Два удобных формата** — выбирайте 1-клик установку с полным автообновлением (Tampermonkey) или отдельное расширение для браузера.

---

## Способ 1 — Установка в 1 клик через Tampermonkey *(Рекомендуется)*

Самый быстрый и полностью автономный вариант: и правила, и сам код обновляются автоматически.

1. Если у вас ещё нет менеджера скриптов, установите **[Tampermonkey](https://www.tampermonkey.net/)** из магазина расширений вашего браузера.
2. Нажмите на прямую ссылку для установки модуля:

   👉 **[Установить DonMatteo Flow Bridge (1 клик)](https://raw.githubusercontent.com/DonMatteoVPN/DonMatteo-Flow-Bridge/main/userscript/dm-flow-bridge.user.js)**

3. В открывшейся вкладке Tampermonkey нажмите кнопку **«Установить»** (Install).
4. Откройте **[flow.google.com](https://flow.google.com/)** — всё готово к работе.

---

## Способ 2 — Расширение для браузера (Chrome / Edge / Brave / Opera)

Отдельное фирменное расширение с иконкой на панели браузера, автообновлением правил **OTA** и уведомлениями о новых релизах.

1. Скачайте готовый архив расширения:

   👉 **[Скачать DonMatteo-Flow-Bridge-Chrome.zip (последняя версия)](https://github.com/DonMatteoVPN/DonMatteo-Flow-Bridge/releases/latest/download/DonMatteo-Flow-Bridge-Chrome.zip)**  
   *(либо откройте раздел [Релизы](https://github.com/DonMatteoVPN/DonMatteo-Flow-Bridge/releases/latest))*

2. Распакуйте скачанный архив в любую удобную папку на компьютере (не удаляйте эту папку после установки).
3. В адресной строке браузера откройте `chrome://extensions/` *(для Edge: `edge://extensions/`, для Opera: `opera://extensions/`)*.
4. В правом верхнем углу включите переключатель **«Режим разработчика»** (*Developer mode*).
5. Нажмите **«Загрузить распакованное расширение»** (*Load unpacked*) и выберите распакованную папку.
6. Перейдите на **[flow.google.com](https://flow.google.com/)** — модуль уже активен.

---

## Автоматические обновления OTA

* **Правила совместимости и промо-блоки** обновляются **автоматически каждые 6 часов** (и вручную по кнопке обновления 🔄 в меню расширения) — переустанавливать архив не нужно.
* **Крупные обновления ядра** — если выйдет новая версия движка, на иконке расширения появится яркий бейдж **`NEW`**, а внутри меню откроется кнопка быстрого скачивания свежего архива.

---

## Экосистема DonMatteo Eco System

| Ресурс | Что внутри | Ссылка |
| --- | --- | --- |
| **DonMatteo Shop** | Лицензии на автоустановщики под оригинальные сборки Remnawave, VPN-ноды, Telegram-бота, веб-кабинет и форки: наши разработки для полной автоматической установки и настройки серверов под продакшен | [**reshala-app-portal.ru ↗**](https://reshala-app-portal.ru/) |
| **Профиль экосистемы на GitHub** | Автоустановщики под оригинальные сборки и форки, независимые Go-агенты (Panel · Node · Bot), мониторинг и релизы | [**github.com/DonMatteoVPN ↗**](https://github.com/DonMatteoVPN) |

---

## Частые вопросы

**Нужно ли что-то нажимать перед каждым входом в Google Flow?**  
Нет. Модуль срабатывает автоматически при открытии `flow.google.com`.

**Вкладка Google Flow уже была открыта до установки — что делать?**  
Просто обновите страницу (`F5` или `Ctrl+R`).

**Как обновить правила вручную?**  
Нажмите на иконку расширения **Flow Bridge** на панели браузера и кликните кнопку обновления 🔄 рядом с кнопкой запуска Google Flow.

---

<div align="center">

**DonMatteo Eco System** · [DonMatteo Shop](https://reshala-app-portal.ru/) · [GitHub Профиль Экосистемы](https://github.com/DonMatteoVPN)

</div>
