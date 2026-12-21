# Library Management API

REST API built with Node.js, Express and MVC architecture. Data is stored in memory, so it resets when the server restarts.

## Installation
```bash
npm install
```
Create a `.env` file in this folder:
```
PORT=3000
```

## Run
```bash
npm start      # normal
npm run dev    # restart on changes
```
The API runs at http://localhost:3000

## Book fields
`title`, `author`, `category` (text), `publishedYear` (number), `available` (true or false). The `id` is generated automatically.

## API testing
In Postman, choose Import and select `postman_collection.json`. Restart the server, then run the collection from top to bottom.

| Method | Endpoint | Test | Expected status |
|---|---|---|---|
| GET | `/api/books` | List books | 200 |
| GET | `/api/books/1` | Get one book | 200 |
| POST | `/api/books` | Create book | 201 |
| PUT | `/api/books/4` | Replace book | 200 |
| PATCH | `/api/books/4` | Update selected fields | 200 |
| GET | `/api/books/search?title=Node` | Search by title | 200 |
| GET | `/api/books/available` | Available books | 200 |
| DELETE | `/api/books/4` | Delete book | 200 |
| GET | `/api/books/999` | Book not found | 404 |
| GET | `/api/books/abc` | Invalid ID | 400 |
| POST | `/api/books` | Missing fields | 400 |
| PATCH | `/api/books/1` | Wrong type | 400 |
| GET | `/api/books/search` | Search without title | 400 |
| PUT | `/api/books/1` | PUT without body | 400 |
| POST | `/api/books` | Broken JSON | 400 |
| GET | `/api/unknown` | Unknown route | 404 |
