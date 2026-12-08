Group project - Team members: [P L LAHARI], [PUSHPITHA PENTAPATI], [SHREEYA DC], [ROSHNI M]. Uploaded by Pushpitha Pentapati.

# Property Administration System

Angular 18 + Spring Boot 3 (Java 17) + MySQL 8. Manages properties, rental units, tenants, leases and maintenance requests.

```
property-admin-system/
  backend/     Spring Boot REST API (controller > service > repository, Spring Data JPA)
  frontend/    Angular app (components, router, reactive forms, HttpClient services)
  database/    schema.sql, sample-data.sql
  docs/        ER-diagram.md  (Mermaid, paste into https://mermaid.live to export an image)
  postman/     PropertyAdmin.postman_collection.json
  docker-compose.yml   optional MySQL in Docker
```

## 1. Install the tools (Windows)

Open **PowerShell as Administrator** and run (if a package says "not found", use `winget search <name>`):

```powershell
winget install Microsoft.VisualStudioCode
winget install Git.Git
winget install EclipseAdoptium.Temurin.17.JDK
winget install Apache.Maven
winget install OpenJS.NodeJS.LTS
winget install Oracle.MySQL
winget install Oracle.MySQLWorkbench
winget install Postman.Postman
```

**Close PowerShell and open a new one**, then check:

```powershell
java -version
mvn -v
node -v
npm -v
```

macOS (Homebrew): `brew install --cask temurin@17 visual-studio-code postman mysql-workbench` then
`brew install maven node mysql` and `brew services start mysql`.
(Homebrew MySQL has an empty root password: set `spring.datasource.password=` in `application.properties`.)

## 2. Set up MySQL

Finish the MySQL setup wizard (Start menu > MySQL Installer / Configurator):
- port **3306**, run as a Windows service
- set the root password to **root** (or choose your own and update `backend/src/main/resources/application.properties`)

Check it works: open MySQL Workbench and connect to `localhost:3306` as `root`.

Skip all of this if you prefer Docker: `docker compose up -d` in this folder starts MySQL with the same root/root settings.

## 3. VS Code

```powershell
code --install-extension vscjava.vscode-java-pack
code --install-extension vmware.vscode-boot-dev-pack
code --install-extension Angular.ng-template
```

Unzip this project, then open the folder: `code property-admin-system` (File > Open Folder).

## 4. Run the backend (Terminal 1)

In VS Code: Terminal > New Terminal.

```powershell
cd backend
mvn spring-boot:run
```

Wait for `Started PropertyAdminApplication`. The database `property_db`, its tables and some sample data are created
automatically. Test it in the browser: http://localhost:8080/api/properties

## 5. Run the frontend (Terminal 2)

Terminal > New Terminal (a second one):

```powershell
cd frontend
npm install
npm start
```

Open http://localhost:4200

## Business rules implemented

- Overlapping active leases for the same unit are rejected (HTTP 409).
- Creating a lease sets the unit to **Occupied**; cancelling/expiry sets it back to **Vacant**.
- Units and tenants with lease/maintenance history cannot be deleted; properties with units cannot be deleted (deactivate instead).
- `DELETE /api/leases/{id}` is status-based: the lease becomes **Cancelled**.
- Maintenance requests move one step at a time: Open > Assigned > In Progress > Resolved (notes required to resolve).
- Validation errors return JSON with `message` and `fieldErrors`.

## API

| Resource | Endpoints |
|---|---|
| Properties | GET/POST `/api/properties`, GET/PUT/DELETE `/api/properties/{id}` |
| Units | GET/POST `/api/units`, GET/PUT/DELETE `/api/units/{id}` |
| Tenants | GET/POST `/api/tenants`, GET/PUT/DELETE `/api/tenants/{id}` |
| Leases | GET/POST `/api/leases`, GET/PUT/DELETE `/api/leases/{id}` (DELETE = cancel) |
| Maintenance | GET/POST `/api/maintenance-requests`, GET/PUT/DELETE `/api/maintenance-requests/{id}` |
| Dashboard | GET `/api/dashboard` |

Foreign keys are sent as nested ids, e.g. `{"unit": {"unitId": 2}, "tenant": {"tenantId": 3}, ...}`.
Import `postman/PropertyAdmin.postman_collection.json` into Postman for ready-made requests.

## Troubleshooting

| Problem | Fix |
|---|---|
| `Access denied for user 'root'` | Password mismatch: fix `spring.datasource.password` in `application.properties` |
| `Communications link failure` | MySQL is not running: start the MySQL service (or `docker compose up -d`) |
| `Port 8080 already in use` | Close the other app, or set `server.port=8081` and update `API_URL` in `frontend/src/app/services.ts` |
| Angular page shows "Cannot reach the backend" | Backend is not running or has crashed: check Terminal 1 |
| `mvn` / `node` not recognised | Close and reopen the terminal (or VS Code) after installing |
| Angular complains about the Node version | Install Node 22 LTS |
