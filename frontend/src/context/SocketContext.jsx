import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import authService from '../services/authService';

const SocketContext = createContext(null);

export const useSocket = () => {
  const context = useContext(SocketContext);
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      const token = authService.getToken();
      
      const newSocket = io('http://localhost:5000', {
        auth: { token },
        transports: ['websocket', 'polling']
      });

      newSocket.on('connect', () => {
        console.log('Socket connected');
        setConnected(true);
      });

      newSocket.on('disconnect', () => {
        console.log('Socket disconnected');
        setConnected(false);
      });

      newSocket.on('connect_error', (error) => {
        console.error('Socket connection error:', error.message);
        setConnected(false);
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
        setSocket(null);
        setConnected(false);
      };
    } else {
      if (socket) {
        socket.close();
        setSocket(null);
        setConnected(false);
      }
    }
  }, [user]);

  const joinProject = (projectId) => {
    if (socket && connected) {
      socket.emit('project:join', projectId);
    }
  };

  const leaveProject = (projectId) => {
    if (socket && connected) {
      socket.emit('project:leave', projectId);
    }
  };

  const joinTask = (taskId) => {
    if (socket && connected) {
      socket.emit('task:join', taskId);
    }
  };

  const leaveTask = (taskId) => {
    if (socket && connected) {
      socket.emit('task:leave', taskId);
    }
  };

  const emitTyping = (taskId, isTyping) => {
    if (socket && connected) {
      socket.emit('comment:typing', { taskId, isTyping });
    }
  };

  const value = {
    socket,
    connected,
    joinProject,
    leaveProject,
    joinTask,
    leaveTask,
    emitTyping
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export default SocketContext;
