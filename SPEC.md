# SPEC.md — Life Dashboard

> Спецификация за изграждане на приложението от нулата от AI агент (напр. Claude Code).
> Източник на изискванията: Notion таблото „Life dashboard“ на собственичката.
> Текстът е на български; всички идентификатори в кода (класове, таблици, полета, endpoints, ключове за преводи) са на английски.

---

## 0. Как да ползваш този документ (за агента)

- Изграждай **по етапите в раздел 9**, в този ред. Не започвай следващ етап, преди текущият да покрива критериите за приемане от раздел 8.
- Когато нещо не е описано тук, избери най-простото решение, което не нарушава правилата от раздел 5, и го запиши в `docs/DECISIONS.md` (дата, решение, причина).
- Не добавяй функционалности от раздел 7 („Извън обхвата“).
- Всеки модул (секция от менюто) е самостоятелен: собствен пакет в backend, собствена папка във frontend, собствени Liquibase changesets.

---

## 1. Цел, потребители и технологии

### 1.1 Цел

Лично уеб приложение тип „life dashboard“, което заменя таблото в Notion. Обединява на едно място:

- задачи за деня, седмицата и месеца (agenda);
- проследяване на навици (habit tracker) със серии (streaks) и месечна статистика;
- цели, vision board и месечна рефлексия;
- модули за фитнес, хранене, книги, финанси, пътувания, учене, проекти, гардероб, дом и предизвикателства.

Основната разлика спрямо Notion: навиците, категориите и правилата са **данни (редове)**, а не колони. Статистиките (streaks, проценти, месечни отчети) се **изчисляват**, вместо да се поддържат ръчно в отделни таблици.

### 1.2 Потребители и роли

| Роля | Описание |
|---|---|
| `USER` | Единствената роля във v1. Вижда и променя **само своите** данни. |

- Във v1 приложението се ползва от един човек (собственичката).
- Архитектурата е **готова за много потребители**: всеки запис има `user_id`, всяка заявка се филтрира по текущия потребител.
- **Няма регистрация.** Единственият акаунт се създава автоматично при първото стартиране от env променливи (виж BR-AUTH-2).
- Роля `ADMIN` **не** се прави във v1.

### 1.3 Среда на работа

- **Етап 1:** локално на Mac (`scripts/life-dashboard.sh start`), достъп през браузър на `http://localhost:8090`. По желание се отваря само при вход в Mac-а и всяка сутрин.
- **По-късно:** хостнато + PWA, за да се инсталира на iPhone от Safari („Add to Home Screen“). Затова още от началото: responsive дизайн (mobile-first), вход с парола, конфигурация изцяло през env променливи.

---


### 1.4 Стек

| Слой | Избор |
|---|---|
| Език / runtime | Java 25 |
| Backend framework | Spring Boot 4.x (Web MVC, Data JPA, Security, Validation, Actuator) |
| База данни | PostgreSQL 18 |
| Миграции | Liquibase (YAML changelogs) |
| Мапване DTO ↔ entity | MapStruct |
| API документация | springdoc-openapi (Swagger UI на `/swagger-ui.html`) |
| Тестове backend | JUnit 5, Mockito, Spring Boot Test, Testcontainers (PostgreSQL) |
| Frontend | React 18 + TypeScript + Vite |
| Рутиране | React Router |
| Данни от сървъра | TanStack Query (кеширане, инвалидиране, optimistic updates) |
| Форми | React Hook Form + Zod |
| Стилове / UI | Tailwind CSS + shadcn/ui (Radix) |
| Графики | Recharts |
| Преводи | react-i18next (`en`, `bg`) |
| Дати | date-fns (с локали `enUS`, `bg`) |
| Тестове frontend | Vitest + React Testing Library; Playwright за e2e |
| PWA (по-късен етап) | vite-plugin-pwa |
| Контейнери | Docker, Docker Compose |

### 1.5 Обосновка

- **Spring Boot + PostgreSQL + Liquibase:** това е основният стек на собственичката, за да може сама да поддържа и разширява backend-а. PostgreSQL дава `date`, `numeric`, частични индекси и надеждни агрегации за статистиките.
- **React + TypeScript:** изрично избран. Нужен е за богат интерактивен интерфейс: отметки без презареждане, календар, drag & drop, графики, PWA. TypeScript и Zod пазят договора с API-то типизиран.
- **TanStack Query:** отметката на навик или задача трябва да е моментална (optimistic update) и да се синхронизира с dashboard-а без ръчно управление на състояние.
- **Tailwind + shadcn/ui:** готови достъпни компоненти (dialog, drawer, dropdown, calendar) без тежка UI библиотека. Лесно се постига „Notion“ визия: спокойни зелени и кремави тонове, много бяло пространство.
- **Сесия с HttpOnly cookie, без JWT:** SPA-то и API-то са на един и същ origin, затова сесийната бисквитка е по-проста и по-сигурна от JWT в localStorage.

### 1.6 Структура на repository-то

```
life-dashboard/
├── SPEC.md
├── README.md                 # как се стартира локално
├── docs/DECISIONS.md
├── docker-compose.yml        # db + app
├── .env.example
├── backend/
│   ├── pom.xml
│   └── src/main/java/com/lifedashboard/
│       ├── common/           # BaseEntity, грешки, CurrentUser, Clock, пагинация
│       ├── config/           # Security, CORS (само dev), OpenAPI, Jackson
│       ├── auth/  user/  category/  file/
│       ├── task/  habit/  thought/  reflection/  goal/  vision/
│       ├── book/  fitness/  meal/  finance/  travel/
│       ├── project/  document/  wardrobe/  challenge/  checklist/
│       └── dashboard/        # агрегиран endpoint за началния екран
│   └── src/main/resources/
│       ├── application.yml
│       └── db/changelog/
│           ├── db.changelog-master.yaml
│           └── changes/001-users.yaml, 002-categories.yaml, ...
└── frontend/
    ├── package.json
    ├── vite.config.ts        # proxy /api → localhost:8080 в dev
    └── src/
        ├── app/              # router, layout, providers
        ├── components/       # общи UI компоненти
        ├── features/<module>/  # pages, components, api.ts, types.ts
        ├── i18n/en.json, bg.json
        └── lib/              # apiClient, dates, format
```

Всеки backend модул: `XxxController`, `XxxService`, `XxxRepository`, `Xxx` (entity), `dto/`, `XxxMapper`.

### 1.7 Изпълнение

- **Dev:** `docker compose up db`; backend с `./mvnw spring-boot:run` (порт 8080); frontend с `npm run dev` (порт 5173, proxy `/api` към 8080).
- **„Prod“ локално и по-късно хостнато:** един Docker image. Dockerfile-ът build-ва frontend-а с Node и копира `dist/` в `static/` на Spring Boot. Spring сервира SPA-то и API-то на порт 8080 в контейнера (8090 на Mac-а); всички пътища без `/api` и без файлово разширение се пренасочват към `index.html`.
- Конфигурация само през env: `DB_URL`, `DB_USER`, `DB_PASSWORD`, `APP_INITIAL_USER_EMAIL`, `APP_INITIAL_USER_PASSWORD`, `APP_STORAGE_PATH`, `APP_MODULES_ENABLED`.

---

## 2. Функционалности по приоритет

Приоритети: **P0** = MVP (ползва се всеки ден), **P1** = скоро след MVP, **P2** = по-късно, **P3** = накрая.

### P0 — MVP

| # | Функционалност | Модул |
|---|---|---|
| F-01 | Вход/изход, сесия, настройки (език, часова зона, начало на седмицата, валута) | auth, user |
| F-02 | Layout с лява навигация, групирана като в Notion; модулите, които още не са готови, са скрити | app |
| F-03 | Начален екран (Dashboard): задачи за днес, навици за днес, мисъл за деня | dashboard |
| F-04 | Задачи: създаване, редакция, изтриване, статус, категория, хоризонт (ден/седмица/месец/без дата), оценена продължителност | task |
| F-05 | Задачите в седмицата (колони по дни = „Weekly planner“), с тези без дата отдолу | task |
| F-06 | Категории на задачите с цвят, предварително попълнени (Travel, Going out, Training, Doctor appointment, Beauty, Activity, Family, House, Event) | category |
| F-07 | Навици: създаване, редакция, подреждане, архивиране; честота „всеки ден“ или „N пъти седмично“ | habit |
| F-08 | Отмятане на навик за ден (днес и минали дни) | habit |
| F-09 | Статистики на навиците: текуща и най-дълга серия, % за седмица/месец, месечен heatmap, седмичен изглед | habit |
| F-10 | Мисъл за деня (една на ден) | thought |
| F-11 | Двуезичен интерфейс (EN/BG) | i18n |

### P1

| # | Функционалност | Модул |
|---|---|---|
| F-20 | Повтарящи се задачи (напр. „масаж на 2 седмици“, „козметик всеки месец“) | task |
| F-21 | Цели (Goals) с тагове (Fun, Improvement, Chill, Good), дата на изпълнение и снимка | goal |
| F-22 | Стъпки към целите (чеклист) и Vision board с една снимка | goal, vision |
| F-23 | Месечна рефлексия: Highlights, Challenges, Reflection за всеки месец + обобщение на навиците | reflection |
| F-24 | Book tracker: заглавие, автор, статус, начало/край, оценка 0–5 | book |
| F-25 | Качване на снимки (общ файлов модул) | file |

### P2

| # | Функционалност | Модул |
|---|---|---|
| F-30 | Програма от тренировъчни дни и библиотека със стречинг по зони, с описание и „какво прави“ | fitness |
| F-31 | Дневник на тренировките: упражнения, серии, повторения, тежест; следващият ден от програмата идва попълнен с последните тежести | fitness |
| F-32 | Рецепти с макроси (калории, протеин, въглехидрати, мазнини, фибри), време, трудност, линк | meal |
| F-33 | Седмично меню (Meal planner) по дни и хранения + дневни цели за макроси | meal |
| F-34 | Финанси: приходи и разходи, категории, месечен отчет, топ 10 разхода за месеца, годишна графика | finance |
| F-35 | Проекти с приоритет, дати и прогрес; задачи, свързани с проект | project |
| F-36 | Document hub: Markdown бележки с категории и ниво на познание (Not familiar / Familiar / Good knowledge) | document |
| F-37 | Вода, сън и разтягане за деня с едно-две докосвания; отмятат навиците сами | body |
| F-38 | Неделен преглед: седмицата в числа, недовършени задачи, фокус за следващата | review |

### P3

| # | Функционалност | Модул |
|---|---|---|
| F-40 | Пътувания (Travel planner): дестинация, дати, бюджет, чеклист за багаж; показват се в месечния календар | travel |
| F-41 | Events: списък с предстоящи събития (задачи от категории с флаг „събитие“) | task |
| F-42 | Stylist: гардероб (дрехи със снимки, тип, цвят, сезон, wishlist) и комбинации (outfits) | wardrobe |
| F-43 | House: задачи с категория House + повтарящи се домакински задачи | task |
| F-44 | Предизвикателства: свои дни и правила, дневни отметки, строг режим | challenge |
| F-45 | Чеклисти-шаблони (напр. „1 week reset“) с бутон за нулиране | checklist |
| F-46 | PWA: manifest, икони, инсталиране на iPhone, офлайн app shell | frontend |

---

## 3. Екрани

### 3.0 Общи елементи

**Layout (всички екрани след вход):**

- **Навигация:** групите са в заоблена лента най-горе („остров“), която при скролване се свива до текущата страница. Страниците на избраната група са в панел вляво (на мобилно: ред под лентата); група с една страница няма панел. Групите и редът са като в Notion:
  - *(горе)* Dashboard
  - **Lifestyle:** Goals, Weekly planner, Challenges и Vision board (последните две само ако са включени в Settings → Preferences), Checklists
  - **Health:** Body today, Fitness planner, Stretching, Meal planner, Recipes, Shopping list, Book tracker
  - **Finances:** Month, Every month, Savings and debts, Year, Travel planner, Events
  - **Learning:** Document hub, Projects
  - **Other:** Stylist, House
  - **Review:** Weekly review, Monthly reflection, Mood and energy, Positive thoughts, Habit tracker
  - *(горе вдясно)* Settings, Logout
- Всеки елемент има икона (lucide-react) и води към маршрута си. Активният елемент е маркиран.
- Елемент на модул, който не е в `APP_MODULES_ENABLED`, не се показва, а маршрутът му връща 404 страница. Така се пускат готовите модули постепенно.
- **Горна лента:** името на приложението (ръкописен шрифт), превключвател на езика EN/BG.
- **Визия:** спокойна палитра (маслиненозелено меню, кремав фон, бели карти с иконка и тънка линия; описана е в `DESIGN.md`), светла тема; тъмна тема е извън обхвата.
- **Празни състояния:** всеки списък без данни показва кратък текст и бутон за създаване на първия запис.
- **Изтриване:** винаги с диалог за потвърждение.
- **Грешки:** toast с преведено съобщение; формите показват грешките до полето. Когато приложението не може да се покаже (сървърът не отговаря при отваряне или страница се счупи), има обща страница „В момента не може да се отвори“ с бутон „Опитай пак“; при липсващ отговор пробва само на 5 секунди. Пропуснат отговор по-късно не скрива отворената страница.

### 3.1 Login — `/login`

- Полета: Email, Password. Бутон **Log in** → при успех към `/` (или към страницата, от която е пренасочен потребителят); при неуспех съобщение „Невалиден email или парола“.
- Няма линк или страница за регистрация.

### 3.2 Dashboard — `/`

Всичко, което се прави всеки ден, е тук, за да не се влиза във всяко меню. Три колони с еднаква височина от 1280px, две от 1024px, една на мобилно. Нищо не се показва два пъти.

- **Банер:** снимката от таблото с визия, ако таблото е включено; иначе рисуван пейзаж. Бутонът **Open vision board** е само при включено табло.
- **Поздрав и дата:** „Добро утро, Стела — сряда, 9 декември“. До тях: отметките за седмицата („18 of 35 checks“, 5 навика = 35 отметки с предстоящите дни), пръстен за всеки ден и процент за днес = изпълнени задачи за днес + DAILY навици.
- **Tasks:** една карта; най-горе е полето **Add a task for today…** (Enter = създаване). Във всяка група първи са задачите с по-висок приоритет (HIGH, MEDIUM, LOW, без приоритет), а изпълнените са последни. Групите:
  - **Today**: при равен приоритет по час, после по `sortOrder`;
  - **Overdue** (ако има): задачи с хоризонт DAY и минала дата, неизпълнени, с бутон **Move to today**;
  - **This week / This month**: задачите с хоризонт WEEK и MONTH за текущия период.
- **Lighten my day** (бутон долу в Tasks) отваря панел отстрани с неизпълнените задачи от Today и Overdue. До всяка се избира „Today“ или „This week“; предварително остават задачите с приоритет HIGH и днешните с час. При запис избраните стават DAY за днес, а другите се разпределят по дни (DAY) в останалите дни от седмицата: всяка отива в деня с най-малко неизпълнени задачи, при равенство в най-ранния. В последния ден на седмицата се разпределят из цялата следваща и бележка го казва („Today is Sunday…“). До всяка пише в кой ден отива. **Undo** връща предишните дати и часове. При ниска енергия (1–2) бутонът е оцветен; нищо не се мести само.
- **Empty my head** (до него) отваря панел с едно поле: всеки непразен ред става задача без дата (NONE), в реда, в който е написана, и се вижда в `/week` при „Without a date“. Затварянето на панела пази написаното, докато страницата е отворена.
- **My day:** един списък за отмятане: вода (−1/+1 бутилка и колко мл е бутилката), сън, тренировка (следващата от плана, **Log it** отваря формата), разтягане, после другите навици.
- **Food today:** калории за деня, храненията с отметка „изядено“, **+ Add a meal**, **Shopping list**.
- **How was the day?:** настроение, енергия и позитивна мисъл в една карта, под Tasks.
- **Money today** (3.13): под My day, в същата колона.
- **Challenges** (ако са включени): отделна карта с активните предизвикателства, „ден 23 от 75“ и само правилата, които още ги няма в My day; напомня, ако вчера не е довършено. Стои на цял ред под колоните.
- **Goals:** под Food today, в същата колона, активните цели, с най-близкия срок отпред, с напредък и следваща стъпка, която се отмята на място.
- **Tasks и Goals** от 1280px заемат височината, която оставят другите карти. Редовете, които не се побират, се скриват и долу пише „3 more“. **Money today** също се разтяга; My day, Food today и How was the day? са високи, колкото е съдържанието им.
- В последния ден на седмицата и на следващия: покана за неделния преглед, докато не е написан. В началото на месеца: покана за рефлексията.

Задачите, навиците, тялото и предизвикателствата идват от `GET /api/v1/dashboard?date=`; храната, парите и целите — от своите модули.

### 3.3 Weekly planner — `/week`

Една страница за всички задачи: `/week?date=2026-12-07`. Старите адреси `/tasks?date=` водят тук.

**Горе:** навигация ◀ ▶ (предишна/следваща седмица), бутон **This week** (само когато е отворена друга седмица), филтър по категория (multi-select), филтър по статус, бутон **+ New task**.

- 7 колони (понеделник–неделя, или от неделя според настройката), всяка с дата и задачите с хоризонт DAY за деня.
- Над колоните лента **What matters this week**: задачите с хоризонт WEEK, ред за добавяне и колко от задачите на седмицата са готови.
- Под колоните **Without a date**: задачите с хоризонт NONE, а под тях **This month** с тези с хоризонт MONTH.
- Drag & drop на задача между колоните сменя `plannedDate`. Drag в лентата я прави WEEK, в **Without a date** маха датата.
- **+** в колона → нова задача за този ден.
- Мобилно: колоните са вертикален списък по дни.

#### 3.3.5 Задача — drawer/форма
Полета: Title (задължително), Notes (Markdown), Horizon (Day/Week/Month/None), Date (според хоризонта: дата / седмица / месец), Time (по избор, само за Day), Category, Status (Not started / In progress / Done), Priority (Low/Medium/High, по избор), Estimated duration (минути), Project (P2).
Бутони: **Save**, **Cancel**, **Delete** (с потвърждение), **Duplicate**, *(P1)* **Make recurring** → отваря формата за повторение.

#### 3.3.6 Повтарящи се задачи — `/tasks/recurring` (P1)
Списък с шаблоните: заглавие, правило („Every 2 weeks on Monday“), категория, активен/пауза. Бутони **New**, **Edit**, **Pause/Resume**, **Delete** (диалог: „Изтрий и бъдещите неизпълнени задачи“ да/не).

### 3.4 Habit tracker — `/habits`

- **Горе:** избор на месец ◀ ▶.
- **Today:** чекбоксите на навиците за днес (същият компонент като на dashboard-а).
- **Месечна мрежа:** редове = навици, колони = дни от месеца. Клетка: запълнена = изпълнен, празна = неизпълнен, сива = не е планиран/извън активния период, заключена = бъдещ ден. Клик по клетка от минал ден или от днес → toggle.
- **Колони вдясно от мрежата:** текуща серия, най-дълга серия, % за месеца.
- **Weekly summary:** таблица по седмици на месеца с % за всеки навик („Weekly Habit Summary“).
- **Monthly summary:** бар графика с % по навик за месеца + общ % („Monthly Habit Summary“).
- Бутон **Manage habits** → `/habits/manage`.
- Клик по името на навик → `/habits/:id`.

#### `/habits/manage`
Списък с навиците (стрелки нагоре/надолу за подреждане). За всеки: икона/емоджи, цвят, име, честота, **Edit**, **Archive**. Секция **Archived** с бутон **Restore**. Бутон **+ New habit** → форма: Name, Icon (емоджи), Color, Frequency (Every day / N times per week + N), Start date (по подразбиране днес).
Предварително попълнени при създаване на потребител (може да се изтрият): Workout, Stretch, Read, Drink 2 l of water, Sleep 8 hours. Потребител без навици може да ги добави с един бутон (`POST /habits/starters`).

#### `/habits/:id`
Голям heatmap за последните 12 месеца (като GitHub contributions), текуща и най-дълга серия, % за 7/30/365 дни, бар графика с % по месеци. Бутони **Edit**, **Archive**.

### 3.5 Мисли за деня — `/thoughts`
В менюто Review като **Positive thoughts**. Стена с бележки, най-новите отпред, с пагинация и търсене:
- най-горе **A thought to remember**: случайна от всички мисли с едри букви и бутон **Another one** (при две и повече);
- плочка с месеца, после мислите му като бележки с деня; моливът отваря редакция на място, **Delete** е с потвърждение;
- ако за днес още няма мисъл, първата бележка е поле за писане.

### 3.6 Goals — `/goals` (P1)
- Карти/галерия на целите: снимка, заглавие, тагове, статус. Филтри: All / Active / Completed, по таг.
- **+ New goal** → форма: Title, Description, Tags (Fun, Improvement, Chill, Good + свои), Target date, Image.
- Всяка цел има **стъпки**: чеклист със сгъваеми подгрупи (по избор) и напредък. Бутони **+ Add step**, редакция и изтриване.
- Стъпка може да се превърне в задача или навик: отваря се формата на съответния модул с попълнено заглавие; записът се създава при **Save**.
- На картата: **Mark completed** (записва `completedAt` = днес) / **Reopen**, **Edit**, **Delete**.

### 3.7 Vision board — `/vision-board`
Страницата я има само ако е включена в Settings → Preferences (`users.show_vision_board`).
Едно голямо изображение (качва се с **Add vision board**, сменя се с **Change image**). Същото е на началния екран. Някогашната страница „Vision of myself“ е част от целите: секциите са цели, желанията са стъпки.

### 3.8 Месечна рефлексия — `/reflections` (P1)
Списък по месеци: текущият, написаните и току-що приключилият, докато е време за него (първите 5 дни). Други празни месеци не се показват. Детайл `/reflections/2026-12`:
- Три текстови полета: **Highlights**, **Challenges**, **Reflection**. Автоматичен запис 1 s след последната промяна (debounce), с индикатор „Saved“.
- Блок само за четене: % изпълнение на всеки навик за месеца, брой изпълнени задачи, цели, завършени през месеца, средно настроение и енергия.

### 3.8.1 Настроение и енергия — `/mood`
- На dashboard-а: две скали с по пет икони (настроение и енергия, 1–5). Едно докосване записва; второ върху същото изчиства оценката.
- `/mood`: избор на ден (и минал) със стрелки или от малък календар, който се отваря от датата, със същите две скали, тук с кратък въпрос до всяко заглавие и думи в двата края, последните 7 дни, месечен календар с личице (или батерия) за всеки ден, линия на настроението и енергията през месеца и годината по месеци със средните стойности (колона вдясно на широк екран).
- Около края на месеца (последните 3 дни и първите 5 от следващия) dashboard-ът кани към рефлексията, докато тя не е написана.
- Напомняне на Mac: `scripts/life-dashboard.sh remind on 21:00` показва всяка вечер прозорец с бутон, който отваря приложението.

### 3.9 Book tracker — `/books` (P1)
- Табове: **Reading | Want to read | Finished | All**.
- Галерия/таблица: корица, заглавие, автор, оценка (звезди 0–5, стъпка 0.5), дати.
- **+ Add book** → форма: Title, Author, Status, Started on, Finished on, Rating, Notes, Cover image.
- Бързи действия: **Start reading** (статус READING, `startedOn` = днес), **Finish** (FINISHED, `finishedOn` = днес, отваря поле за оценка).
- Горе: брой прочетени книги тази година.

### 3.8.2 Неделен преглед — `/review`
- Седмицата в числа: свършени задачи, тренировки, средно настроение, енергия, сън и вода, минути разтягане и % на всеки навик. Показва се само от включените модули.
- Недовършените задачи с хоризонт DAY и WEEK: премести в следващата седмица, готово или изтрий.
- Какво мина добре / какво може по-добре / фокус за следващата седмица; записва се само. Редовете на фокуса стават задачи за седмицата с един бутон. Фокусът от предния преглед се показва отгоре.

### 3.9.1 Тяло днес — `/body`
- Денят се сменя със стрелките, а **Today** връща на днес.
- За избран ден: вода (избор на размер на бутилката, после −1/+1, цел 2 л), сън (избор на часове, цел 8 ч), разтягане (−5, +5, +10 мин), тренировките на деня в същата карта. Под нея е храната: кръг с оставащите калории и чертички за протеин, въглехидрати, мазнини и фибри спрямо целите.
- Вдясно горе е **малкото аз** — рисувано човече, което показва деня: сънено при под 7 ч въведен сън; жадно (изплезен език, празна чаша) и гладно (ръка на корема, купичка в мисълта), когато водата или храната са под 75% от очакваното за часа (от нищо в 8 ч до цялата цел в 20 ч; за минал ден спрямо цялата цел, а невписаното не се брои); във фитнес дрехи, когато програмата има тренировка за този ден от седмицата и тя още не е записана (BR-FIT-4). Храната се смята по калории, а ако не са известни, по брой изядени хранения (3 на ден). До 4 часа след отметнато хранене и до 2 часа след снакс днес не е гладно, колкото и малко да е било. Състоянията се комбинират и ги казва с думи: как се чувства в балонче до главата, а за тренировката в отделно балонче до ръката. За днес под балончето има бутон какво да се направи: +1 бутилка вода, отмятане на следващото планирано хранене или добавяне на изядено, записване на планираната тренировка; тези бутони работят и при заключени минали дни. При докосване маха, а когато водата, сънят, храната и планираната тренировка са изпълнени, празнува с вдигнати ръце и листенца. Под него са последните 7 дни: дните отляво надясно (натискането на ден го отваря, а седмицата остава на място), капка и луна за всеки ден, които се пълнят до целта, чертичка за стречинга (пълна при 10 мин) и отметка за тренировка. Всичко се въвежда ръчно.
- На последния ред в първата карта пише какво остава до целите за вода (в бутилки) и калории; за минал ден — какво е оставало.
- **Мерки на тялото** са най-вдясно на втория ред (на по-тесен екран под него): тегло, бюст, талия и ханш. Въвеждат се само тук, за избрания ден, и не са на началния екран. Показва се последното измерено до този ден и промяната от предишното; неизмереното остава празно. Най-отдолу, в отделно поле, е BMI (кг / м², с границите 18.5–24.9 за възрастни) от последното тегло и височината от Настройки → Предпочитания.

### 3.10 Fitness planner — `/fitness` (P2)
- **Следваща по програмата:** денят след последно записания ден от програмата. **Запиши я** отваря попълнена форма (BR-FIT-2); **Друга тренировка** отваря празна.
- **Програма:** дни с име, дни от седмицата (по желание) и упражнения (име, серии, повторения).
- **Напредък:** избор на упражнение → графика на най-голямата тежест или обема по дати.
- **Последните 90 дни:** записаните тренировки, с редакция и изтриване. Форма: Какво, Дата, Минути, упражнения (серии, повторения, тежест), Бележки.

### 3.11 Stretching — `/fitness/stretching` (P2)
- Галерия с филтър по зона (Neck, Shoulders, Arms, Chest, Upper back, Lower back, Core, Hips, Legs, Feet). Картата показва Name, Description, What does it do и зоните.
- Бутон **I stretched 10 minutes** добавя минутите към деня.

### 3.12 Meal planner — `/meals` (P2)
Три страници в лявото меню; избраната седмица се пази при смяна.

- **Week** (`?week=`): карта за всеки ден със записите по хранения (Breakfast, Lunch, Late lunch, Dinner, Snack), чекбокс **Eaten**, планирани и изядени калории спрямо целта. Записът е рецепта с брой порции или текст с незадължителни макроси.
- Бутони: **Copy previous week**, **Clear week** (с потвърждение), **Daily targets** (калории, протеин, въглехидрати, мазнини, фибри).
- **Recipes** (`/meals/recipes`): галерия. Форма: Name, Image, URL, Cooking time, Difficulty, макроси на порция, Ingredients (по един на ред), Instructions.
- **Shopping list** (`/meals/shopping`): BR-MEAL-3; отметките се помнят в браузъра за седмицата.

### 3.13 Finance — `/finance` (P2)
Четири страници в лявото меню: **Месец** `/finance`, **Всеки месец** `/finance/bills`, **Спестявания и дългове** `/finance/savings`, **Година** `/finance/year`; избраният месец се пази при смяна. Месецът и годината се сменят с ◀ ▶ (без бъдещи).

- **Месец:**
  - „Днес можеш да похарчиш още“ (BR-FIN-7), само за текущия месец.
  - Карти приходи, разходи и баланс; приходите и разходите се сравняват с предходния месец в %.
  - Движения с филтър по вид и търсене; бутони **+ Разход** и **+ Приход** → форма: вид, сума, дата, категория, име (по желание), бележки.
  - Разходи по категории: лента, сума и %. Десетте най-големи разхода.
  - Дни без харчене: календар на месеца (BR-FIN-9).
- **Всеки месец:** сметки и редовни приходи с ден от месеца; „Платено“ / „Получих“ записва движението за месеца (BR-FIN-6).
- **Спестявания и дългове:** цел или дълг със сума, по желание месечна сума и крайна дата; внасяне, изваждане (само при спестяване), история и кога ще приключи (BR-FIN-8).
- **Година:** стълбове с приходи и разходи по месеци и таблица с баланса.
- **Категориите** се променят в Настройки, отделно за разходи и за приходи.
- **Начален екран:** колко може да се похарчи днес, бързо записване на разход и сметките, които са просрочени или са до 3 дни. **Неделният преглед** показва похарченото и дните без харчене.

### 3.14 Travel planner — `/travel` (P3)
- Карти: Upcoming / Past пътувания (дестинация, дати, брой дни до заминаване).
- **+ New trip** → Name, Destination, Start date, End date, Budget, Status (Idea/Planned/Booked/Done), Notes.
- Детайл `/travel/:id`: информация, чеклист за багаж (добавяне, отмятане, подреждане), бутон **Copy checklist from trip…**, свързани разходи (транзакции с тага на пътуването; бутон **+ Expense**, който попълва пътуването), сума спрямо бюджета.

### 3.15 Events — `/events` (P3)
Списък с предстоящите задачи от категории с флаг `isEvent` (по подразбиране Going out, Event, Family, Travel), групирани по месец. **+ New event** отваря формата за задача с категория Event.

### 3.16 Document hub — `/documents` (P2)
- Таблица: Doc name, Categories (Learning, Databases, Version Control, Language, Caching, Testing, Framework, Tool, Other + свои), Knowledge (Not familiar / Familiar / Good knowledge), Created. Филтри и търсене (по заглавие и съдържание).
- **+ New document** → `/documents/:id` редактор: заглавие, Markdown редактор с preview, тагове, ниво на познание, прикачени файлове. Автоматичен запис (debounce 1 s).

### 3.17 Projects — `/projects` (P2)
- Board по статус (Not started / In progress / Done) или таблица. Карта: име, приоритет, крайна дата, лента на прогреса.
- **+ New project** → Name, Description, Status, Priority, Start date, End date, Progress mode (Tasks / Manual), Current value, Target value.
- Детайл `/projects/:id`: описание, задачите на проекта (същият компонент като списъка със задачи; **+ Add task** ги създава с попълнен проект), прогрес.

### 3.18 Stylist — `/stylist` (P3)
- Табове **Wardrobe | Outfits | Wishlist**.
- Wardrobe: галерия със снимки, филтри по тип (Top, Bottom, Dress, Outerwear, Shoes, Accessory), цвят, сезон. **+ Add item**: Image, Name, Type, Color, Season, Notes, Wishlist (да/не).
- Outfits: **+ New outfit** → име + избор на дрехи от гардероба (колаж от снимките им).

### 3.19 House — `/house` (P3)
Задачи с категория House (същият списъков компонент) + списък с повтарящите се шаблони с категория House. Бутон **+ New house task**.

### 3.20 Challenges — `/challenges` (P3)
Страницата я има, ако е включена в Settings → Preferences; изключването само я скрива.
- Няколко предизвикателства едновременно, всяко със своя карта: статус, „Ден N от D“, пълни дни, квадрат за всеки ден (по 25 на ред) и правилата за избрания ден с отметки. Строго: само днес и вчера; иначе всеки минал ден.
- **+ New challenge** и **Edit** отварят същата форма: Name, Description, Start date, Days, Rules, Strict; правило може да се върже с начален навик.
- **Start again from today** (за приключило) и **Delete** питат преди това; история не се пази.

### 3.21 Checklists — `/checklists` (P3)
- Списък с чеклисти. Шаблон **1 week reset** със стъпки: *Step 1 Reset your space and plan your week* (clean your space, take a break from your phone, pick your meals for the week, write your grocery list, plan your workouts and priorities); *Step 2 Eat healthy + move your body*; *Step 3 Reward yourself*.
- Детайл: секции с описание (Markdown) и елементи с отметки. Бутони **Reset** (изчиства всички отметки), **Edit**, **Delete**.

### 3.22 Settings — `/settings`
Четири страници с меню вляво: Account (`/settings`), Preferences, Categories и Import.
- **Profile:** display name, email (само за четене), смяна на парола (текуща + нова + повторение).
- **Preferences:** Language (English/Български), Time zone (по подразбиране `Europe/Sofia`), Week starts on (Monday/Sunday), Currency (по подразбиране EUR). Карта **What to show** с ключове за Challenges (3.20) и Vision board (3.7). Карта **Past days** с ключ „Can I change past days?“ (BR-GEN-6).
- **Task categories:** списък (име, цвят, isEvent), добавяне/редакция/изтриване/подреждане.
- **Data:** **Export all data (JSON)** — изтегля всички данни на потребителя.

---

## 4. Модел на данните

### 4.1 Общи правила

- Всички таблици имат `id UUID PRIMARY KEY` (генерира се от приложението), `created_at TIMESTAMPTZ NOT NULL`, `updated_at TIMESTAMPTZ NOT NULL`.
- Всички таблици с потребителски данни имат `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE` и индекс, започващ с `user_id`. Дъщерните таблици (напр. `workout_sets`) наследяват собственика от родителя си и **нямат** собствен `user_id`, освен ако не е отбелязано иначе.
- Дати без час: `DATE`. Суми: `NUMERIC(12,2)`. Enum-ите се пазят като `VARCHAR` с `CHECK` ограничение.
- Имената на таблиците и колоните са в `snake_case`, а полетата в Java/JSON в `camelCase`.

### 4.2 Таблици

#### users
| Колона | Тип | Бележки |
|---|---|---|
| email | VARCHAR(255) | UNIQUE, lowercase |
| password_hash | VARCHAR(100) | BCrypt |
| display_name | VARCHAR(100) | |
| locale | VARCHAR(5) | `en` \| `bg`, default `en` |
| time_zone | VARCHAR(50) | IANA, default `Europe/Sofia` |
| week_start | VARCHAR(10) | `MONDAY` \| `SUNDAY`, default `MONDAY` |
| currency | CHAR(3) | default `EUR` |
| show_challenges, show_vision_board | BOOLEAN | default `false`; скриват модула от менюто |
| edit_past_days | BOOLEAN | default `true` (BR-GEN-6) |
| height_cm | NUMERIC(4,1) NULL | за BMI, 100–250 |

#### categories
| Колона | Тип | Бележки |
|---|---|---|
| user_id | UUID | |
| kind | VARCHAR(10) | `TASK` \| `INCOME` \| `EXPENSE` |
| system_key | VARCHAR(40) | NULL за собствените категории; напр. `TRAVEL`; използва се за превода |
| name | VARCHAR(60) | NULL, ако се ползва преводът на `system_key` |
| color | VARCHAR(7) | hex |
| is_event | BOOLEAN | само за TASK; default false |
| sort_order | INT | |

UNIQUE (`user_id`, `kind`, `system_key`). CHECK: `system_key` или `name` е NOT NULL.

#### tasks
| Колона | Тип | Бележки |
|---|---|---|
| user_id | UUID | |
| title | VARCHAR(200) | задължително |
| notes | TEXT | Markdown |
| horizon | VARCHAR(5) | `DAY` \| `WEEK` \| `MONTH` \| `NONE` |
| planned_date | DATE | NULL само при NONE; нормализиране → BR-TASK-1 |
| start_time | TIME | само при DAY |
| status | VARCHAR(12) | `TODO` \| `IN_PROGRESS` \| `DONE` |
| priority | VARCHAR(6) | `LOW` \| `MEDIUM` \| `HIGH`, NULL |
| estimated_minutes | INT | ≥ 0, NULL |
| category_id | UUID | FK categories, ON DELETE SET NULL |
| project_id | UUID | FK projects, ON DELETE SET NULL (P2) |
| recurrence_id | UUID | FK task_recurrences, ON DELETE SET NULL (P1) |
| completed_at | TIMESTAMPTZ | |
| sort_order | INT | |

Индекси: (`user_id`, `planned_date`), (`user_id`, `status`). UNIQUE (`recurrence_id`, `planned_date`) WHERE `recurrence_id IS NOT NULL`.

#### task_recurrences (P1)
| Колона | Тип | Бележки |
|---|---|---|
| user_id | UUID | |
| title, notes, category_id, estimated_minutes, start_time | | копират се в генерираните задачи |
| frequency | VARCHAR(8) | `DAILY` \| `WEEKLY` \| `MONTHLY` |
| interval_count | INT | ≥ 1 (напр. 2 = през седмица) |
| days_of_week | VARCHAR(30) | за WEEKLY, напр. `MON,THU` |
| day_of_month | INT | за MONTHLY, 1–31 (ако месецът е по-кратък → последният ден) |
| start_date | DATE | |
| end_date | DATE | NULL = без край |
| active | BOOLEAN | |
| generated_until | DATE | докъде вече са генерирани инстанции |

#### habits
| Колона | Тип | Бележки |
|---|---|---|
| user_id | UUID | |
| system_key | VARCHAR(40) | NULL за собствените навици; напр. `SLEPT_8_HOURS`; използва се за превода |
| name | VARCHAR(80) | NULL, ако се ползва преводът на `system_key`; CHECK: едно от двете е NOT NULL |
| icon | VARCHAR(16) | емоджи |
| color | VARCHAR(7) | |
| frequency | VARCHAR(12) | `DAILY` \| `WEEKLY_TARGET` |
| weekly_target | INT | 1–7, само при WEEKLY_TARGET |
| start_date | DATE | |
| archived_at | DATE | NULL = активен |
| sort_order | INT | |

#### habit_logs
| Колона | Тип | Бележки |
|---|---|---|
| user_id | UUID | дублиран за бързи заявки по потребител |
| habit_id | UUID | FK habits ON DELETE CASCADE |
| log_date | DATE | |
| automatic | BOOLEAN | отметнато от друг модул, не на ръка (BR-HAB-10) |

UNIQUE (`habit_id`, `log_date`). **Наличието на ред означава „изпълнен“**; toggle създава или изтрива реда.

#### daily_thoughts
`user_id`, `thought_date DATE`, `text VARCHAR(1000)`. UNIQUE (`user_id`, `thought_date`).

#### mood_entries
`user_id`, `entry_date DATE`, `mood INT NULL` (1–5), `energy INT NULL` (1–5), поне едното попълнено. UNIQUE (`user_id`, `entry_date`).

#### monthly_reflections (P1)
`user_id`, `month DATE` (винаги 1-во число), `highlights TEXT`, `challenges TEXT`, `reflection TEXT`. UNIQUE (`user_id`, `month`).

#### files (P1)
`user_id`, `original_name VARCHAR(255)`, `content_type VARCHAR(100)`, `size_bytes BIGINT`, `storage_key VARCHAR(255)` (път спрямо `APP_STORAGE_PATH`).

#### goals (P1)
`user_id`, `title VARCHAR(200)`, `description TEXT`, `target_date DATE`, `completed_at DATE`, `image_file_id UUID FK files ON DELETE SET NULL`, `sort_order INT`.
**goal_tags:** `goal_id FK CASCADE`, `tag VARCHAR(40)`; PK (`goal_id`, `tag`).
Статусът се извежда: `completed_at IS NULL` → ACTIVE, иначе COMPLETED.

#### goal_steps (P1)
- `goal_steps`: `goal_id FK CASCADE`, `group_title VARCHAR(200) NULL` (подзаглавие/toggle), `text VARCHAR(300)`, `done BOOLEAN`, `sort_order`.
- `vision_sections` и `vision_items` са старите таблици на „Vision of myself“. Данните им са копирани в `goals` и `goal_steps`; таблиците стоят само като резервно копие.
- Настройки на ниво потребител са в таблица `user_settings` (`user_id PK`, `vision_board_image_file_id UUID NULL`, `stretching_intro TEXT NULL`); създава се заедно с потребителя.

#### books (P1)
`user_id`, `title VARCHAR(200)`, `author VARCHAR(200)`, `status` (`WANT` | `READING` | `FINISHED` | `ABANDONED`), `started_on DATE`, `finished_on DATE`, `rating NUMERIC(2,1)` (0–5, стъпка 0.5), `notes TEXT`, `cover_file_id`.

#### body_measurements (P2)
`user_id`, `measured_on DATE`, `weight_kg`, `bust_cm`, `waist_cm`, `hips_cm` (NULL = не е измерено); един ред на ден, без нито една стойност редът се трие.

#### body_days (P2)
`user_id`, `body_date DATE`, вода в мл, часове сън (NULL = не е въведен), минути разтягане; един ред на ден.

#### workout_plans / workouts (P2)
- `workout_plans` + `workout_plan_exercises` + `workout_plan_weekdays`: ден от програмата с име, подредени упражнения (име, серии, повторения) и дни от седмицата.
- `workouts` + `workout_exercises`: дата, заглавие, `plan_id ON DELETE SET NULL`, минути, бележки; по един ред на упражнение (име, серии, повторения, тежест NULL). Името е текст: няма отделна библиотека.

#### stretches / stretch_areas (P2)
Име, описание, полза; зони `NECK`, `SHOULDERS`, `ARMS`, `CHEST`, `UPPER_BACK`, `LOWER_BACK`, `CORE`, `HIPS`, `LEGS`, `FEET`.

#### recipes (P2)
Име, линк, минути, трудност (`EASY` | `MEDIUM` | `HARD`), макроси на порция, съставки (по една на ред), начин на приготвяне, снимка.

#### meal_plan_entries (P2)
Дата, хранене (`BREAKFAST` | `LUNCH` | `LATE_LUNCH` | `DINNER` | `SNACK`), `recipe_id ON DELETE SET NULL`, име, макроси на порция, порции, `eaten`, `eaten_at` (кога е отметнато). Едно хранене може да има повече от един запис.

#### nutrition_targets (P2)
Един ред на потребител с петте дневни цели.

#### weekly_reviews (P2)
`user_id`, първи ден на седмицата, трите текста; един ред на седмица.

#### transactions (P2)
`user_id`, `type` (`INCOME` | `EXPENSE`), `name VARCHAR(150) NULL` (без име се показва категорията), `amount NUMERIC(12,2)` (> 0), `tx_date DATE`, `category_id FK categories ON DELETE SET NULL`, `notes TEXT`, `bill_id FK bills ON DELETE SET NULL`, `regular BOOLEAN` (плащане на месечна сметка). `trip_id` се добавя с пътуванията (P3).
Индекси: `(user_id, tx_date)`, `(bill_id, tx_date)`.

#### bills (P2)
`user_id`, `type` (`INCOME` | `EXPENSE`), `name VARCHAR(150)`, `amount NUMERIC(12,2)` (> 0), `due_day INT` (1–31), `category_id FK categories ON DELETE SET NULL`.

#### savings_goals (P2)
`user_id`, `kind` (`SAVING` | `DEBT`), `name VARCHAR(150)`, `target_amount NUMERIC(12,2)` (> 0), `target_date DATE NULL`, `monthly_amount NUMERIC(12,2) NULL` (> 0).

#### savings_entries (P2)
`goal_id FK savings_goals ON DELETE CASCADE`, `amount NUMERIC(12,2)` (≠ 0, отрицателна при изваждане), `entry_date DATE`.

#### projects (P2)
`user_id`, `name VARCHAR(150)`, `description TEXT`, `status` (`NOT_STARTED` | `IN_PROGRESS` | `DONE`), `priority` (`LOW` | `MEDIUM` | `HIGH`), `start_date`, `end_date`, `progress_mode` (`TASKS` | `MANUAL`), `current_value NUMERIC(10,2)`, `target_value NUMERIC(10,2)`.

#### documents (P2)
`user_id`, `title VARCHAR(200)`, `content_md TEXT`, `knowledge` (`NOT_FAMILIAR` | `FAMILIAR` | `GOOD`).
**document_tags:** `document_id FK CASCADE`, `tag VARCHAR(40)`. **document_files:** `document_id`, `file_id`.
Пълнотекстово търсене: генерирана колона `tsvector` от `title` и `content_md` с GIN индекс (конфигурация `simple`, за да работи и за двата езика).

#### trips / trip_checklist_items (P3)
- `trips`: `user_id`, `name`, `destination`, `start_date`, `end_date`, `budget NUMERIC(12,2)`, `status` (`IDEA` | `PLANNED` | `BOOKED` | `DONE`), `notes`.
- `trip_checklist_items`: `trip_id FK CASCADE`, `text`, `done`, `sort_order`.

#### wardrobe_items / outfits / outfit_items (P3)
- `wardrobe_items`: `user_id`, `name`, `type` (`TOP` | `BOTTOM` | `DRESS` | `OUTERWEAR` | `SHOES` | `ACCESSORY`), `color VARCHAR(40)`, `season` (`ALL` | `SPRING` | `SUMMER` | `AUTUMN` | `WINTER`), `wishlist BOOLEAN`, `image_file_id`, `notes`.
- `outfits`: `user_id`, `name`.
- `outfit_items`: `outfit_id FK CASCADE`, `item_id FK wardrobe_items CASCADE`; PK двете.

#### challenges / challenge_rules / challenge_checks (P3)
- `challenges`: `user_id`, `name`, `description`, `start_date`, `duration_days INT` (1–365), `strict BOOLEAN`. Статусът се изчислява (BR-CH-*).
- `challenge_rules`: `challenge_id FK CASCADE`, `text VARCHAR(150)`, `sort_order`, `habit_key NULL` (BR-CH-6), `counts_from DATE NULL` (BR-CH-1).
- `challenge_checks`: `rule_id FK CASCADE`, `check_date DATE`; UNIQUE (`rule_id`, `check_date`).

#### checklists / checklist_sections / checklist_items (P3)
- `checklists`: `user_id`, `title`, `description TEXT`.
- `checklist_sections`: `checklist_id FK CASCADE`, `title`, `description_md TEXT`, `sort_order`.
- `checklist_items`: `section_id FK CASCADE`, `text`, `done`, `sort_order`.

### 4.3 Връзки (обобщение)

```
users 1─* categories, tasks, task_recurrences, habits, habit_logs, daily_thoughts,
          monthly_reflections, files, goals, books, body_days, body_measurements, workout_plans, workouts,
          stretches, nutrition_targets, weekly_reviews,
          recipes, meal_plan_entries, transactions, projects, documents, trips,
          wardrobe_items, outfits, challenges, checklists
users 1─1 user_settings, nutrition_targets
categories 1─* tasks, transactions
projects 1─* tasks
task_recurrences 1─* tasks
habits 1─* habit_logs
goals 1─* goal_tags
goals 1─* goal_steps
workout_plans 1─* workout_plan_exercises, workouts
workouts 1─* workout_exercises
stretches 1─* stretch_areas
recipes 1─* meal_plan_entries
documents 1─* document_tags, document_files
trips 1─* trip_checklist_items, transactions
outfits *─* wardrobe_items (outfit_items)
challenges 1─* challenge_rules 1─* challenge_checks
checklists 1─* checklist_sections 1─* checklist_items
files 0..1─* goals, books, recipes, wardrobe_items, document_files
```

### 4.4 Начални данни (при създаване на потребител)

- Категории TASK с `system_key`: TRAVEL, GOING_OUT, TRAINING, DOCTOR, BEAUTY, ACTIVITY, FAMILY, HOUSE, EVENT (`is_event` = true за GOING_OUT, EVENT, FAMILY, TRAVEL).
- Категории EXPENSE (от Notion): GROCERIES, FOOD_DELIVERY, BILLS, HOME, CAR, TAXI, MEDICINE, BEAUTY, CLOTHES, GADGETS, ACTIVITIES, BOOKS, GIFTS, TRAVEL, SUBSCRIPTIONS, OTHER. INCOME: SALARY, FREELANCE, OTHER.
- Навиците от 3.4.
- *(P3, ако модулът е включен)* шаблон за чеклист „1 week reset“.

Начални данни се създават от `UserOnboardingService` (не от Liquibase), за да важат и за бъдещи потребители.

---

## 5. Бизнес правила

### Общи
- **BR-GEN-1 Собственост:** всяка операция работи само с данните на текущия потребител. Достъп до чужд или несъществуващ ресурс → **404** (никога 403, за да не се издава съществуването му).
- **BR-GEN-2 „Днес“:** изчислява се в часовата зона на потребителя (`users.time_zone`). Backend-ът ползва инжектиран `java.time.Clock`, за да е тестваем.
- **BR-GEN-3 Седмица:** започва от `users.week_start`. Всички изчисления „по седмица“ ползват тази настройка.
- **BR-GEN-4 Грешки и валидация:** всяка грешка е тялото `ApiError { timestamp, status, error, code, message, path, fieldErrors[{field, message}] }` (не `ProblemDetail`). `code` е стабилен машинен ключ (напр. `VALIDATION_FAILED`, `resource.notFound`); frontend-ът превежда по `code`, никога по `message`.
- **BR-GEN-5 Бъдещи отметки:** навици, предизвикателства и „eaten“ не могат да се отмятат за бъдеща дата → 400 `date.future.notAllowed`.
- **BR-GEN-6 Стари дни:** при `users.edit_past_days = false` навици, тяло, настроение, енергия и предизвикателства не могат да се променят за минала дата → 400 `date.past.notAllowed`, а в интерфейса се попълват само от Dashboard за днес; другите страници само ги показват. Тренировка може да се запише и със стара дата, но не отмята навика за заключен ден. По подразбиране е `true`.

### Auth
- **BR-AUTH-1:** паролата е поне 10 символа. Хешира се с BCrypt.
- **BR-AUTH-2:** при стартиране, ако таблицата `users` е празна и са зададени `APP_INITIAL_USER_EMAIL`/`APP_INITIAL_USER_PASSWORD`, се създава потребител и се пускат началните данни (4.4).
- **BR-AUTH-3:** няма регистрация: никой endpoint не създава акаунт.
- **BR-AUTH-4:** сесията се пази в PostgreSQL (Spring Session JDBC), за да оцелява при рестарт. Бисквитката е HttpOnly, SameSite=Lax, Secure извън dev. Сесията изтича след 30 дни неактивност.
- **BR-AUTH-5:** CSRF защита с `CookieCsrfTokenRepository` (frontend-ът чете `XSRF-TOKEN` и го праща в хедър `X-XSRF-TOKEN`).
- **BR-AUTH-6:** след 5 неуспешни опита за вход за 15 минути от един имейл → 429 за 15 минути.

### Категории
- **BR-CAT-1:** при изтриване на категория свързаните задачи/транзакции остават без категория (`category_id = NULL`). Диалогът показва броя засегнати записи.
- **BR-CAT-2:** името (или преводът на `system_key`) е уникално в рамките на `kind` за потребителя (case-insensitive).

### Задачи
- **BR-TASK-1 Нормализиране на датата:** при `WEEK` `planned_date` се записва като първия ден на седмицата (по BR-GEN-3); при `MONTH` като 1-во число на месеца; при `NONE` е NULL; при `DAY` е самата дата. `start_time` се пази само при `DAY`.
- **BR-TASK-2:** при преминаване в `DONE` се записва `completed_at = now()`; при излизане от `DONE` се изчиства.
- **BR-TASK-3 Overdue:** задача е просрочена, ако `horizon = DAY`, `planned_date < днес` и `status ≠ DONE`. WEEK/MONTH задачите стават просрочени след края на периода си и се показват в Overdue с етикет „Last week“ / „Last month“.
- **BR-TASK-4:** „Move to today“ задава `horizon = DAY`, `planned_date = днес`.
- **BR-TASK-5 Изглед за ден:** показват се задачите с `horizon = DAY` за тази дата. Изгледът за седмица включва DAY задачите в седмицата + WEEK задачите за нея. Изгледът за месец включва DAY задачите в месеца + MONTH задачите за него (WEEK задачите, чийто понеделник е в месеца, се показват в лентата на съответната седмица в Week изгледа, не в Month).
- **BR-TASK-6 Сортиране:** по `start_time` (NULL накрая), после `sort_order`, после `created_at`.
- **BR-TASK-7 Повтарящи се (P1):** инстанциите се генерират идемпотентно (UNIQUE `recurrence_id + planned_date`) за прозорец **днес + 60 дни**: при всяка заявка за период, при запис на шаблон и ежедневно в 03:00 (`@Scheduled`). Минали дати не се генерират назад, освен `start_date ≥ днес`.
- **BR-TASK-8:** промяна на шаблон изтрива и генерира наново само бъдещите (`planned_date > днес`) инстанции със статус `TODO`, които не са редактирани ръчно (`updated_at = created_at`). Ръчно редактирана инстанция остава.
- **BR-TASK-9:** изтриването на шаблон пита дали да се изтрият и бъдещите `TODO` инстанции. Ако не, инстанциите остават като обикновени задачи (`recurrence_id = NULL`).

### Навици
- **BR-HAB-1 Планиран ден:** за DAILY навик всеки ден от `start_date` до днес (или до `archived_at`) е планиран. За WEEKLY_TARGET няма конкретни дни: целта е `weekly_target` отметки в рамките на седмицата.
- **BR-HAB-2 Отметки:** могат да се правят за днес и за минали дни ≥ `start_date`. Отметка преди `start_date` → 400. Архивиран навик не може да се отмята, но историята му се пази и показва.
- **BR-HAB-3 Текуща серия (DAILY):** брой последователни изпълнени дни, като се брои назад от днес. **Ако днес още не е отметнат, броенето започва от вчера** (денят не е свършил, затова не прекъсва серията).
- **BR-HAB-4 Текуща серия (WEEKLY_TARGET):** брой последователни седмици с ≥ `weekly_target` отметки. Текущата седмица се брои, ако целта вече е изпълнена; ако не е, не прекъсва серията.
- **BR-HAB-5 Най-дълга серия:** максималната серия в цялата история (по същите правила).
- **BR-HAB-6 % за период:** за календарна седмица или месец DAILY = изпълнени дни / всички дни в периода, с дните преди началото на навика и предстоящите (1 отметка през декември е 1 от 31 дни). WEEKLY_TARGET = Σ min(отметки в седмицата, target) / (target × брой седмици в периода). Периодът се реже само до `archived_at`; „последните 7/30/365 дни“ в страницата на навика се режат и до `start_date`. Период, свършил преди `start_date`, е `null`. Ако няма планирани дни → `null` (показва се „—“).
- **BR-HAB-7 Дневен прогрес:** отметнати DAILY навици днес / активни DAILY навици. WEEKLY_TARGET навиците се показват на dashboard-а с брояч „2/3 this week“ и не участват в дневния процент.
- **BR-HAB-8:** изтриването на навик (а не архивирането) изтрива и историята му; диалогът изрично предупреждава и предлага Archive.
- **BR-HAB-9:** статистиките се изчисляват в един SQL/сервизен метод за месец (без N+1), за да се отварят месечната мрежа и dashboard-ът за < 300 ms при 20 навика × 2 години история.
- **BR-HAB-10 Автоматична отметка:** тренировка, разтягане > 0 мин, 2 л вода и 8 ч сън отмятат съответния начален навик за деня. Ако данните се променят, отпада само автоматичната отметка; ръчната остава. Дни преди `start_date` и архивирани навици не се пипат.
- **BR-HAB-11 Прощаване:** един пропуснат ден в седмица не прекъсва серията на DAILY навик. Пропуснатият ден не се брои в серията и остава в процента.

### Мисли и рефлексии
- **BR-THT-1:** най-много една мисъл на ден. `PUT /thoughts/{date}` е upsert. Празен текст изтрива записа.
- **BR-REF-1:** рефлексията за месец се създава при първия запис (upsert по `month`). Може да е за минал или текущ месец, но не за бъдещ. Три празни текста изтриват записа.
- **BR-MOOD-1:** най-много един запис на ден, не за бъдещ ден. `PUT /moods/{date}` е upsert; без нито една оценка записът се изтрива.

### Цели и Vision
- **BR-GOAL-1:** `completed_at` не може да е в бъдещето. Reopen го изчиства.
- **BR-VIS-1:** **→ Task / → Habit** не маркира елемента като изпълнен; само създава новия запис с текста на елемента като заглавие.

### Книги
- **BR-BOOK-1:** `finished_on ≥ started_on`, ако двете са попълнени.
- **BR-BOOK-2:** при статус `FINISHED` без `finished_on` се задава днес. При `READING` без `started_on` се задава днес.
- **BR-BOOK-3:** `rating` е между 0 и 5, кратно на 0.5; позволен е само при `FINISHED` или `ABANDONED`.

### Фитнес
- **BR-FIT-1:** изтриването на ден от програмата не изтрива записаните тренировки.
- **BR-FIT-2:** формата за тренировка от програмата взима упражненията от деня и последната записана тежест за всяко; нищо не се записва преди Save.
- **BR-FIT-4 График:** ден от програмата може да е в един или повече дни от седмицата; важи и за минали дати според сегашната програма. Без дни от седмицата не е планиран за никоя дата.
- **BR-FIT-3 Прогрес:** за упражнение (без значение главни/малки букви) и дата: най-голяма тежест и обем = Σ(серии × повторения × тежест).
- **BR-BODY-1:** един запис на ден, който се презаписва изцяло; за бъдещ ден → 400. Сън без въведена стойност не влиза в средната.

### Хранене
- **BR-MEAL-1:** макросите за ден = Σ(макроси на порция × `servings`), отделно за планираното и изяденото. Непопълнен макрос се брои като 0.
- **BR-MEAL-2:** „Copy previous week“ копира записите от предходната седмица в текущата, без да изтрива съществуващите; отметката `eaten` не се копира.
- **BR-MEAL-3 Shopping list:** съставките на всички рецепти от седмицата, като еднаквите редове (след trim, case-insensitive) се обединяват с брояч „×2“. Без разбор на количества.
- **BR-MEAL-4:** изтриването на рецепта оставя името и макросите в планираните хранения.

### Финанси
- **BR-FIN-1:** `amount > 0`. Знакът се определя от `type`.
- **BR-FIN-2:** месечните отчети (приход, разход, баланс, по категории, топ 10) са по `tx_date`.
- **BR-FIN-3:** категорията на транзакцията трябва да е от `kind`, съответстващ на `type` (INCOME/EXPENSE) → иначе 400.
- **BR-FIN-4:** всички суми са във валутата на потребителя. Конвертиране няма (виж раздел 7).
- **BR-FIN-5:** закръгляне HALF_UP до 2 знака. Процентите по категории се показват с 1 знак след запетаята.
- **BR-FIN-6 Месечни плащания:** отбелязват се веднъж на месец. Изтриването на движението връща сметката като неплатена; изтриването на сметката оставя платеното. Ден 31 е последният ден в по-къс месец.
- **BR-FIN-7 Колко може да се похарчи:** остатък = приходи за месеца + очаквани редовни приходи − разходи − неплатени сметки − спестявания (внесеното и още неотделеното от месечната сума). На ден = (остатък + похарченото днес) / оставащи дни с днешния; „днес още“ = на ден − похарченото днес. Може да е отрицателно. Без приход се показва подсказка вместо сума.
- **BR-FIN-8 Край на цел или дълг:** по месечната сума, като текущият месец се брои само за още невнесената ѝ част. При крайна дата се показва и нужната сума на месец. Събраното не може да стане под 0. Лихви не се смятат. Внесеното не е разход и не влиза в баланса.
- **BR-FIN-9 Ден без харчене:** ден без разход, като месечните сметки не се броят. Брои се от първото записано движение до днес.
- **BR-FIN-10:** движения и вноски с бъдеща дата не се приемат (400).

### Проекти
- **BR-PRJ-1:** при `progress_mode = TASKS` прогресът = DONE задачи / всички задачи на проекта (0 %, ако няма задачи). При `MANUAL` = `current_value / target_value`, ограничено до [0, 100] %; `target_value > 0`.
- **BR-PRJ-2:** изтриването на проект не изтрива задачите му; те остават без проект.

### Пътувания
- **BR-TRV-1:** `end_date ≥ start_date`. Пътуване е „Upcoming“, ако `end_date ≥ днес`.
- **BR-TRV-2:** изразходвано = Σ EXPENSE транзакции с `trip_id` на пътуването. Над бюджета се показва в червено.

### Предизвикателства
- **BR-CH-1:** денят е „завършен“, ако всички правила, които важат за него, са отметнати. Правило, добавено по-късно, важи от `counts_from`.
- **BR-CH-2 Статус** (изчислява се при четене): `FAILED`, ако `strict` и има незавършен ден в периода преди вчера (вчера още може да се довърши); `COMPLETED`, ако днес > последния ден и (не е strict или всички дни са завършени); `UPCOMING`, ако днес < `start_date`; иначе `ACTIVE`.
- **BR-CH-3:** при FAILED и COMPLETED отметките са само за четене.
- **BR-CH-4:** „Restart“ създава предизвикателството отново със `start_date = днес` и изтрива старото с дните му.
- **BR-CH-5:** предизвикателството може да се променя: останалите правила пазят дните си, ново правило важи от днес, махнатото се изтрива с дните му.
- **BR-CH-6:** правило, вързано с навик, е едно и също с отметката на навика за деня: отмятането на едното отмята и другото.

### Неделен преглед
- **BR-REV-1:** един преглед на седмица (по настройката за начало); не може за бъдеща седмица. Три празни текста изтриват записа.

### Чеклисти
- **BR-CL-1:** „Reset“ задава `done = false` на всички елементи в чеклиста с една транзакция.

### Файлове
- **BR-FILE-1:** позволени типове: `image/jpeg`, `image/png`, `image/webp` за снимки; за документи още `application/pdf`. Максимум 10 MB на файл. Типът се проверява по съдържанието (Apache Tika), не само по разширението.
- **BR-FILE-2:** файловете се пазят на диск в `APP_STORAGE_PATH/{userId}/{fileId}` зад интерфейс `StorageService` (по-късно може да се смени със S3 без промени в другия код).
- **BR-FILE-3:** файл се сервира само на собственика му (`GET /api/v1/files/{id}`), с `Cache-Control: private, max-age=86400`.
- **BR-FILE-4:** при изтриване на запис, който сочи към файл, файлът се изтрива, ако никой друг запис не го ползва (проверка в същата транзакция; физическото изтриване от диска става след commit).

### i18n
- **BR-I18N-1:** всеки текст в интерфейса е ключ в `en.json` и `bg.json`; липсващ ключ в един от двата файла чупи CI (тест, който сравнява ключовете).
- **BR-I18N-2:** потребителските данни (заглавия, бележки) не се превеждат. Системните категории и началните навици се показват с превода на `system_key`, докато потребителят не ги преименува.
- **BR-I18N-3:** датите, числата и валутата се форматират според езика (`Intl` / date-fns locale): BG → `9 декември 2026`, `1 234,50 €`; EN → `December 9, 2026`, `€1,234.50`.
- **BR-I18N-4:** езикът се пази в `users.locale`; превключвателят в горната лента го сменя веднага и го записва.

---

## 6. API endpoints

- Base path: `/api/v1`. JSON. Датите са ISO-8601 (`2026-12-09`), месецът е `YYYY-MM`.
- Списъците, които могат да растат неограничено, са пагинирани: `?page=0&size=50` → `{ content, page, size, totalElements }`.
- Отговори: 200 / 201 (+ `Location`) / 204 / 400 / 401 / 404 / 409 / 429.
- Всички endpoints, освен `auth/login`, изискват сесия.

### Auth и потребител
| Метод | Път | Описание |
|---|---|---|
| POST | `/auth/login` | `{ email, password }` → 204 + сесия |
| POST | `/auth/logout` | 204 |
| GET | `/me` | профил + настройки + `enabledModules` |
| PATCH | `/me` | `{ displayName?, locale?, timeZone?, weekStart?, currency?, showChallenges?, showVisionBoard?, editPastDays?, heightCm? }` |
| POST | `/me/password` | `{ currentPassword, newPassword }` → 204 |
| GET | `/me/export` | JSON с всички данни на потребителя (attachment) |

### Dashboard
| GET | `/dashboard?date=` | `{ date, overdue[], today[], thisWeek[], thisMonth[], habits[{habit, done, currentStreak, weekCount?}], habitProgress{done,total}, thought, body?, workedOut, challenges[] }` |
|---|---|---|

### Категории
| GET | `/categories?kind=` | списък |
|---|---|---|
| POST | `/categories` | създаване |
| PATCH | `/categories/{id}` | |
| DELETE | `/categories/{id}` | BR-CAT-1 |
| PUT | `/categories/order` | `{ kind, ids[] }` |

### Задачи
| Метод | Път | Описание |
|---|---|---|
| GET | `/tasks?from=&to=&horizon=&status=&categoryId=&projectId=` | задачи в диапазона (по `planned_date`) |
| GET | `/tasks/inbox` | `horizon = NONE` |
| GET | `/tasks/overdue?date=` | BR-TASK-3 |
| GET | `/tasks/events?from=` | задачи от категории с `is_event`, от дата нататък |
| GET | `/tasks/{id}` | |
| POST | `/tasks` | `{ title, notes?, horizon, plannedDate?, startTime?, status?, priority?, estimatedMinutes?, categoryId?, projectId? }` |
| PATCH | `/tasks/{id}` | частична промяна (вкл. статус, дата при drag & drop) |
| POST | `/tasks/{id}/move-to-today` | BR-TASK-4 |
| POST | `/tasks/{id}/duplicate` | |
| DELETE | `/tasks/{id}` | |
| PUT | `/tasks/order` | `{ ids[] }` — подреждане в рамките на ден/период |
| GET/POST | `/task-recurrences` | (P1) |
| PATCH/DELETE | `/task-recurrences/{id}` | DELETE `?deleteFutureTasks=true|false` |

### Навици
| Метод | Път | Описание |
|---|---|---|
| GET | `/habits?includeArchived=` | |
| POST | `/habits` | |
| POST | `/habits/starters` | добавя петте начални навика, само ако няма никакви |
| PATCH | `/habits/{id}` | |
| POST | `/habits/{id}/archive` / `/restore` | |
| DELETE | `/habits/{id}` | BR-HAB-8 |
| PUT | `/habits/order` | `{ ids[] }` |
| PUT | `/habits/{id}/logs/{date}` | отметка (идемпотентно) → 204 |
| DELETE | `/habits/{id}/logs/{date}` | премахва отметка → 204 |
| GET | `/habits/month?month=YYYY-MM` | `{ month, habits[{ habit, doneDates[], currentStreak, longestStreak, monthRate }], weeks[{ start, end, rates{habitId: %} }], overallRate }` |
| GET | `/habits/year?year=` | `{ year, days[{ date, done, planned }], totalDone, perfectDays, activeDays }` |
| GET | `/habits/{id}/stats` | `{ currentStreak, longestStreak, rate7, rate30, rate365, monthlyRates[{month, rate}], heatmap[{date, done}] (365 дни) }` |

### Мисли и рефлексии
| GET | `/thoughts?page=&q=` | |
|---|---|---|
| GET | `/thoughts/{date}` | 404, ако няма |
| PUT | `/thoughts/{date}` | `{ text }` (BR-THT-1) |
| DELETE | `/thoughts/{date}` | |
| GET | `/reflections` | списък по месеци |
| GET | `/reflections/{month}` | `{ month, text{ highlights, challenges, reflection }, summary{ habitRates[], tasksDone, goalsCompleted[], averageMood, averageEnergy } }` |
| PUT | `/reflections/{month}` | upsert → 204 |
| GET | `/moods?year=` | оценените дни от годината |
| PUT | `/moods/{date}` | `{ mood, energy }`, upsert; 204, ако записът е изтрит |

### Файлове
| POST | `/files` | multipart `file` → `{ id, originalName, contentType, sizeBytes, url }` |
|---|---|---|
| GET | `/files/{id}` | съдържанието |

### Цели, Vision
| GET/POST | `/goals` | всички цели със стъпките; филтрите са във frontend-а |
|---|---|---|
| PUT/DELETE | `/goals/{id}` | PUT записва цялата цел |
| POST | `/goals/{id}/complete` / `/reopen` | |
| POST | `/goals/{id}/steps` | |
| PUT/DELETE | `/goals/steps/{id}` | |
| GET | `/vision` | `{ boardImageFileId }` |
| PUT | `/vision/board-image` | `{ fileId \| null }` |
| POST | `/import` | `{ goals (със `steps`), visionSections (стават цели), workoutPlans, stretches, recipes, nutritionTargets }` → брой добавени и пропуснати; съществуващите заглавия се пропускат |

### Книги
| GET/POST | `/books` | `?status=&page=` |
|---|---|---|
| GET/PATCH/DELETE | `/books/{id}` | |
| POST | `/books/{id}/start` / `/finish` | BR-BOOK-2 |
| GET | `/books/stats?year=` | `{ finishedCount, averageRating }` |

### Тяло и неделен преглед
| GET | `/body?from=&to=` | попълнените дни |
|---|---|---|
| PUT | `/body/{date}` | `{ waterMl, sleepHours, stretchMinutes }` (BR-BODY-1) |
| GET | `/body/measurements` | всички мерки, от най-старите |
| PUT | `/body/measurements/{date}` | `{ weightKg, bustCm, waistCm, hipsCm }`, 204 |
| GET/PUT | `/weekly-reviews/{date}` | коя да е дата от седмицата; GET връща и `previousFocus`, `summary` |

### Фитнес
| GET/POST | `/workout-plans` | `weekdays`: `MONDAY`…`SUNDAY`, може да липсва |
|---|---|---|
| PUT/DELETE | `/workout-plans/{id}` | BR-FIT-1 |
| GET/POST | `/workouts` | `?from=&to=` |
| PUT/DELETE | `/workouts/{id}` | PUT заменя и упражненията |
| GET | `/workouts/progress` | по упражнения (BR-FIT-3) |
| GET/POST | `/stretches` | |
| PUT/DELETE | `/stretches/{id}` | |

### Хранене
| GET/POST | `/recipes` | |
|---|---|---|
| PUT/DELETE | `/recipes/{id}` | BR-MEAL-4 |
| GET/DELETE | `/meal-plan?weekStart=` | записи, дневни суми и цели; DELETE изчиства седмицата |
| POST | `/meal-plan/entries` | |
| PUT/DELETE | `/meal-plan/entries/{id}` | |
| POST | `/meal-plan/copy-previous-week?weekStart=` | BR-MEAL-2 |
| GET | `/meal-plan/shopping-list?weekStart=` | `[{ text, count }]` |
| PUT | `/nutrition-targets` | |

### Финанси
| POST | `/transactions` | |
| PUT/DELETE | `/transactions/{id}` | |
| GET/POST | `/bills` | със състоянието за текущия месец |
| PUT/DELETE | `/bills/{id}` | |
| POST | `/bills/{id}/payments` | `{ amount, date }`; 409 `bill.paid` при второ плащане за месеца |
| GET/POST | `/savings` | |
| PUT/DELETE | `/savings/{id}` | |
| POST | `/savings/{id}/entries` | `{ amount, date }`; отрицателна сума изважда |
| DELETE | `/savings/{id}/entries/{entryId}` | |
| GET | `/finance/month?month=` | `{ month, income, expenses, balance, previousIncome, previousExpenses, canSpend, byCategory[{categoryId, amount, percent}], days[{date, spent}], transactions[] }` |
| GET | `/finance/year?year=` | `[{ month, income, expenses }]` ×12 |

### Проекти, документи
| GET/POST | `/projects` | `?status=` (с изчислен `progress`) |
|---|---|---|
| GET/PATCH/DELETE | `/projects/{id}` | |
| GET/POST | `/documents` | `?q=&tag=&knowledge=&page=` (без `contentMd` в списъка) |
| GET/PATCH/DELETE | `/documents/{id}` | |
| POST/DELETE | `/documents/{id}/files/{fileId}` | прикачване/откачване |

### Пътувания, гардероб
| GET/POST | `/trips` | `?when=UPCOMING|PAST` (с `spent`) |
|---|---|---|
| GET/PATCH/DELETE | `/trips/{id}` | |
| POST | `/trips/{id}/checklist` | добавя елемент |
| PATCH/DELETE | `/trips/{id}/checklist/{itemId}` | |
| POST | `/trips/{id}/checklist/copy-from/{otherTripId}` | |
| GET/POST | `/wardrobe` | `?type=&season=&wishlist=` |
| GET/PATCH/DELETE | `/wardrobe/{id}` | |
| GET/POST | `/outfits` | `{ name, itemIds[] }` |
| GET/PUT/DELETE | `/outfits/{id}` | |

### Предизвикателства, чеклисти
| GET/POST | `/challenges` | с изчислен `status`, `dayNumber`, `completedDays` |
|---|---|---|
| DELETE | `/challenges/{id}` | |
| PUT/DELETE | `/challenges/{id}/rules/{ruleId}/checks/{date}` | BR-CH-1..3, BR-CH-6; 409 `challenge.closed` |
| PUT | `/challenges/{id}` | целият запис; правило с `id` остава (BR-CH-5) |
| POST | `/challenges/{id}/restart` | BR-CH-4 |
| GET/POST | `/checklists` | |
| GET/PUT/DELETE | `/checklists/{id}` | PUT заменя секциите и елементите |
| PATCH | `/checklists/items/{itemId}` | `{ done }` |
| POST | `/checklists/{id}/reset` | BR-CL-1 |

---

## 7. Извън обхвата (v1)

Агентът **не** прави следното, дори да изглежда полезно:

- Нативни мобилни приложения (iOS/Android); само PWA.
- Споделяне на данни между потребители, колаборация, публични профили.
- Роли освен `USER`, администраторски панел.
- Push или имейл известия.
- Свързване с банки, автоматично импортиране на транзакции, бюджети по категории, лихви и инвестиции, конвертиране между валути.
- Офлайн режим с промени и разрешаване на конфликти (PWA кешира само app shell).
- Тъмна тема.
- Widget-и от Notion като часовник и бутони-автоматизации (заменени от вградените действия).
- Социален вход (Google/Apple), 2FA, възстановяване на парола по имейл (при един потребител паролата се сменя през env и рестарт).
- Разбор на количествата в съставките, калориен калкулатор по продукти, база данни с храни.
- Kubernetes, мониторинг (Dynatrace/Splunk) и CI/CD деплой. Достатъчни са Dockerfile, docker-compose и GitHub Actions за build и тестове.

**Добавени обратно в обхвата (решение от 2026-12-26, план за 2027):** импорт от Notion, напомняния на Mac, синхронизация с Apple Calendar и AI асистент с отделно разрешение за всяка област (всички изключени в началото). Приложението остава само на лаптопа. Ред: начален екран и навици → цели и vision с импорт от Notion → мисли, настроение, рефлексия и напомняния → тренировки, стречинг, хранене и 75 days challenge → финанси → Apple Calendar и AI асистент.

---

## 8. Критерии за приемане

### 8.1 Обща „Definition of Done“ за всяка функционалност

1. Liquibase changeset-ите се прилагат върху празна база без грешки; `ddl-auto=validate` минава.
2. Има unit тестове за всяко бизнес правило от раздел 5, свързано с функционалността, и интеграционен тест (MockMvc + Testcontainers) за всеки endpoint: успех, валидационна грешка, **достъп до чужд ресурс → 404**.
3. Endpoint-ите се виждат в Swagger UI с примерни заявки.
4. Екранът работи на 375 px (iPhone) и на 1440 px ширина без хоризонтален скрол.
5. Всички текстове са в `en.json` и `bg.json`; тестът за еднакви ключове минава.
6. Няма грешки в конзолата на браузъра; `npm run lint`, `npm run typecheck` и `./mvnw verify` минават.
7. Празните състояния, зареждането (skeleton) и грешките са обработени.
8. Действията с отметки (задача, навик, правило, eaten, елемент на чеклист) обновяват интерфейса веднага (optimistic) и се връщат обратно с toast при грешка от сървъра.

### 8.2 Специфични критерии (Given / When / Then)

**Auth**
- AC-AUTH-1: При празна база и зададени `APP_INITIAL_USER_*`, след старт мога да вляза с тях и виждам началните категории и 5-те навика.
- AC-AUTH-2: Без сесия всяко `/api/v1/**` (без auth endpoints) връща 401, а frontend-ът пренасочва към `/login` и след вход ме връща на исканата страница.
- AC-AUTH-3: Няма линк или страница за регистрация и `POST /auth/register` не съществува.
- AC-AUTH-4: Сесията оцелява при рестарт на backend-а.

**Dashboard и задачи**
- AC-DASH-1: Като създам задача за днес през „Add a task for today…“, тя се появява веднага в Today и в колоната за деня на `/week`.
- AC-DASH-2: Задача за вчера, неизпълнена, се показва в Overdue; „Move to today“ я премества в Today.
- AC-TASK-1: Задача с хоризонт WEEK, създадена в сряда 9.12.2026, се записва с `plannedDate = 2026-12-07` (понеделник) и се вижда в лентата „This week“.
- AC-TASK-2: Drag на задача от понеделник в четвъртък в Week изгледа сменя датата ѝ; след презареждане тя е в четвъртък.
- AC-TASK-3: В Month изгледа ден с 5 задачи показва 3 и „+2 more“; клик по „+2 more“ отваря Day изгледа за този ден.
- AC-TASK-4: Отметка DONE записва `completedAt`; премахването на отметката го изчиства.
- AC-TASK-5 (P1): Шаблон „на всеки 2 седмици в понеделник“ от 7.12.2026 генерира задачи на 7.12, 21.12, 4.01… до днес + 60 дни. Повторното извикване не създава дубликати.

**Навици**
- AC-HAB-1: Отметка на навик на dashboard-а се отразява веднага в месечната мрежа на `/habits` (и обратно) без ръчно презареждане.
- AC-HAB-2: Навик, отметнат на 6, 7 и 8 декември, но не и на 9-ти, на 9.12 има текуща серия **3**. След отметка на 9-ти серията е **4**.
- AC-HAB-3: Навик с пропуснат 8 декември, отметнат на 7-ми и 9-ти, има текуща серия **1** на 9.12.
- AC-HAB-4: WEEKLY_TARGET навик с цел 3 и отметки пн, ср, пт за 3 поредни седмици има серия **3**; текущата седмица с 1 отметка не я прекъсва.
- AC-HAB-5: Отметка за бъдеща дата или преди `start_date` връща 400, а клетката в мрежата е заключена.
- AC-HAB-6: Архивиран навик изчезва от dashboard-а, но историята му се вижда в `/habits/:id`, а процентите за минали месеци не се променят.
- AC-HAB-7: Месечният % за навик, създаден на 15-ти, се изчислява само от 15-ти нататък.
- AC-HAB-8: `/habits/month` за 20 навика с 2 години история отговаря за < 300 ms локално.

**Мисли, рефлексии, цели, книги (P1)**
- AC-THT-1: Втори запис на мисъл за същия ден я заменя; запис с празен текст я изтрива.
- AC-REF-1: Рефлексията за декември показва % на навиците за декември, изчислени като в `/habits`.
- AC-GOAL-1: „Mark completed“ премества целта във филтъра Completed с днешна дата.
- AC-BOOK-1: „Finish“ на книга задава днешна дата и позволява оценка 4.5; оценка 4.3 връща 400.

**P2/P3**
- AC-FIT-1: „Запиши я“ за ден от програмата попълва формата с упражненията и последните тежести с днешна дата; нищо не се записва преди Save.
- AC-FIT-2: Записана тренировка отмята навика „Тренировка“; изтриването ѝ маха само автоматичната отметка.
- AC-MEAL-1: Седмица с рецепта 400 kcal × 1.5 порции в понеделник показва 600 kcal за понеделник.
- AC-FIN-1: При приходи 2000 € и разходи 1250,40 € за месеца картите показват баланс 749,60 € (BG формат), а топ 10 е сортиран по сума низходящо.
- AC-FIN-2: Транзакция тип EXPENSE с категория от тип INCOME връща 400.
- AC-PRJ-1: Проект с 4 задачи, от които 1 DONE, показва 25 %.
- AC-CH-1: Strict предизвикателство, започнало преди 3 дни, с непълен ден преди вчера е FAILED, отметките му са заключени, а „Restart“ създава ново, започващо днес.
- AC-CL-1: „Reset“ на „1 week reset“ премахва всички отметки.
- AC-PWA-1: На iPhone (Safari) приложението се инсталира от „Add to Home Screen“, отваря се без адресна лента и показва app shell без мрежа.

**i18n**
- AC-I18N-1: Превключване на BG сменя всички текстове, имената на системните категории и навици (ако не са преименувани), формата на датите и валутата, без презареждане; изборът се пази след logout/login.

---

## 9. Стъпки за изграждане по ред

Всяка стъпка завършва с минаващи тестове, commit и обновен `README.md`, ако има нови команди.

**Етап 0 — Основа**
1. Monorepo структура (1.6), `.gitignore`, `.env.example`, `docker-compose.yml` с PostgreSQL 18.
2. Backend скелет: Spring Boot 4 + Java 25, зависимости (1.4), `application.yml` с env променливи, Actuator health, springdoc.
3. `common`: `BaseEntity` (UUID, `createdAt`, `updatedAt`), `ApiError` + `GlobalExceptionHandler`, `Clock` bean, `CurrentUser` helper, пагинационен DTO.
4. Testcontainers базов клас за интеграционни тестове.
5. Frontend скелет: Vite + React + TS, Tailwind, shadcn/ui, React Router, TanStack Query, react-i18next (`en`, `bg` + тест за ключовете), ESLint/Prettier, Vitest; `apiClient` с CSRF хедър и обработка на 401.
6. GitHub Actions: `./mvnw verify` и `npm ci && npm run lint && npm run typecheck && npm test`.

**Етап 1 — Auth и layout (F-01, F-02, F-11)**
7. Liquibase: `users`, `user_settings`, Spring Session таблици. Security config (сесия, CSRF, BCrypt, BR-AUTH-1..6), `/auth/*`, `/me`.
8. `UserOnboardingService` + създаване на първоначалния потребител (BR-AUTH-2). Засега само скелет на началните данни.
9. Frontend: Login страница, защитени маршрути, layout с навигация (3.0), филтриране по `enabledModules`, превключвател на езика, Settings → Preferences и смяна на парола.

**Етап 2 — Задачи (F-04, F-05, F-06)**
10. `categories` + начални категории + CRUD API.
11. `tasks` + правилата BR-TASK-1..6 + API.
12. Frontend: форма/drawer за задача, Day, Week (с drag & drop чрез dnd-kit), Month (календар + таблица), Inbox; Settings → Task categories.

**Етап 3 — Навици (F-07, F-08, F-09)**
13. `habits`, `habit_logs` + начални навици + CRUD, archive/restore, подреждане.
14. `HabitStatsService`: серии и проценти (BR-HAB-1..9), първо с обширни unit тестове (AC-HAB-2..4, 7), после `/habits/month` и `/habits/{id}/stats`.
15. Frontend: `/habits` (мрежа, обобщения, графики), `/habits/manage`, `/habits/:id` с heatmap.

**Етап 4 — Мисъл за деня и Dashboard (F-10, F-03) → край на MVP**
16. `daily_thoughts` + API; `/thoughts` страница.
17. `GET /dashboard` (един агрегиран отговор) + екранът Dashboard (3.2).
18. Playwright e2e: вход → задача за днес → отметка → отметка на навик → мисъл → проверка на dashboard-а и на `/habits`.
19. Dockerfile (multi-stage: Node build → Maven build → JRE 25 образ) и пълен `docker compose up`; README „Как да стартирам“.

**Етап 5 — P1**
20. Модул `files` (BR-FILE-1..4).
21. Повтарящи се задачи (F-20, BR-TASK-7..9) + `@Scheduled` генериране.
22. Goals → Vision → Monthly reflections → Book tracker (в този ред).

**Етап 6 — P2**
23. Fitness: exercises (вкл. STRETCH) → workouts → progress; Stretching страница.
24. Meals: recipes → meal plan → nutrition targets → shopping list.
25. Finance: категории INCOME/EXPENSE → transactions → summary/yearly → екран с графиките.
26. Projects (+ `project_id` в задачите) → Document hub (с пълнотекстово търсене).

**Етап 7 — P3**
27. Travel (+ `trip_id` в транзакциите и ленти в Month изгледа) → Events изглед → House изглед.
28. Stylist (wardrobe, outfits).
29. Challenges (+ блок на dashboard-а) → Checklists (+ шаблон „1 week reset“).
30. `GET /me/export`.

**Етап 8 — PWA и хостинг**
31. vite-plugin-pwa: manifest (име, икони 192/512, `display: standalone`, theme color), кеширане на app shell; Apple meta tags и иконa за iOS.
32. Профил `prod`: Secure бисквитки, HTTPS зад reverse proxy (Caddy в docker-compose), `APP_STORAGE_PATH` в volume, backup на базата (`pg_dump` cron в compose) — описано в README.
33. Финална проверка по раздел 8 за всички включени модули.
