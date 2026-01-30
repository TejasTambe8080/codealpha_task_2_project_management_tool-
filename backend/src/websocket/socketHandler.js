const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

let io;

const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: 'http://localhost:3000',
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  // Authentication middleware for Socket.IO
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication required'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      
      if (!user) {
        return next(new Error('User not found'));
      }

      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.user.name} (${socket.user._id})`);

    // Join user's personal room for notifications
    socket.join(`user:${socket.user._id}`);

    // Join project rooms
    socket.on('project:join', (projectId) => {
      socket.join(`project:${projectId}`);
      console.log(`${socket.user.name} joined project: ${projectId}`);
    });

    socket.on('project:leave', (projectId) => {
      socket.leave(`project:${projectId}`);
      console.log(`${socket.user.name} left project: ${projectId}`);
    });

    // Join task room for real-time comments
    socket.on('task:join', (taskId) => {
      socket.join(`task:${taskId}`);
      console.log(`${socket.user.name} joined task: ${taskId}`);
    });

    socket.on('task:leave', (taskId) => {
      socket.leave(`task:${taskId}`);
      console.log(`${socket.user.name} left task: ${taskId}`);
    });

    // Typing indicators for comments
    socket.on('comment:typing', ({ taskId, isTyping }) => {
      socket.to(`task:${taskId}`).emit('comment:userTyping', {
        user: {
          _id: socket.user._id,
          name: socket.user.name
        },
        isTyping
      });
    });

    // User presence in project
    socket.on('project:presence', (projectId) => {
      socket.to(`project:${projectId}`).emit('user:online', {
        userId: socket.user._id,
        name: socket.user.name,
        avatar: socket.user.avatar
      });
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user.name}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.IO not initialized');
  }
  return io;
};

module.exports = { initializeSocket, getIO };
