# Скрипты для генерации и компиляции

Эта папка содержит Node.js скрипты для генерации типов и компиляции валидаторов.

## Скрипты

- `generate-types.ts` - Генерирует TypeScript типы из JSON схем
- `compile.ts` - Компилирует валидаторы AJV в standalone модули

## Использование

```bash
# Генерация типов из JSON схем
npm run generate-types

# Компиляция валидаторов
npm run compile-validators

# Компиляция TypeScript скриптов
npm run build:scripts
```

## Примечания

- Скрипты исключены из основного бандла webpack
- Используют отдельную конфигурацию TypeScript для Node.js
- Требуют установки зависимостей: `npm install`
