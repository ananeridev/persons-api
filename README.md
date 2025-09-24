## Features

- [x] Use nodeJS (not TypeScript)
- [x] Create an express server.
- [x] Create 3 end points
	- [x] GET: person/:id - Returns person data with createdAt and updatedAt

	- [x] GET: person/list - List persons with ability to filter by firstName or lastName via query parameters

	- [x] POST: person/ - Insert a new person, returns only id, firstName, and lastName

- [x] Must include unit tests for each end point.
- [x] Create dockerized relational database insert the below mentioned records into a table

> I change a bit the features to make those endpoints more clear, for example at the first doc wasnt clear the arch of endpoints.
GET should be responsible to filter and list, i just change de entity.
POST only responsible to insert a new person.

### 100% code coverage

<img width="2555" height="324" alt="Screenshot 2025-09-19 at 12 54 59" src="https://github.com/user-attachments/assets/b291f924-a6fa-46e9-9025-b940927931c9" />


## Requirements

**Node.js version 18.0.0 or higher, check with node --version **

## Setup

### 1. Install Dependencies

```bash
git clone https://github.com/ananeridev/persons-app.git
cd persons-app
npm install
```

### 2. Environment Variables

Copy the example file and configure:

```bash
cp env.example .env
```

Edit the `.env` file:

```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=persons_db
DB_USER=postgres
DB_PASSWORD=postgres

DATABASE_URL=postgresql://postgres:postgres@localhost:5432/persons_db
```

### 3. Start Database

```bash
npm run docker:up
npm run db:seed
```

### 4. Start Application

```bash
npm run dev
npm start
```

API available at: `http://localhost:3000`

## API Endpoints


### Get Person by ID
```http
GET /person/:id
```
<img width="785" height="294" alt="Screenshot 2025-09-19 at 12 24 57" src="https://github.com/user-attachments/assets/c1112b9a-a32c-43ec-8980-af3619de0d3e" />


### List Persons with Filters
```http
GET /person/list?firstName=Mickey&lastName=Mouse
```
<img width="786" height="559" alt="Screenshot 2025-09-19 at 12 25 09" src="https://github.com/user-attachments/assets/9d32b65f-0385-4622-a3a1-c61795f890c3" />


### Create New Person
```http
POST /person
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe"
}
```

<img width="702" height="299" alt="Screenshot 2025-09-19 at 12 25 26" src="https://github.com/user-attachments/assets/ee3a756b-6274-43a6-b02b-c79ac684c475" />


## Testing

```bash
npm test
npm run test:watch
npm run test:coverage
```

- **Unit Tests**: Services and repositories with mocks
- **Integration Tests**: Full endpoints with real database

## Docker Commands

```bash
npm run docker:up
npm run docker:down
docker logs persons-db
```

## Project Structure

```
persons-app/
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── repository/
│   ├── service/
│   ├── utils/
│   ├── app.js
│   └── server.js
├── test/
│   ├── unit/
│   ├── integration/
│   └── setup.js
├── scripts/
│   └── seed.js
├── database/
│   └── init.sql
├── docker-compose.yml
└── package.json
```

## Initial Dataset

The database is automatically populated with the following data:

```json
[
  { "id": 1, "firstName": "Mickey", "lastName": "Mouse" },
  { "id": 2, "firstName": "Donald", "lastName": "Duck" },
  { "id": 3, "firstName": "Minnie", "lastName": "Mouse" },
  { "id": 4, "firstName": "Daisy", "lastName": "Duck" },
  { "id": 5, "firstName": "Pluto", "lastName": "Dog" },
  { "id": 6, "firstName": "Chip", "lastName": "Chipmuck" },
  { "id": 7, "firstName": "Dale", "lastName": "Chipmuck" },
  { "id": 8, "firstName": "Olive", "lastName": "Oil" },
  { "id": 9, "firstName": "Bruce", "lastName": "Wayne" },
  { "id": 10, "firstName": "Peter", "lastName": "Parker" },
  { "id": 11, "firstName": "Clark", "lastName": "Kent" },
  { "id": 12, "firstName": "Loise", "lastName": "Lane" },
  { "id": 13, "firstName": "Luke", "lastName": "Skywalker" }
]
```# persons-app
# persons-api
