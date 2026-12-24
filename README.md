# To-Do Task Management Application

A full-stack To-Do Task Management Application built using React, Node.js, MongoDB, and Tailwind CSS. This application allows users to register, log in, create, manage, search, filter, sort, and track their daily tasks.

## Features

### User Authentication
- User Registration
- User Login
- Password hashing using bcryptjs
- JWT token generation
- Logout functionality
- Protected frontend routes

### Task Management
- Add new tasks
- View all tasks
- Edit existing tasks
- Delete tasks
- Search tasks by name
- Filter tasks by status
- Sort tasks by newest and oldest
- Pagination
- Task status management

### Task Status
Tasks can have three different statuses:
- Active
- Pending
- Completed

### Dashboard
- View all tasks
- Display total tasks
- Display active tasks
- Display pending tasks
- Display completed tasks
- Search, filter and sort tasks
- Edit and delete task options

## Technologies Used

### Frontend
- React.js
- Vite
- Tailwind CSS
- React Router DOM
- JavaScript
- HTML5

### Backend
- Node.js
- Native HTTP Module
- MongoDB Native Driver
- bcryptjs
- JSON Web Token (JWT)
- dotenv

### Database
- MongoDB

### Tools
- Visual Studio Code
- Postman
- Git
- GitHub
- MongoDB Compass

## Project Structure

```text
TO DO TASK WITHOUT EXPRESS/
│
├── Backend/
│   ├── db/
│   │   └── dbconfig.js
│   ├── .env
│   ├── .gitignore
│   ├── server.js
│   └── package.json
│
├── Frontend/
│   └── todo-frontend/
│       ├── public/
│       ├── src/
│       │   ├── components/
│       │   ├── pages/
│       │   │   ├── Register.jsx
│       │   │   ├── Login.jsx
│       │   │   ├── Profile.jsx
│       │   │   ├── Dashboard.jsx
│       │   │   ├── AddTask.jsx
│       │   │   └── EditTask.jsx
│       │   ├── routes/
│       │   │   ├── Router.jsx
│       │   │   ├── Private.jsx
│       │   │   └── Public.jsx
│       │   ├── App.jsx
│       │   ├── main.jsx
│       │   └── index.css
│       ├── .gitignore
│       ├── package.json
│       └── vite.config.js
│
└── README.md
```

## Installation and Setup

### 1. Clone the Repository
git clone YOUR_GITHUB_REPOSITORY_URL

Navigate into the project:

cd "To Do Task without express"

### 2. Backend Setup

Navigate to the Backend folder:

cd Backend

Install dependencies:

npm install

Create a `.env` file inside the Backend folder:

PORT=3000
MONGO_URL=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret_key

Start the backend server:

node server.js

Backend runs at:

http://localhost:3000

### 3. Frontend Setup

Open another terminal and navigate to:

cd Frontend/todo-frontend

Install dependencies:

npm install

Start the frontend development server:

npm run dev

Frontend runs at:

http://localhost:5173

## API Endpoints

### Authentication
----------------------------------------------
| Method | Endpoint    | Description         |
|--------|-------------|---------------------|
| POST   | `/register` | Register a new user |
| POST   | `/login`    | Login user          |
----------------------------------------------

### Task Management
--------------------------------------------------
| Method   | Endpoint     | Description          |
|----------|--------------|----------------------|
| GET      | `/`          | Get all tasks        |
| POST     | `/`          | Add a new task       |
| GET      | `/tasks/:id` | Get task by ID       |
| PUT      | `/tasks/:id` | Update task          |
| PATCH    | `/tasks/:id` | Partially update task|
| DELETE   | `/tasks/:id` | Delete task          |
--------------------------------------------------

### Search, Filter and Sort
----------------------------------------------------------------------------------------------------------
| Method |                  Endpoint                                  |         Description              |
|--------|------------------------------------------------------------|----------------------------------|
| GET    | `/tasks/search?name=value`                                 | Search tasks                     |
| GET    | `/tasks/filter?status=Pending`                             | Filter tasks                     |
| GET    | `/tasks/sort?order=newest`                                 | Sort tasks                       |
| GET    | `/tasks/advanced?search=value&status=Pending&order=newest` | Combined search, filter and sort |
----------------------------------------------------------------------------------------------------------

## Task Validation
- Task name is required and cannot exceed 100 characters.
- Task description is required and cannot exceed 250 characters.
- Task status must be Active, Pending, or Completed.
- The default task status is Pending.

## How to Use

1. Open the application in your browser.
2. Register a new account.
3. Log in using your registered email and password.
4. Navigate to your Dashboard.
5. Add new tasks.
6. View, edit, and delete tasks.
7. Search tasks by name.
8. Filter tasks by status.
9. Sort tasks by newest or oldest.
10. Navigate through tasks using pagination.
11. View your profile and log out.

## Security

- Passwords are hashed using bcryptjs.
- JWT is used for token generation.
- Sensitive environment variables are stored in `.env`.
- `.env` and `node_modules` are excluded using `.gitignore`.

**Note:** Backend JWT verification and user-specific task authorization should be implemented before deploying this application for multiple users.

## Future Improvements

- Backend pagination
- User-specific task management
- JWT authentication middleware
- Task due dates and reminders
- Responsive dashboard improvements
- Task priority management

## Author

**Hanamanth**

## License

This project is created for learning and educational purposes.
