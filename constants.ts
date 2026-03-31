
import { User, Message } from './types';

export const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'password123'
};

export const INITIAL_USERS: User[] = [
  {
    id: 'admin-id',
    username: 'admin',
    password: 'password123',
    fullName: 'System Administrator',
    role: 'admin',
    isOnline: true,
    isApproved: true,
    avatar: 'https://picsum.photos/seed/admin/100'
  },
  {
    id: 'user-1',
    username: 'john_doe',
    password: 'password123',
    fullName: 'John Doe',
    role: 'user',
    isOnline: false,
    isApproved: true,
    avatar: 'https://picsum.photos/seed/john/100'
  }
];

export const INITIAL_MESSAGES: Message[] = [
  {
    id: 'm1',
    senderId: 'admin-id',
    content: 'Welcome to the Nexus Connect group!',
    timestamp: Date.now() - 3600000,
    type: 'text'
  }
];
