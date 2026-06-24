export type Role = 'Manager' | 'Team Member';
export type Status = 'Todo' | 'In Progress' | 'Review' | 'Done';
export type Priority = 'Low' | 'Medium' | 'High';

export type Task = {
  id: number;
  title: string;
  code: string;
  project: string;
  status: Status;
  priority: Priority;
  owner: string;
  dueDate: string;
};

export type TimeRow = {
  id: number;
  project: string;
  task: string;
  code: string;
  hours: number[];
};

export type Member = {
  name: string;
  role: string;
  hours: number;
  capacity: number;
  accent: string;
};

export type Project = {
  name: string;
  progress: number;
  logged: number;
  budget: number;
  color: string;
};

export type WorkspaceSettings = {
  role: Role;
  workspaceName: string;
  oauthProvider: string;
};

const db: {
  user: { name: string; email: string; initials: string };
  settings: WorkspaceSettings;
  members: Member[];
  projects: Project[];
  tasks: Task[];
  timeRows: TimeRow[];
} = {
  user: { name: 'Arjun Mehta', email: 'arjun.mehta@gmail.com', initials: 'AM' },
  settings: {
    role: 'Manager',
    workspaceName: 'TeamFlow Engineering',
    oauthProvider: 'Google OAuth via Auth.js / NextAuth'
  },
  members: [
    { name: 'Arjun Mehta', role: 'Manager', hours: 32.5, capacity: 40, accent: '#0f8b6f' },
    { name: 'Neha Sharma', role: 'Developer', hours: 28, capacity: 40, accent: '#0f8b6f' },
    { name: 'Rohan Das', role: 'Developer', hours: 24, capacity: 40, accent: '#3973f7' },
    { name: 'Priya Nair', role: 'UI/UX Designer', hours: 20, capacity: 40, accent: '#3973f7' },
    { name: 'Karan Verma', role: 'QA Engineer', hours: 18, capacity: 40, accent: '#e49a13' },
    { name: 'Meera Iyer', role: 'DevOps Engineer', hours: 14, capacity: 40, accent: '#e49a13' }
  ],
  projects: [
    { name: 'Velocity CRM', progress: 68, logged: 342.5, budget: 500, color: '#0f8b6f' },
    { name: 'ShopEase', progress: 52, logged: 276, budget: 600, color: '#18a058' },
    { name: 'DataDash Analytics', progress: 85, logged: 198, budget: 400, color: '#7857d6' },
    { name: 'Nimbus Cloud', progress: 33, logged: 121.5, budget: 300, color: '#3973f7' },
    { name: 'SwiftMobile', progress: 10, logged: 18, budget: 200, color: '#f47b20' }
  ],
  tasks: [
    {
      id: 1,
      title: 'UI design system',
      code: 'CRM-108',
      project: 'Velocity CRM',
      status: 'In Progress',
      priority: 'High',
      owner: 'Priya Nair',
      dueDate: 'May 20'
    },
    {
      id: 2,
      title: 'Dashboard performance',
      code: 'CRM-113',
      project: 'Velocity CRM',
      status: 'In Progress',
      priority: 'Medium',
      owner: 'Neha Sharma',
      dueDate: 'May 22'
    },
    {
      id: 3,
      title: 'API error handling',
      code: 'SE-204',
      project: 'ShopEase',
      status: 'Review',
      priority: 'High',
      owner: 'Rohan Das',
      dueDate: 'May 19'
    },
    {
      id: 4,
      title: 'Security audit report',
      code: 'NC-402',
      project: 'Nimbus Cloud',
      status: 'In Progress',
      priority: 'High',
      owner: 'Karan Verma',
      dueDate: 'May 21'
    },
    {
      id: 5,
      title: 'Data export feature',
      code: 'DA-314',
      project: 'DataDash Analytics',
      status: 'Review',
      priority: 'Medium',
      owner: 'Arjun Mehta',
      dueDate: 'May 23'
    }
  ],
  timeRows: [
    { id: 1, project: 'Velocity CRM', task: 'UI design system', code: 'CRM-108', hours: [6, 6.5, 5, 6, 4.5, 0, 0] },
    { id: 2, project: 'Velocity CRM', task: 'Dashboard performance', code: 'CRM-113', hours: [2, 2.5, 2, 2, 1.5, 0, 0] },
    { id: 3, project: 'ShopEase', task: 'API integration', code: 'SE-204', hours: [3, 3, 4, 3.5, 2.5, 0, 0] },
    { id: 4, project: 'DataDash Analytics', task: 'Data export feature', code: 'DA-314', hours: [2, 2, 2, 2, 2, 0, 0] },
    { id: 5, project: 'Nimbus Cloud', task: 'Security audit', code: 'NC-402', hours: [1.5, 1.5, 2, 1, 1, 0, 0] },
    { id: 6, project: 'Internal', task: 'Meetings & Admin', code: 'OPS-001', hours: [1, 1, 1, 1, 1, 0, 0] }
  ]
};

export function getSnapshot() {
  return structuredClone(db);
}

export function updateTask(id: number, status: Status) {
  db.tasks = db.tasks.map((task) => (task.id === id ? { ...task, status } : task));
  return getSnapshot();
}

export function addTimeRow() {
  const nextId = Math.max(...db.timeRows.map((row) => row.id)) + 1;
  db.timeRows.push({
    id: nextId,
    project: 'Velocity CRM',
    task: 'New task entry',
    code: `TF-${String(nextId).padStart(3, '0')}`,
    hours: [0, 0, 0, 0, 0, 0, 0]
  });
  return getSnapshot();
}

export function updateTimeRow(id: number, patch: Partial<Pick<TimeRow, 'project' | 'task' | 'code' | 'hours'>>) {
  db.timeRows = db.timeRows.map((row) => (row.id === id ? { ...row, ...patch } : row));
  return getSnapshot();
}

export function updateSettings(patch: Partial<WorkspaceSettings>) {
  db.settings = { ...db.settings, ...patch };
  return getSnapshot();
}
