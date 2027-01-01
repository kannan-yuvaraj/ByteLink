// Sample data for the ByteLink demo, kept in the visitor's own browser
// TODO: Replace with Firebase Firestore when backend is integrated

export interface MockUser {
  user_id: string;
  display_name: string;
  university?: string;
  major?: string;
  graduation_year?: string;
  skills?: string[];
}

export interface MockEvent {
  id: string;
  name: string;
  description: string;
  organizer_name: string;
  event_type: 'hackathon' | 'college_event' | 'workshop' | 'project';
  event_mode: 'online' | 'offline';
  venue?: string;
  required_skills: string[];
  team_size_min: number;
  team_size_max: number;
  start_date: string;
  end_date: string;
  registration_deadline: string;
  is_paid: boolean;
  fee_amount?: number;
  host_id: string;
  registered_users: string[];
  created_at: string;
}

export interface MockTeam {
  id: string;
  name: string;
  description: string;
  event_id: string;
  creator_id: string;
  member_ids: string[];
  desired_skills: string[];
  join_requests: string[];
  created_at: string;
}

export interface MockMessage {
  id: string;
  team_id: string;
  sender_id: string;
  sender_name: string;
  content: string;
  is_ai_assisted: boolean;
  timestamp: string;
}

export interface MockFile {
  id: string;
  team_id: string;
  file_name: string;
  uploader_id: string;
  uploader_name: string;
  is_ai_assisted: boolean;
  uploaded_at: string;
}

export interface MockReminder {
  id: string;
  user_id: string;
  team_id: string;
  text: string;
  is_done: boolean;
  created_at: string;
}

export interface MockTaskAttempt {
  id: string;
  user_id: string;
  skill: string;
  status: 'attempted';
  timestamp: string;
}

// Generate unique IDs
export const generateId = () => Math.random().toString(36).substring(2, 15);

// The visitor. One per browser, so their teams are still theirs after a refresh.
export const MY_ID = 'you';

// Everyone else is invented.
const SAMPLE_PEOPLE: Record<string, string> = {
  asha: 'Asha', dev: 'Dev', meera: 'Meera', kabir: 'Kabir', zoya: 'Zoya', rohan: 'Rohan'
};
export const memberName = (id: string) => (id === MY_ID ? 'You' : SAMPLE_PEOPLE[id] || 'Member');

interface StoredData {
  events: MockEvent[];
  teams: MockTeam[];
  messages: MockMessage[];
  files: MockFile[];
  reminders: MockReminder[];
  attempts: MockTaskAttempt[];
}

const sampleData = (): StoredData => {
  const day = (n: number, hour = 9) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    d.setHours(hour, 0, 0, 0);
    return d.toISOString();
  };
  const now = new Date().toISOString();
  const event = (id: string, name: string, description: string, more: Partial<MockEvent>): MockEvent => ({
    id, name, description, organizer_name: 'Sample College', event_type: 'hackathon', event_mode: 'online',
    required_skills: [], team_size_min: 2, team_size_max: 4, start_date: day(14), end_date: day(16, 18),
    registration_deadline: day(10, 18), is_paid: false, host_id: 'asha', registered_users: [], created_at: now, ...more
  });
  return {
    events: [
      event('campus-fix', 'Campus Fix-It Hackathon', 'Pick one annoying thing on campus and build something that fixes it in a weekend.',
        { required_skills: ['React', 'Node.js', 'UI/UX Design'], registered_users: [MY_ID, 'asha', 'dev', 'meera', 'kabir'] }),
      event('green-code', 'Green Code Challenge', 'Build a tool that helps people waste less power, water or food.',
        { organizer_name: 'Sample Eco Club', event_mode: 'offline', venue: 'Main Hall', required_skills: ['Python', 'Data Science'],
          start_date: day(25), end_date: day(26, 18), registration_deadline: day(20, 18), registered_users: ['zoya', 'rohan', 'kabir'] }),
      event('first-app', 'Your First App', 'A gentle one-day workshop. Come with a laptop, leave with a working app.',
        { organizer_name: 'Sample Coding Club', event_type: 'workshop', required_skills: ['Frontend'], team_size_min: 1, team_size_max: 2,
          start_date: day(7), end_date: day(7, 17), registration_deadline: day(5, 18), registered_users: ['rohan'] })
    ],
    teams: [
      { id: 'pixel-pirates', name: 'Pixel Pirates', description: 'An app that shows which canteen queue is shortest.', event_id: 'campus-fix',
        creator_id: MY_ID, member_ids: [MY_ID, 'asha', 'dev'], desired_skills: ['React', 'UI/UX Design'], join_requests: ['meera'], created_at: now },
      { id: 'lost-found', name: 'Lost & Found Squad', description: 'Match lost things with the people who found them.', event_id: 'campus-fix',
        creator_id: 'kabir', member_ids: ['kabir'], desired_skills: ['Node.js', 'Database'], join_requests: [], created_at: now },
      { id: 'watt-watchers', name: 'Watt Watchers', description: 'Spot classrooms with the lights left on.', event_id: 'green-code',
        creator_id: 'zoya', member_ids: ['zoya', 'rohan'], desired_skills: ['Python', 'AI/ML'], join_requests: [], created_at: now }
    ],
    messages: [
      { id: 'm1', team_id: 'pixel-pirates', sender_id: 'asha', sender_name: 'Asha', content: 'I sketched the home screen. Big numbers, one per canteen.', is_ai_assisted: false, timestamp: day(-1, 16) },
      { id: 'm2', team_id: 'pixel-pirates', sender_id: 'dev', sender_name: 'Dev', content: 'Love it. Here is a first draft of our pitch. I used AI for the wording, so please check it.', is_ai_assisted: true, timestamp: day(-1, 17) }
    ],
    files: [],
    reminders: [{ id: 'r1', user_id: MY_ID, team_id: 'pixel-pirates', text: 'Ask the canteen if we can count the queue', is_done: false, created_at: now }],
    attempts: []
  };
};

const STORAGE_KEY = 'bytelink_data';

const load = (): StoredData => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved) return { ...sampleData(), ...saved };
  } catch {
    // Unreadable or blocked storage: start from the samples.
  }
  return sampleData();
};

const { events: mockEvents, teams: mockTeams, messages: mockMessages, files: mockFiles, attempts: mockTaskAttempts, ...stored } = load();
let mockReminders = stored.reminders;

const save = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      events: mockEvents, teams: mockTeams, messages: mockMessages, files: mockFiles, reminders: mockReminders, attempts: mockTaskAttempts
    } satisfies StoredData));
  } catch {
    // Storage full or blocked: the demo still works until the page is closed.
  }
};

export const resetDemo = () => {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem('bytelink_user');
};

// Event listeners for real-time updates
type Listener = () => void;
const eventListeners: Listener[] = [];
const teamListeners: Listener[] = [];
const messageListeners: Listener[] = [];
const reminderListeners: Listener[] = [];

const notifyEventListeners = () => { save(); eventListeners.forEach(l => l()); };
const notifyTeamListeners = () => { save(); teamListeners.forEach(l => l()); };
const notifyMessageListeners = () => { save(); messageListeners.forEach(l => l()); };
const notifyReminderListeners = () => { save(); reminderListeners.forEach(l => l()); };

// === EVENT FUNCTIONS ===
export const getEvents = () => [...mockEvents];

// Copies, so React notices when something inside has changed.
const copyOf = <T>(item: T | undefined): T | null => (item ? { ...item } : null);

export const getEvent = (id: string) => copyOf(mockEvents.find(e => e.id === id));

export const createEvent = (event: Omit<MockEvent, 'id' | 'registered_users' | 'created_at'>): MockEvent => {
  // TODO: Save to Firestore 'events' collection
  const newEvent: MockEvent = {
    ...event,
    id: generateId(),
    registered_users: [],
    created_at: new Date().toISOString()
  };
  mockEvents.unshift(newEvent);
  notifyEventListeners();
  return newEvent;
};

export const registerForEvent = (eventId: string, userId: string) => {
  // TODO: Update Firestore event document's registered_users array
  const event = mockEvents.find(e => e.id === eventId);
  if (event && !event.registered_users.includes(userId)) {
    event.registered_users.push(userId);
    notifyEventListeners();
  }
};

export const unregisterFromEvent = (eventId: string, userId: string) => {
  // TODO: Update Firestore event document
  const event = mockEvents.find(e => e.id === eventId);
  if (event) {
    event.registered_users = event.registered_users.filter(id => id !== userId);
    notifyEventListeners();
  }
};

export const subscribeToEvents = (callback: (events: MockEvent[]) => void) => {
  callback(getEvents());
  const listener = () => callback(getEvents());
  eventListeners.push(listener);
  return () => {
    const idx = eventListeners.indexOf(listener);
    if (idx > -1) eventListeners.splice(idx, 1);
  };
};

// === TEAM FUNCTIONS ===
export const getTeams = () => [...mockTeams];

export const getTeam = (id: string) => copyOf(mockTeams.find(t => t.id === id));

export const getTeamsByEvent = (eventId: string) => mockTeams.filter(t => t.event_id === eventId);

export const getTeamsByUser = (userId: string) => mockTeams.filter(t => t.member_ids.includes(userId));

export const createTeam = (team: Omit<MockTeam, 'id' | 'join_requests' | 'created_at'>): MockTeam => {
  // TODO: Save to Firestore 'teams' collection
  const newTeam: MockTeam = {
    ...team,
    id: generateId(),
    join_requests: [],
    created_at: new Date().toISOString()
  };
  mockTeams.push(newTeam);
  notifyTeamListeners();
  return newTeam;
};

export const requestToJoinTeam = (teamId: string, userId: string) => {
  // TODO: Update Firestore team document's join_requests array
  const team = mockTeams.find(t => t.id === teamId);
  if (team && !team.join_requests.includes(userId) && !team.member_ids.includes(userId)) {
    team.join_requests.push(userId);
    notifyTeamListeners();
    if (team.creator_id !== MY_ID) setTimeout(() => welcome(team), 2000);
  }
};

// Sample teams have nobody behind them to say yes, so they always do.
const welcome = (team: MockTeam) => {
  if (!team.join_requests.includes(MY_ID)) return;
  acceptJoinRequest(team.id, MY_ID);
  sendMessage({ team_id: team.id, sender_id: team.creator_id, sender_name: memberName(team.creator_id), content: 'Welcome to the team! What would you like to work on?', is_ai_assisted: false });
};

export const acceptJoinRequest = (teamId: string, userId: string) => {
  // TODO: Update Firestore team document
  const team = mockTeams.find(t => t.id === teamId);
  if (team) {
    team.join_requests = team.join_requests.filter(id => id !== userId);
    if (!team.member_ids.includes(userId)) {
      team.member_ids.push(userId);
    }
    notifyTeamListeners();
  }
};

export const rejectJoinRequest = (teamId: string, userId: string) => {
  // TODO: Update Firestore team document
  const team = mockTeams.find(t => t.id === teamId);
  if (team) {
    team.join_requests = team.join_requests.filter(id => id !== userId);
    notifyTeamListeners();
  }
};

export const subscribeToTeams = (callback: (teams: MockTeam[]) => void) => {
  callback(getTeams());
  const listener = () => callback(getTeams());
  teamListeners.push(listener);
  return () => {
    const idx = teamListeners.indexOf(listener);
    if (idx > -1) teamListeners.splice(idx, 1);
  };
};

// === MESSAGE FUNCTIONS ===
export const getMessagesByTeam = (teamId: string) => 
  mockMessages.filter(m => m.team_id === teamId).sort((a, b) => 
    new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

export const sendMessage = (message: Omit<MockMessage, 'id' | 'timestamp'>): MockMessage => {
  // TODO: Save to Firestore 'team_messages' collection with real-time listener
  const newMessage: MockMessage = {
    ...message,
    id: generateId(),
    timestamp: new Date().toISOString()
  };
  mockMessages.push(newMessage);
  notifyMessageListeners();
  return newMessage;
};

export const subscribeToMessages = (teamId: string, callback: (messages: MockMessage[]) => void) => {
  callback(getMessagesByTeam(teamId));
  const listener = () => callback(getMessagesByTeam(teamId));
  messageListeners.push(listener);
  return () => {
    const idx = messageListeners.indexOf(listener);
    if (idx > -1) messageListeners.splice(idx, 1);
  };
};

// === FILE FUNCTIONS ===
export const getFilesByTeam = (teamId: string) => mockFiles.filter(f => f.team_id === teamId);

export const uploadFile = (file: Omit<MockFile, 'id' | 'uploaded_at'>): MockFile => {
  // TODO: Upload to Firebase Storage, save metadata to Firestore
  const newFile: MockFile = {
    ...file,
    id: generateId(),
    uploaded_at: new Date().toISOString()
  };
  mockFiles.push(newFile);
  save();
  return newFile;
};

// === REMINDER FUNCTIONS ===
export const getRemindersByUserAndTeam = (userId: string, teamId: string) => 
  mockReminders.filter(r => r.user_id === userId && r.team_id === teamId);

export const addReminder = (reminder: Omit<MockReminder, 'id' | 'is_done' | 'created_at'>): MockReminder => {
  // TODO: Save to Firestore 'reminders' collection (private per user)
  const newReminder: MockReminder = {
    ...reminder,
    id: generateId(),
    is_done: false,
    created_at: new Date().toISOString()
  };
  mockReminders.push(newReminder);
  notifyReminderListeners();
  return newReminder;
};

export const toggleReminder = (reminderId: string) => {
  // TODO: Update Firestore reminder document
  const reminder = mockReminders.find(r => r.id === reminderId);
  if (reminder) {
    reminder.is_done = !reminder.is_done;
    notifyReminderListeners();
  }
};

export const deleteReminder = (reminderId: string) => {
  // TODO: Delete from Firestore
  mockReminders = mockReminders.filter(r => r.id !== reminderId);
  notifyReminderListeners();
};

export const subscribeToReminders = (userId: string, teamId: string, callback: (reminders: MockReminder[]) => void) => {
  callback(getRemindersByUserAndTeam(userId, teamId));
  const listener = () => callback(getRemindersByUserAndTeam(userId, teamId));
  reminderListeners.push(listener);
  return () => {
    const idx = reminderListeners.indexOf(listener);
    if (idx > -1) reminderListeners.splice(idx, 1);
  };
};

// === TASK ATTEMPT FUNCTIONS ===
export const getTaskAttemptsByUser = (userId: string) => 
  mockTaskAttempts.filter(t => t.user_id === userId);

export const createTaskAttempt = (attempt: Omit<MockTaskAttempt, 'id' | 'timestamp'>): MockTaskAttempt => {
  // TODO: Save to Firestore 'task_attempts' collection
  const newAttempt: MockTaskAttempt = {
    ...attempt,
    id: generateId(),
    timestamp: new Date().toISOString()
  };
  mockTaskAttempts.push(newAttempt);
  save();
  return newAttempt;
};

// The page may have been closed before a sample team replied.
mockTeams.filter(t => t.creator_id !== MY_ID).forEach(welcome);
