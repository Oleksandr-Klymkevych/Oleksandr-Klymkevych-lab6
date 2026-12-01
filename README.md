# Сервіс скорочення посилань (Лабораторна робота № 6)

REST API на Express.js 5 та PostgreSQL у Docker, спроєктований за підходом design-first (OpenAPI 3).

## Запуск проєкту з нуля

1. Створіть файл змінних середовища `.env` на основі шаблону:

       cp .env.sample .env

2. Запустіть сервер та базу даних PostgreSQL у контейнерах Docker:

       docker compose up --build -d

3. Перевірте працездатність сервісу:

       curl -i http://localhost:8080/health

4. Відкрийте інтерактивну документацію Swagger UI у браузері:
   `http://localhost:8080/api-docs`
