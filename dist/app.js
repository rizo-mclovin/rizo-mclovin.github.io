(() => {
  "use strict";
  const russian = {
    skip:"К содержанию",about:"Обо мне",work:"Проекты",certs:"Сертификаты",viewWork:"Смотреть работы",
    heroKicker:"Портфолио · Ризо",h1a:"Программист.",h1b:"Веб, приложения",h1c:"и прикладной ИИ.",
    intro:"Разрабатываю веб-сервисы и приложения для онлайн-обучения и продавцов на маркетплейсах. Работаю с русским и узбекским языками.",
    explore:"Проекты",how:"Как я работаю",dont:"Не нажимать",
    hint:"Двигай курсор · Нажми, чтобы коснуться стекла · Потяни страницу для прокрутки",
    touchHint:"Коснись стекла · Потяни страницу для прокрутки",
    staticHint:"Листай вниз, чтобы посмотреть портфолио",
    clear:"Очистить стекло",restore:"Вернуться к портфолио",
    aboutTitle:"Разработка для реальных задач.",area1:"Веб-платформы",area1Text:"Работаю над тем, чем люди пользуются каждый день: личными кабинетами, уроками, чатами и инструментами для продавцов.",
    area2:"Мобильные приложения",area2Text:"Разрабатываю под iOS и Android и проверяю, как общие функции работают на реальных устройствах.",
    area3:"Прикладной ИИ",area3Text:"Добавляю в продукты языковые и голосовые инструменты. В том числе распознавание русской и узбекской речи на сервере платформы.",
    workTitle:"Избранные проекты.",p1c:"Веб, iOS и Android",p1:"Образовательная платформа с видеоуроками, отслеживанием прогресса и чатами, а также приложениями под iOS и Android.",openMarja:"Открыть MARJA",
    p2c:"Распознавание речи",p2:"Помощник внутри MARJA: один микрофон для русского и узбекского. Речь распознаётся на сервере платформы.",
    p3:"Telegram-бот для отслеживания продаж на маркетплейсе.",certTitle:"Сертификаты.",certEmpty:"Здесь появятся сертификаты.",
    footer:"Портфолио программиста",back:"Наверх"
  };
  const translations = { home:["Rizo · Home", "Ризо · В начало"], nav: ["Portfolio","Портфолио"], portrait: ["Black-and-white portrait of Rizo","Чёрно-белый портрет Ризо"] };
  const items = [...document.querySelectorAll("[data-t]")].map(element => [element,element.textContent]);
  const language = document.querySelector("[data-language]");
  const setLanguage = (ru) => {
    document.documentElement.lang = ru ? "ru" : "en";
    for (const [element,original] of items) element.textContent = ru ? (russian[element.dataset.t] || original) : original;
    for (const element of document.querySelectorAll("[data-aria],[data-alt]")) {
      const value = translations[element.dataset.aria || element.dataset.alt];
      if (value) element.setAttribute(element.dataset.aria ? "aria-label" : "alt",value[ru ? 1 : 0]);
    }
    language.textContent = ru ? "EN" : "RU";
    language.setAttribute("aria-label",ru ? "Switch to English" : "Переключиться на русский");
    document.title = ru ? "Ризо · Портфолио программиста" : "Rizo · Software Engineer";
    document.querySelector('meta[name="description"]').content=ru
      ? "Портфолио Ризо. Веб-сервисы, мобильные приложения и прикладной ИИ."
      : "Rizo’s software engineering portfolio. Web, mobile and applied AI projects.";
    document.dispatchEvent(new Event("rizo:language"));
    try { localStorage.setItem("rizo-portfolio-language",ru ? "ru" : "en"); } catch {}
  };
  language.addEventListener("click",() => setLanguage(document.documentElement.lang !== "ru"));
  try { if (localStorage.getItem("rizo-portfolio-language") === "ru") setLanguage(true); } catch {}
})();
