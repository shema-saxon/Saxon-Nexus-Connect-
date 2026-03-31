
export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  username: string;
  password?: string;
  fullName: string;
  role: UserRole;
  isOnline: boolean;
  isApproved: boolean;
  avatar?: string;
  bio?: string;
  location?: string;
  phone?: string;
  instagram?: string;
  savedMessageIds?: string[];
}

export type MessageType = 'text' | 'image' | 'video' | 'audio' | 'file';

export interface Attachment {
  id: string;
  name: string;
  type: string;
  url: string;
  size: number;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId?: string; // If undefined, it's a broadcast message
  replyToId?: string;  // ID of the message being replied to
  content: string;
  timestamp: number;
  type: MessageType;
  attachments?: Attachment[];
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}
