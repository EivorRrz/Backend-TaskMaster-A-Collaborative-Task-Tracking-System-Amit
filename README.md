# Task Tracker Backend API

A comprehensive backend system for task tracking and management application that facilitates collaboration and organization within teams or projects.

## Features

- ✅ User Authentication & Authorization (JWT-based)
- ✅ User Registration, Login, and Profile Management
- ✅ Task Management (CRUD operations)
- ✅ Task Filtering, Sorting, and Searching
- ✅ Team/Project Creation and Management
- ✅ Task Assignment within Teams
- ✅ Comments on Tasks
- ✅ File Attachments for Tasks and Comments
- ✅ RESTful API Design
- ✅ Input Validation and Error Handling

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **File Upload**: Multer
- **Validation**: express-validator

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

## Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/tasktracker
   JWT_SECRET=your-secret-key-change-this-in-production
   JWT_EXPIRE=7d
   NODE_ENV=development
   ```

3. **Start MongoDB**
   
   Make sure MongoDB is running on your system. If using MongoDB Atlas, update the `MONGODB_URI` in `.env`.

4. **Run the application**
   ```bash
   # Development mode (with auto-reload)
   npm run dev

   # Production mode
   npm start
   ```

   The server will start on `http://localhost:3000` (or the port specified in `.env`).

## Installation (Detailed)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Project-task-manger
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory with the following variables:
   ```env
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/tasktracker
   JWT_SECRET=your-secret-key-change-this-in-production
   JWT_EXPIRE=7d
   NODE_ENV=development
   ```

   **Note**: Change `JWT_SECRET` to a strong random string in production!

4. **Start MongoDB**
   
   - **Local MongoDB**: Make sure MongoDB service is running
   - **MongoDB Atlas**: Use your connection string in `MONGODB_URI`

5. **Run the application**
   ```bash
   # Development mode (with auto-reload)
   npm run dev

   # Production mode
   npm start
   ```

   The server will start on `http://localhost:3000` (or the port specified in `.env`).

6. **Verify installation**
   
   Visit `http://localhost:3000/api/health` in your browser or use:
   ```bash
   curl http://localhost:3000/api/health
   ```
   
   You should see: `{"status":"OK","message":"Task Tracker API is running"}`

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (Protected)
- `POST /api/auth/logout` - Logout user (Protected)

### Users

- `GET /api/users/profile` - Get user profile (Protected)
- `PUT /api/users/profile` - Update user profile (Protected)
- `GET /api/users` - Get all users (Protected)

### Tasks

- `POST /api/tasks` - Create a new task (Protected)
- `GET /api/tasks` - Get all tasks with filtering/sorting/searching (Protected)
- `GET /api/tasks/:id` - Get a single task (Protected)
- `PUT /api/tasks/:id` - Update a task (Protected)
- `DELETE /api/tasks/:id` - Delete a task (Protected)
- `POST /api/tasks/:id/attachments` - Upload attachment to task (Protected)

### Teams

- `POST /api/teams` - Create a new team (Protected)
- `GET /api/teams` - Get all teams user is part of (Protected)
- `GET /api/teams/:id` - Get a single team (Protected)
- `PUT /api/teams/:id` - Update a team (Protected)
- `POST /api/teams/:id/members` - Add member to team (Protected)
- `DELETE /api/teams/:id/members/:memberId` - Remove member from team (Protected)
- `GET /api/teams/:id/tasks` - Get all tasks for a team (Protected)

### Comments

- `POST /api/comments` - Create a comment on a task (Protected)
- `GET /api/comments/task/:taskId` - Get all comments for a task (Protected)
- `PUT /api/comments/:id` - Update a comment (Protected)
- `DELETE /api/comments/:id` - Delete a comment (Protected)
- `POST /api/comments/:id/attachments` - Upload attachment to comment (Protected)

## API Usage Examples

### Register a User

```bash
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

### Login

```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

Response includes a JWT token that should be used in subsequent requests:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

### Create a Task

```bash
POST /api/tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Complete project documentation",
  "description": "Write comprehensive documentation for the API",
  "dueDate": "2024-12-31T23:59:59.000Z",
  "priority": "high",
  "status": "open"
}
```

### Get Tasks with Filtering

```bash
GET /api/tasks?status=open&priority=high&sortBy=dueDate&order=asc&page=1&limit=10
Authorization: Bearer <token>
```

### Create a Team

```bash
POST /api/teams
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Development Team",
  "description": "Main development team"
}
```

### Add Comment to Task

```bash
POST /api/comments
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "This task is progressing well!",
  "taskId": "<task-id>"
}
```

## Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Project Structure

```
Project-task-manger/
├── models/              # MongoDB models
│   ├── User.js
│   ├── Task.js
│   ├── Team.js
│   ├── Comment.js
│   └── Attachment.js
├── routes/              # API routes
│   ├── auth.js
│   ├── users.js
│   ├── tasks.js
│   ├── teams.js
│   └── comments.js
├── middleware/          # Custom middleware
│   ├── auth.js
│   └── upload.js
├── utils/               # Utility functions
│   └── generateToken.js
├── uploads/             # Uploaded files directory
├── server.js            # Main server file
├── package.json
└── README.md
```

## User Stories Implementation

✅ As a user, I want to create a new account so that I can access the task tracking platform.
- Implemented via `POST /api/auth/register`

✅ As a user, I want to log in to my account securely using my credentials.
- Implemented via `POST /api/auth/login` with JWT authentication

✅ As a user, I want to view my profile and update my personal information.
- Implemented via `GET /api/users/profile` and `PUT /api/users/profile`

✅ As a user, I want to create a new task with a title, description, and due date.
- Implemented via `POST /api/tasks`

✅ As a user, I want to view a list of all tasks assigned to me.
- Implemented via `GET /api/tasks` with filtering by `assignedTo`

✅ As a user, I want to mark a task as completed when I finish working on it.
- Implemented via `PUT /api/tasks/:id` with status update

✅ As a user, I want to assign a task to another team member.
- Implemented via `PUT /api/tasks/:id` with `assignedTo` field

✅ As a user, I want to filter tasks based on their status (e.g., open, completed).
- Implemented via `GET /api/tasks?status=<status>`

✅ As a user, I want to search for tasks by title or description.
- Implemented via `GET /api/tasks?search=<query>`

✅ As a user, I want to collaborate with team members by adding comments and attachments to tasks.
- Comments: `POST /api/comments`
- Attachments: `POST /api/tasks/:id/attachments` and `POST /api/comments/:id/attachments`

✅ As a user, I want to create a new team or project and invite team members to join.
- Create team: `POST /api/teams`
- Add members: `POST /api/teams/:id/members`

✅ As a user, I want to securely log out of my account when I'm done using the platform.
- Implemented via `POST /api/auth/logout` (client-side token removal)

## Error Handling

The API returns consistent error responses:

```json
{
  "success": false,
  "message": "Error message",
  "errors": [] // For validation errors
}
```

## File Uploads

File uploads are stored in the `uploads/` directory. Maximum file size is 10MB. Supported endpoints:
- `POST /api/tasks/:id/attachments` - Upload file to task
- `POST /api/comments/:id/attachments` - Upload file to comment

## Security Features

- Password hashing using bcryptjs
- JWT-based authentication
- Input validation using express-validator
- Protected routes with authentication middleware
- Role-based authorization (user, admin)

## Development

To run in development mode with auto-reload:

```bash
npm run dev
```

Make sure you have `nodemon` installed globally or as a dev dependency.

## Testing

You can test the API using tools like:
- Postman
- cURL
- Thunder Client (VS Code extension)
- Insomnia

## License

ISC

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## Support

For issues and questions, please open an issue on the GitHub repository.

