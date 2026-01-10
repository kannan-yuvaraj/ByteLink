export enum EventType {
  CODE_COMMIT = 'CODE_COMMIT',
  DEBUGGING = 'DEBUGGING',
  CODE_REVIEW = 'CODE_REVIEW',
  PLANNING = 'PLANNING',
  AI_ASSISTANCE = 'AI_ASSISTANCE',
  DOCUMENTATION = 'DOCUMENTATION',
  EVENT_JOIN = 'EVENT_JOIN',
  TEAM_CREATE = 'TEAM_CREATE',
  TEAM_JOIN = 'TEAM_JOIN',
  PEER_CONFIRMATION = 'PEER_CONFIRMATION',
  MICRO_TASK = 'MICRO_TASK',
  SKILL_VERIFICATION = 'SKILL_VERIFICATION',
}

export interface ActivityEvent {
  id: string;
  userId: string;
  projectId?: string;
  eventId?: string;
  type: EventType;
  description: string;
  timestamp: string;
  usedAI: boolean;
  aiExplanation?: string;
}

export interface User {
  uid: string;
  name: string;
  role:string;
  avatarUrl: string;
  skills?: string[];
  verifiedSkills?: string[];
}

export interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  avatarUrl: string;
  text: string;
  timestamp: string;
}

export interface SharedContent {
  id: string;
  title: string;
  type: 'link' | 'file';
  url?: string;
  fileName?: string;
  addedBy: string;
}

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  members: User[];
  events: ActivityEvent[];
  chat: ChatMessage[];
  sharedContent: SharedContent[];
  todos: Todo[];
}

export interface Team {
  id: string;
  name: string;
  description: string;
  createdBy: string;
  members: User[];
  requiredSkillDomains: string[];
}

export enum EventStatus {
  OPEN = 'Open',
  CLOSED = 'Closed',
  IN_PROGRESS = 'In Progress'
}

export enum EventMode {
  ONLINE = 'Online',
  OFFLINE = 'Offline',
}

export enum TicketType {
  FREE = 'Free',
  PAID = 'Paid',
}

export interface HackathonEvent {
  id: string;
  title: string;
  description: string;
  organizerName: string;
  category: string;
  mode: EventMode;
  location: string;
  ticketType: TicketType;
  startDate: string;
  endDate: string;
  createdBy: string;
  status: EventStatus;
  minTeamSize: number;
  maxTeamSize: number;
  allowAI: boolean;
  skillDomains: string[];
  teams: Team[];
  participants: string[];
  activityLog: ActivityEvent[];
}

export interface MirrorInsight {
  id: string;
  generatedAt: string;
  text: string;
  dataPointsUsed: number;
  confidence: 'High' | 'Medium' | 'Low';
}

export interface GrowthNarrative {
  generatedAt: string;
  text: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  isImportant: boolean;
  isRead: boolean;
  link?: string;
}