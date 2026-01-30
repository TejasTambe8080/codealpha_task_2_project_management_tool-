# ProjectFlow - Collaborative Project Management Tool

A full-stack collaborative project management tool similar to Trello/Asana, built with React, Node.js, Express, MongoDB, and Socket.IO for real-time updates.

## Features

### Core Features
- **User Authentication**: Register, login, logout with JWT-based authentication
- **Project Management**: Create, edit, delete projects with customizable columns
- **Task Management**: Create, assign, move tasks between columns with drag-and-drop
- **Comments & Communication**: Add comments to tasks, mention team members
- **Real-time Updates**: Live updates using WebSockets when team members make changes
- **Notifications**: In-app notifications for assignments, mentions, and project updates

### Additional Features
- Task priorities (low, medium, high, urgent)
- Task labels and due dates
- Checklist items within tasks
- File attachments support
- User profiles and settings
- Activity feed showing recent actions
- Dashboard with project statistics

## Tech Stack

### Backend
- Node.js & Express.js
- MongoDB with Mongoose ODM
- JWT for authentication
- Socket.IO for real-time communication
- bcryptjs for password hashing
- express-validator for input validation

### Frontend
- React 18
- React Router v6
- Context API for state management
- Socket.IO Client
- react-beautiful-dnd for drag-and-drop
- Axios for API calls
- react-hot-toast for notifications
- date-fns for date formatting
- react-icons for icons

## Project Structure

```
project-management-tool/
├── backend/
│   ├── server.js           # Main server file
│   ├── package.json
│   ├── .env                 # Environment variables
│   └── src/
│       ├── config/          # Database configuration
│       ├── controllers/     # Route controllers
│       ├── middleware/      # Auth & validation middleware
│       ├── models/          # Mongoose models
│       ├── routes/          # API routes
│       ├── utils/           # Helper functions
│       └── websocket/       # Socket.IO handlers
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── package.json
    ├── .env
    └── src/
        ├── components/      # React components
        │   ├── auth/        # Login, Register forms
        │   ├── common/      # Header, Sidebar, Modal, etc.
        │   ├── comments/    # Comment list & form
        │   ├── dashboard/   # Stats & activity feed
        │   ├── projects/    # Project board & cards
        │   └── tasks/       # Task cards & forms
        ├── context/         # React Context providers
        ├── pages/           # Page components
        ├── services/        # API service functions
        └── styles/          # CSS files
```

## Getting Started

### Prerequisites
- Node.js 18+ installed
- MongoDB installed and running (or MongoDB Atlas connection)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd project-management-tool
   ```

2. **Setup Backend**
   ```bash
   cd backend
   npm install
   ```

3. **Configure Backend Environment**
   Create or edit `.env` file in the backend folder:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/project-management
   JWT_SECRET=your_super_secret_jwt_key_change_in_production
   JWT_EXPIRE=7d
   CLIENT_URL=http://localhost:3000
   ```

4. **Setup Frontend**
   ```bash
   cd ../frontend
   npm install
   ```

5. **Configure Frontend Environment**
   The `.env` file should already exist with:
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   REACT_APP_SOCKET_URL=http://localhost:5000
   ```

### Running the Application

1. **Start MongoDB** (if using local instance)
   ```bash
   mongod
   ```

2. **Start Backend Server**
   ```bash
   cd backend
   npm run dev
   ```
   Server will start on http://localhost:5000

3. **Start Frontend Development Server**
   ```bash
   cd frontend
   npm start
   ```
   App will open on http://localhost:3000

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/password` - Change password

### Users
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/profile` - Update profile
- `GET /api/users/search` - Search users

### Projects
- `GET /api/projects` - Get all projects for user
- `POST /api/projects` - Create new project
- `GET /api/projects/:id` - Get project by ID
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project
- `POST /api/projects/:id/members` - Add member
- `DELETE /api/projects/:id/members/:userId` - Remove member

### Tasks
- `GET /api/tasks/my-tasks` - Get all tasks assigned to user
- `GET /api/tasks/project/:projectId` - Get tasks by project
- `POST /api/tasks` - Create new task
- `GET /api/tasks/:id` - Get task by ID
- `PUT /api/tasks/:id` - Update task
- `PUT /api/tasks/:id/move` - Move task between columns
- `DELETE /api/tasks/:id` - Delete task

### Comments
- `GET /api/comments/task/:taskId` - Get comments for task
- `POST /api/comments` - Add comment
- `PUT /api/comments/:id` - Update comment
- `DELETE /api/comments/:id` - Delete comment

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read

## WebSocket Events

### Client to Server
- `project:join` - Join project room
- `project:leave` - Leave project room
- `task:join` - Join task room for updates
- `task:typing` - Indicate typing in task comments

### Server to Client
- `task:created` - New task created
- `task:updated` - Task was updated
- `task:deleted` - Task was deleted
- `comment:new` - New comment added
- `user:typing` - User is typing
- `notification:new` - New notification received

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.
