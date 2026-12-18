# Vertical Farming Web - frontend

- **Student:** Muhizi Alain
- **Student ID:** 22870
- **Project:** Vertical Farming Web (final examination, Web Technology and Internet, AUCA)
- **Backend repository:** `<put the link of your vertical-farming-web-backend repository here>`

React + Vite frontend. It calls the Spring Boot backend with Axios, and the backend saves the data in PostgreSQL.

## How to run the two applications

### 1. Database
1. Start PostgreSQL.
2. Create the database `VerticalFarmingWeb_DB`.
3. Make sure the tables exist (the backend uses `ddl-auto=validate`). The login and contact tables are in `doc/setup-auth-tables.sql`.

### 2. Backend (Spring Boot, port 22870)
In `src/main/resources/application.properties` the PostgreSQL lines are active and the SQL Server lines are commented. Check the username and password, then in the backend folder run:

```
./mvnw spring-boot:run
```

The first time, it creates an admin account. Set `VFW_ADMIN_PASSWORD` before the first start to choose the password, or read the random one in the log.

### 3. Frontend (port 22871)
```
cd frontend
npm install
npm run dev
```
Open http://localhost:22871. The file `vite.config.js` sends every `/api` request to the backend on port 22870.

## Folders
- `src/api/api.js` - the only file that knows the backend address
- `src/services/` - one file per entity (crop families, grow towers, crop batches, growers, planting cycles, harvest records, ...)
- `src/pages/` - one file per screen
- `src/components/` - shared parts (layout, notices, tables...)

## Screens
| Address | What it does |
|---|---|
| `/` | public home page |
| `/crop-families` | crop families |
| `/grow-towers` | grow towers (and the free ones) |
| `/crop-batches` | crop batches and search |
| `/growers`, `/growers/:id` | growers and one grower |
| `/planting-cycles`, `/planting-cycles/new`, `/planting-cycles/:id` | planting cycles |
| `/crop-batches/:batchCode/harvest-records` | history of one crop batch |

The management screens need a login. Sign up creates a GROWER account; the admin account can do everything.
