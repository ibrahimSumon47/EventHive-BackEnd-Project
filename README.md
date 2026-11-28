# EventHive — Event Management & Ticket Booking API

EventHive is a production ready Restful backend API built with **Express JS**, **TypeScript**, and **PostgreSQL**. It supports role based access control, JWT Authentication, Zod Request Validation, and transactional seat management for event bookings.

---

## Live Links

- **Live API Base URL:** [https://eventhive-backend-project.onrender.com](https://eventhive-backend-project.onrender.com)
- **GitHub Repository:** [https://github.com/ibrahimSumon47/EventHive-BackEnd-Project](https://github.com/ibrahimSumon47/EventHive-BackEnd-Project)
- **Technical Interview Video:** [https://drive.google.com/file/d/1wC5ReZRUlmxWxfTv3tPMX3DQjm_XIYW0/view?usp=sharing](https://drive.google.com/file/d/1wC5ReZRUlmxWxfTv3tPMX3DQjm_XIYW0/view?usp=sharing)

---

## Tech Stack

- **Runtime & Framework:** Node.js, Express JS.
- **Language:** TypeScript (Strict Mode).
- **Database:** PostgreSQL with native `pg` connection pooling.
- **Validation:** Zod.
- **Authentication & Security:** JWT, `bcrypt` password hashing, CORS.
- **Build Tool:** `tsup`.
- **Deployment:** On Render.com.

---

## Key Features

- **User Authentication:** Secure signup and login with `bcrypt` password hashing and JWT bearer tokens.
- **Role Based Access Control (RBAC):**
  - **Organizers** can create, update, and delete their own events.
  - **Attendees** can browse events, book tickets, view their booking history, and cancel bookings.
- **Event Discovery:** Publicly accessible event listings with keyword search (`?search=keyword`) and detailed single-event views with organizer info.
- **Booking & Seat Management:**
  - Prevents organizers from booking their own events.
  - Prevents booking past events or exceeding available seats.
  - Automatically decrements available seats on booking and restores them on cancellation.
  - Prevents double cancellation (`409 Conflict`) and cancelling after an event has started.
- **Centralized Error Handling:** Consistent JSON response format across all endpoints with custom `AppError` handling and Zod validation error formatting.

---

## Project Structure

```text
EventHive-BackEnd-Project/
├── src/
│   ├── config/
│   │   ├── db.ts
│   │   └── env.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── error.middleware.ts
│   │   └── validate.middleware.ts
│   ├── modules/
│   │   ├── auth/
│   │   ├── event/
│   │   └── booking/
│   ├── types/
│   │   └── express.d.ts
│   ├── utils/
│   │   ├── AppError.ts
│   │   ├── parseId.ts
│   │   └── sendResponse.ts
│   ├── app.ts
│   └── server.ts
├── schema.sql
├── tsup.config.ts
├── tsconfig.json
├── package.json
├── .env.example
└── README.md
```

---

## Environment Variables

Create a `.env` file in the root directory based on `.env.example`:

```env
PORT=5000
DATABASE_URL=postgresql://<user>:<password>@<host>/<database>?sslmode=require
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
```

---

## Local Setup & Installation

1. **Clone the repository:**

   ```bash
   git clone https://github.com/ibrahimSumon47/EventHive-BackEnd-Project.git
   cd EventHive-BackEnd-Project
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your PostgreSQL (NeonDB) connection string and JWT secret.

4. **Initialize the database schema:**
   Run the SQL statements inside `schema.sql` in your PostgreSQL / NeonDB SQL Editor to create the `users`, `events`, and `bookings` tables.

5. **Run in development mode:**

   ```bash
   npm run dev
   ```

6. **Build and run for production:**
   ```bash
   npm run typecheck
   npm run build
   npm start
   ```

---

## API Endpoints

Base URL: `https://eventhive-backend-project.onrender.com/api/v1`

### Health Check

| Method | Endpoint | Access | Description                        |
| :----- | :------- | :----- | :--------------------------------- |
| `GET`  | `/`      | Public | Check if the API server is running |

### Authentication

| Method | Endpoint              | Access | Description                                                |
| :----- | :-------------------- | :----- | :--------------------------------------------------------- |
| `POST` | `/api/v1/auth/signup` | Public | Register a new user (`attendee` by default or `organizer`) |
| `POST` | `/api/v1/auth/login`  | Public | Authenticate user and receive a JWT token                  |

### Events

| Method   | Endpoint             | Access            | Description                                           |
| :------- | :------------------- | :---------------- | :---------------------------------------------------- |
| `POST`   | `/api/v1/events`     | Organizer         | Create a new event                                    |
| `GET`    | `/api/v1/events`     | Public            | Retrieve all events (supports `?search=keyword`)      |
| `GET`    | `/api/v1/events/:id` | Public            | Retrieve a single event with organizer details        |
| `PATCH`  | `/api/v1/events/:id` | Organizer (Owner) | Update event details and recalculate seats            |
| `DELETE` | `/api/v1/events/:id` | Organizer (Owner) | Delete an event (blocked if confirmed bookings exist) |

### Bookings

| Method  | Endpoint                      | Access                | Description                              |
| :------ | :---------------------------- | :-------------------- | :--------------------------------------- |
| `POST`  | `/api/v1/bookings`            | Authenticated         | Book tickets for an event                |
| `GET`   | `/api/v1/bookings`            | Authenticated         | Get logged-in user's booking history     |
| `PATCH` | `/api/v1/bookings/:id/cancel` | Authenticated (Owner) | Cancel a booking and restore event seats |

---

## Author

**Md Ibrahim Hossain Sumon**  
GitHub: [@ibrahimSumon47](https://github.com/ibrahimSumon47)
