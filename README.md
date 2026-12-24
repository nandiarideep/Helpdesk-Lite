# Helpdesk Lite

Helpdesk Lite is a small REST API built with NestJS and TypeScript. It demonstrates the core concepts used to build a structured API: modules, controllers, services, dependency injection, DTO validation, middleware, guards, interceptors, and in-memory data management.

The API manages support tickets and is intended as a learning project. Ticket data is stored only in memory, so all changes are reset whenever the application restarts.

## Features

- List tickets with optional status and priority filters
- Get a ticket by numeric ID
- Create a new ticket
- Update an open ticket
- Close a ticket using the staff-only endpoint
- Validate request bodies and query parameters
- Return all successful responses in a consistent JSON structure
- Log requests handled by the tickets controller
- Return standard HTTP errors for missing tickets and invalid operations

## Topics Covered

- NestJS application modules and feature modules
- Controllers and route handlers
- Services and dependency injection
- Data transfer objects (DTOs)
- `class-validator` and `class-transformer`
- Global validation through `ValidationPipe`
- Typed query parameter and request body validation
- Route parameters with `ParseIntPipe`
- Custom middleware
- Custom route guards
- Custom response interceptors
- Global exception filters
- HTTP exception handling
- In-memory repository/service patterns
- TypeScript interfaces and union types
- Unit and end-to-end testing configuration with Vitest

## Tech Stack

- Node.js
- TypeScript
- NestJS 12
- Express adapter
- `class-validator`
- `class-transformer`
- Vitest
- Supertest
- Oxlint
- Prettier

## Prerequisites

Install:

- Node.js 20 or later
- npm 10 or later

Confirm the installed versions:

```powershell
node --version
npm --version
```

## Getting Started

1. Open a terminal in the project directory.

2. Install dependencies:

```powershell
npm install
```

3. Start the development server with watch mode:

```powershell
npm run start:dev
```

4. Open the API at:

```text
http://localhost:3000/api/tickets
```

The server listens on port `3000` by default. To use another port, set the `PORT` environment variable:

```powershell
$env:PORT = "4000"
npm run start:dev
```

Then access the API at `http://localhost:4000/api/tickets`.

## Running the Application

```powershell
# Run once
npm run start

# Run with file watching
npm run start:dev

# Run with the debugger and file watching
npm run start:debug

# Build and run in production mode
npm run build
npm run start:prod
```

`start:prod` runs `dist/src/main.js`, so compile the project with `npm run build` before starting it.

## Available Commands

```powershell
# Compile the TypeScript application
npm run build

# Format source and test files
npm run format

# Start the application
npm start

# Start in watch mode
npm run start:dev
```

The project includes Vitest configuration, but package scripts for the test commands are not currently declared. Run configured tests directly:

```powershell
npx vitest
npx vitest --config vitest.config.e2e.ts
```

## API Overview

Every route is prefixed with `/api`.

| Method | Route | Description |
|---|---|---|
| `GET` | `/api/tickets` | List tickets, optionally filtered |
| `GET` | `/api/tickets/:id` | Get one ticket |
| `POST` | `/api/tickets` | Create a ticket |
| `PATCH` | `/api/tickets/:id` | Update an open ticket |
| `PATCH` | `/api/tickets/:id/close` | Close a ticket; requires a staff key |

## Ticket Model

```ts
interface Ticket {
  id: number;
  subject: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  status: 'open' | 'closed';
  createdAt: string;
}
```

Initial in-memory tickets:

```json
[
  {
    "id": 1,
    "subject": "Ticket 1",
    "description": "Description for Ticket 1",
    "priority": "medium",
    "status": "open",
    "createdAt": "2023-01-01T00:00:00Z"
  },
  {
    "id": 2,
    "subject": "Ticket 2",
    "description": "Description for Ticket 2",
    "priority": "high",
    "status": "open",
    "createdAt": "2023-01-02T00:00:00Z"
  },
  {
    "id": 3,
    "subject": "Ticket 3",
    "description": "Description for Ticket 3",
    "priority": "low",
    "status": "closed",
    "createdAt": "2023-01-03T00:00:00Z"
  }
]
```

## API Usage

### List All Tickets

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/tickets"
```

### Filter Tickets

Filter by status:

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/tickets?status=open"
```

Filter by priority:

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/tickets?priority=high"
```

Filter by both:

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/tickets?status=open&priority=high"
```

Allowed values:

- `status`: `open`, `closed`
- `priority`: `low`, `medium`, `high`

### Get One Ticket

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/tickets/1"
```

The ID must be an integer. A missing ticket returns `404 Not Found`.

### Create a Ticket

```powershell
$body = @{
  subject = "Printer is offline"
  description = "The printer in the finance office is not responding."
  priority = "high"
} | ConvertTo-Json

Invoke-RestMethod `
  -Method Post `
  -Uri "http://localhost:3000/api/tickets" `
  -ContentType "application/json" `
  -Body $body
```

New tickets automatically receive:

- A new numeric ID
- Status `open`
- A generated ISO-8601 `createdAt` timestamp

### Update a Ticket

Only open tickets can be updated. Subject and description must be non-empty strings; priority must be `low`, `medium`, or `high`.

```powershell
$body = @{
  subject = "Printer connection issue"
  priority = "medium"
} | ConvertTo-Json

Invoke-RestMethod `
  -Method Patch `
  -Uri "http://localhost:3000/api/tickets/1" `
  -ContentType "application/json" `
  -Body $body
```

An attempt to update a closed ticket returns `400 Bad Request`.

### Close a Ticket

The close endpoint is protected by `StaffGuard`. Pass the staff key in the `x-staff-key` header:

```powershell
Invoke-RestMethod `
  -Method Patch `
  -Uri "http://localhost:3000/api/tickets/1/close" `
  -Headers @{ "x-staff-key" = "helpdesk-staff-secret" }
```

The key is hard-coded for demonstration purposes. Missing or incorrect keys return `403 Forbidden`. Closing an already closed ticket returns `400 Bad Request`.

## Response Format

Successful responses are wrapped by `ResponseInterceptor`:

```json
{
  "success": true,
  "data": {
    "id": 1,
    "subject": "Ticket 1",
    "description": "Description for Ticket 1",
    "priority": "medium",
    "status": "open",
    "createdAt": "2023-01-01T00:00:00Z"
  }
}
```

`GET /api/tickets` returns the ticket array in `data`.

## Validation and Error Handling

Global validation is configured in `src/main.ts`.

- Unknown properties in request bodies return `400 Bad Request` because `forbidNonWhitelisted` is enabled.
- Request payloads are transformed into DTO instances.
- Invalid query values are rejected.
- Invalid route IDs are rejected by `ParseIntPipe`.

Examples of rejected requests include:

- Missing or empty `subject` or `description`
- Unsupported priority values
- Unsupported status values
- Non-numeric ticket IDs
- Extra fields in a request body

## All Exceptions Filter

`AllExceptionsFilter` is a global exception filter registered in `src/main.ts` with `app.useGlobalFilters(...)`. Its `@Catch()` decorator means it handles every exception that reaches the filter.

The filter provides a centralized and consistent error response:

```json
{
  "success": false,
  "error": {
    "statusCode": 404,
    "message": "Ticket with ID 99 not found"
  }
}
```

### How It Works

1. The filter receives the thrown exception and the current HTTP `ArgumentsHost`.
2. It extracts the Express response object.
3. It starts with a `500 Internal Server Error` status and an internal-server-error message.
4. If the exception is a NestJS `HttpException`, it uses the exception's status code.
5. For a string `HttpException` response, it uses the string as `message`.
6. For an object response, it uses the response `message` property. It falls back to the exception message when no `message` property is available.
7. For a non-HTTP exception, it logs the full error server-side but sends the generic message `Internal server error` to the client.
8. It sends the same `success: false` / `error` envelope for every handled exception.

### HTTP Exception Examples

| Situation | HTTP status | Message source |
|---|---:|---|
| Ticket not found | `404` | `NotFoundException` message |
| Closed ticket cannot be updated | `400` | `BadRequestException` message |
| Invalid staff key | `403` | `ForbiddenException` message |
| Invalid DTO or query value | `400` | Validation message or error response |

Unknown or unexpected server errors are logged with NestJS `Logger`, but the response does not expose the underlying exception details:

```json
{
  "success": false,
  "error": {
    "statusCode": 500,
    "message": "Internal server error"
  }
}
```

This prevents sensitive stack traces or implementation details from being returned to API consumers.

## Project Structure

```text
src/
  app.module.ts                  Root application module
  main.ts                        Bootstrap, global prefix, validation, interceptor, exception filter
  common/
    request-logger.middleware.ts Logs ticket route requests
    response.interceptor.ts      Wraps successful responses
    all-exceptions.filter.ts     Converts HTTP and unknown exceptions into JSON errors
  tickets/
    ticket.interface.ts          Ticket domain type
    tickets.controller.ts        Ticket HTTP routes
    tickets.service.ts           Ticket business logic and in-memory storage
    tickets.module.ts            Ticket module and middleware registration
    dto/
      create-ticket.dto.ts       Create-ticket validation
      update-ticket.dto.ts       Update-ticket validation
      filter-tickets-query.dto.ts Status and priority filters
    guards/
      staff.guard.ts             Staff header guard
```

## Architecture

### App Module

`AppModule` is the root module and imports `TicketsModule`.

### Tickets Module

`TicketsModule` registers the tickets controller and service. It also applies `RequestLoggerMiddleware` to all routes handled by `TicketsController`.

### Request Flow

1. NestJS receives an HTTP request.
2. Request logging middleware prints the method and URL.
3. The controller resolves route parameters and validates DTO data.
4. The service performs the requested operation.
5. The response interceptor wraps successful service results.
6. NestJS sends the JSON response.
7. If an exception occurs, `AllExceptionsFilter` catches it and sends the standardized error response instead.

### Middleware

`RequestLoggerMiddleware` logs entries such as:

```text
GET request to /api/tickets
PATCH request to /api/tickets/1/close
```

### Guard

`StaffGuard` protects the close endpoint by checking the `x-staff-key` request header.

### Interceptor

`ResponseInterceptor` adds `success: true` and places successful response data inside `data`.

### Exception Filter

`AllExceptionsFilter` is registered globally, so it applies to controllers, middleware, guards, pipes, services, and interceptors. It distinguishes `HttpException` types from unexpected runtime exceptions:

- HTTP exceptions return their status code and a useful NestJS message.
- Unknown exceptions return `500` and log the real error without exposing it to the client.

## Data Persistence

This project does not use a database. `TicketsService` stores the ticket array as private in-memory application state.

Important implications:

- Tickets are lost when the server restarts.
- Updates are not shared across multiple application processes.
- The next generated ID starts at `4` after restart.
- Production use requires replacing the in-memory service with persistent storage and a data source.

## Environment Configuration

The application currently uses only the optional `PORT` environment variable:

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `PORT` | No | `3000` | HTTP server port |

Set it in PowerShell:

```powershell
$env:PORT = "4000"
npm run start:dev
```

## Tests

Unit test files use `*.spec.ts`. End-to-end test files use `*.e2e-spec.ts`.

```powershell
# Run unit tests
npx vitest

# Run in watch mode
npx vitest --watch

# Run end-to-end tests
npx vitest --config vitest.config.e2e.ts
```

No test files are included in the current repository snapshot.

## Code Quality

Lint configuration is available at `.oxlintrc.json`. Run the installed Oxlint package as follows:

```powershell
npx oxlint src test
```

Format TypeScript files:

```powershell
npm run format
```

## Building for Production

```powershell
npm run build
npm run start:prod
```

Before deploying, replace or secure the hard-coded staff key and replace the in-memory ticket service with a persistent database-backed implementation.
