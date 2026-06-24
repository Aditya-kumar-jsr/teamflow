'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock3,
  ClipboardCheck,
  FolderKanban,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Save,
  Settings,
  Users,
  X
} from 'lucide-react';

type Role = 'Manager' | 'Team Member';
type Status = 'Todo' | 'In Progress' | 'Review' | 'Done';
type Priority = 'Low' | 'Medium' | 'High';

type Task = {
  id: number;
  title: string;
  code: string;
  project: string;
  status: Status;
  priority: Priority;
  owner: string;
  dueDate: string;
};

type TimeRow = {
  id: number;
  project: string;
  task: string;
  code: string;
  hours: number[];
};

type Member = {
  name: string;
  role: string;
  hours: number;
  capacity: number;
  accent: string;
};

type Project = {
  name: string;
  progress: number;
  logged: number;
  budget: number;
  color: string;
};

type Snapshot = {
  user: { name: string; email: string; initials: string };
  settings: { role: Role; workspaceName: string; oauthProvider: string };
  members: Member[];
  projects: Project[];
  tasks: Task[];
  timeRows: TimeRow[];
};

type ProjectFilter = 'All Projects' | 'Active Projects' | 'At Risk';
type WeekLabel = 'This Week' | 'Next Week';

const navDescriptions: Record<string, string> = {
  Dashboard: 'Timesheets, workload, and project insights',
  Projects: 'Project health, budgets, and delivery progress',
  Tasks: 'Track assignments, status, priority, and due dates',
  Timesheet: 'Log weekly hours against project tasks',
  Team: 'Review member capacity and workload distribution',
  Reports: 'Compare progress, budget hours, and utilization',
  Settings: 'Workspace preferences and OAuth access controls'
};

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const dates = ['May 12', 'May 13', 'May 14', 'May 15', 'May 16', 'May 17', 'May 18'];
const nextDates = ['May 19', 'May 20', 'May 21', 'May 22', 'May 23', 'May 24', 'May 25'];

function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2);
}

function formatHours(value: number) {
  return `${value.toFixed(1)}h`;
}

export default function Home() {
  const [signedIn, setSignedIn] = useState(false);
  const [role, setRole] = useState<Role>('Manager');
  const [activeNav, setActiveNav] = useState('Dashboard');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [timeRows, setTimeRows] = useState<TimeRow[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [user, setUser] = useState({ name: 'Arjun Mehta', email: 'arjun.mehta@gmail.com', initials: 'AM' });
  const [statusFilter, setStatusFilter] = useState<Status | 'All'>('All');
  const [projectFilter, setProjectFilter] = useState<ProjectFilter>('All Projects');
  const [weekLabel, setWeekLabel] = useState<WeekLabel>('This Week');
  const [saved, setSaved] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [workspaceName, setWorkspaceName] = useState('TeamFlow Engineering');
  const [oauthProvider, setOauthProvider] = useState('Google OAuth via Auth.js / NextAuth');

  useEffect(() => {
    if (window.location.search.includes('demo=dashboard')) {
      void demoLogin();
    }
  }, []);

  function applySnapshot(snapshot: Snapshot) {
    setUser(snapshot.user);
    setRole(snapshot.settings.role);
    setWorkspaceName(snapshot.settings.workspaceName);
    setOauthProvider(snapshot.settings.oauthProvider);
    setMembers(snapshot.members);
    setProjects(snapshot.projects);
    setTasks(snapshot.tasks);
    setTimeRows(snapshot.timeRows);
    setSignedIn(true);
  }

  async function requestSnapshot(path: string, init?: RequestInit) {
    const response = await fetch(path, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...init?.headers
      }
    });
    if (!response.ok) throw new Error(`Request failed: ${response.status}`);
    const snapshot = (await response.json()) as Snapshot;
    applySnapshot(snapshot);
    return snapshot;
  }

  async function demoLogin() {
    await requestSnapshot('/api/auth/demo-login', { method: 'POST' });
  }

  const totalLogged = useMemo(
    () => timeRows.reduce((sum, row) => sum + row.hours.reduce((rowSum, value) => rowSum + value, 0), 0),
    [timeRows]
  );

  const filteredTasks = useMemo(
    () => tasks.filter((task) => statusFilter === 'All' || task.status === statusFilter),
    [tasks, statusFilter]
  );

  const overdueTasks = tasks.filter((task) => task.status !== 'Done' && task.priority === 'High').length;
  const activeProjectCount = projects.filter((project) => project.progress >= 50).length;

  async function updateHour(rowId: number, index: number, value: string) {
    const nextValue = Number(value);
    if (Number.isNaN(nextValue) || nextValue < 0 || nextValue > 24) return;
    setSaved(false);
    const nextRows = timeRows.map((row) =>
      row.id === rowId
        ? {
            ...row,
            hours: row.hours.map((hour, hourIndex) => (hourIndex === index ? nextValue : hour))
          }
        : row
    );
    setTimeRows(nextRows);
    const row = nextRows.find((item) => item.id === rowId);
    if (row) {
      await requestSnapshot(`/api/timesheets/${rowId}`, {
        method: 'PATCH',
        body: JSON.stringify({ hours: row.hours })
      });
      setSaved(false);
    }
  }

  async function addTimesheetRow() {
    setSaved(false);
    await requestSnapshot('/api/timesheets', { method: 'POST' });
    setSaved(false);
  }

  async function updateTimeRow(rowId: number, field: 'project' | 'task' | 'code', value: string) {
    setSaved(false);
    setTimeRows((rows) =>
      rows.map((row) => (row.id === rowId ? { ...row, [field]: value } : row))
    );
    await requestSnapshot(`/api/timesheets/${rowId}`, {
      method: 'PATCH',
      body: JSON.stringify({ [field]: value })
    });
    setSaved(false);
  }

  async function changeTaskStatus(taskId: number, status: Status) {
    setTasks((items) => items.map((task) => (task.id === taskId ? { ...task, status } : task)));
    await requestSnapshot(`/api/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
  }

  async function updateSettings(patch: Partial<Snapshot['settings']>) {
    if (patch.role) setRole(patch.role);
    if (patch.workspaceName !== undefined) setWorkspaceName(patch.workspaceName);
    if (patch.oauthProvider !== undefined) setOauthProvider(patch.oauthProvider);
    await requestSnapshot('/api/settings', {
      method: 'PATCH',
      body: JSON.stringify(patch)
    });
  }

  if (!signedIn) {
    return (
      <main className="authShell">
        <section className="authPanel">
          <div className="brandMark">TF</div>
          <p className="eyebrow">OAuth-only workspace</p>
          <h1>Run projects, tasks, and timesheets from one dashboard.</h1>
          <p className="authCopy">
            TeamFlow gives small teams a clean way to track delivery progress, log hours, and review workload without
            managing passwords.
          </p>
          <button className="googleButton" onClick={() => void demoLogin()}>
            <span className="googleGlyph">G</span>
            Continue with Google
          </button>
          <div className="roleChoice" aria-label="Choose demo role">
            <button className={role === 'Manager' ? 'selected' : ''} onClick={() => setRole('Manager')}>
              Manager demo
            </button>
            <button className={role === 'Team Member' ? 'selected' : ''} onClick={() => setRole('Team Member')}>
              Team member demo
            </button>
          </div>
          <p className="authNote">Demo OAuth flow. No email/password credentials are stored.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="appShell">
      <aside className={`sidebar ${mobileNavOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brandIcon">TF</div>
          <span>TeamFlow</span>
        </div>
        <nav>
          {[
            ['Dashboard', LayoutDashboard],
            ['Projects', FolderKanban],
            ['Tasks', ClipboardCheck],
            ['Timesheet', Clock3],
            ['Team', Users],
            ['Reports', BarChart3],
            ['Settings', Settings]
          ].map(([label, Icon]) => (
            <button
              key={label as string}
              className={activeNav === label ? 'navItem active' : 'navItem'}
              onClick={() => {
                setActiveNav(label as string);
                setMobileNavOpen(false);
              }}
            >
              <Icon size={20} />
              {label as string}
            </button>
          ))}
        </nav>
        <div className="sidebarFooter">
          <button className="navItem" onClick={() => setHelpOpen((open) => !open)}>
            <HelpCircle size={20} />
            Help
          </button>
          <button className="navItem" onClick={() => setSignedIn(false)}>
            <LogOut size={20} />
            Sign out
          </button>
        </div>
      </aside>

      <section className="content">
        <header className="topbar">
          <button className="mobileMenu" onClick={() => setMobileNavOpen(true)} aria-label="Open navigation">
            <Menu size={22} />
          </button>
          <div>
            <h1>{activeNav}</h1>
            <p>{navDescriptions[activeNav]}</p>
          </div>
          <div className="topbarActions">
            <label className="rolePicker">
              <span>Role:</span>
              <select value={role} onChange={(event) => void updateSettings({ role: event.target.value as Role })}>
                <option>Manager</option>
                <option>Team Member</option>
              </select>
            </label>
            <button className="iconButton" aria-label="Help" onClick={() => setHelpOpen((open) => !open)}>
              <HelpCircle size={20} />
            </button>
            <button className="iconButton withBadge" aria-label="Notifications" onClick={() => setNotificationsOpen((open) => !open)}>
              <Bell size={20} />
              {!notificationsOpen && <span>3</span>}
            </button>
            <button className="profile" onClick={() => setProfileOpen((open) => !open)}>
              <div className="avatar">{user.initials}</div>
              <div>
                <strong>{user.name}</strong>
                <small>{user.email}</small>
              </div>
              <ChevronDown size={18} />
            </button>
          </div>
          {notificationsOpen && (
            <div className="popover notificationsPopover">
              <strong>Notifications</strong>
              <p>3 overdue high-priority tasks need review.</p>
              <p>Neha Sharma submitted 28.0h this week.</p>
              <p>Nimbus Cloud is flagged as at risk.</p>
            </div>
          )}
          {helpOpen && (
            <div className="popover helpPopover">
              <strong>Demo guide</strong>
              <p>Edit timesheet rows, change task status, filter project reports, and switch roles from the header.</p>
            </div>
          )}
          {profileOpen && (
            <div className="popover profilePopover">
              <strong>{user.name}</strong>
              <p>{role} access enabled</p>
              <button onClick={() => setSignedIn(false)}>Sign out</button>
            </div>
          )}
        </header>

        <section className="dashboard">
          {activeNav === 'Dashboard' && (
            <>
              <MetricGrid totalLogged={totalLogged} overdueTasks={overdueTasks} activeProjectCount={activeProjectCount} />
              <section className="mainGrid">
                <TimesheetPanel
                  timeRows={timeRows}
                  saved={saved}
                  totalLogged={totalLogged}
                  weekLabel={weekLabel}
                  setWeekLabel={setWeekLabel}
                  updateHour={updateHour}
                  updateTimeRow={updateTimeRow}
                  addTimesheetRow={addTimesheetRow}
                  saveTimesheet={() => setSaved(true)}
                />
                <WorkloadPanel members={members} role={role} weekLabel={weekLabel} setWeekLabel={setWeekLabel} />
              </section>
              <section className="bottomGrid">
                <TasksPanel
                  tasks={filteredTasks}
                  statusFilter={statusFilter}
                  setStatusFilter={setStatusFilter}
                  changeTaskStatus={changeTaskStatus}
                />
                <ProjectsPanel projects={projects} projectFilter={projectFilter} setProjectFilter={setProjectFilter} />
              </section>
            </>
          )}

          {activeNav === 'Projects' && (
            <section className="singleGrid">
              <ProjectsPanel expanded projects={projects} projectFilter={projectFilter} setProjectFilter={setProjectFilter} />
            </section>
          )}

          {activeNav === 'Tasks' && (
            <section className="singleGrid">
              <TasksPanel
                tasks={filteredTasks}
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
                changeTaskStatus={changeTaskStatus}
              />
            </section>
          )}

          {activeNav === 'Timesheet' && (
            <section className="singleGrid">
              <TimesheetPanel
                timeRows={timeRows}
                saved={saved}
                totalLogged={totalLogged}
                weekLabel={weekLabel}
                setWeekLabel={setWeekLabel}
                updateHour={updateHour}
                updateTimeRow={updateTimeRow}
                addTimesheetRow={addTimesheetRow}
                saveTimesheet={() => setSaved(true)}
              />
            </section>
          )}

          {activeNav === 'Team' && (
            <section className="singleGrid">
              <WorkloadPanel members={members} role={role} weekLabel={weekLabel} setWeekLabel={setWeekLabel} expanded />
            </section>
          )}

          {activeNav === 'Reports' && (
            <>
              <MetricGrid totalLogged={totalLogged} overdueTasks={overdueTasks} activeProjectCount={activeProjectCount} />
              <section className="singleGrid">
                <ProjectsPanel expanded projects={projects} projectFilter={projectFilter} setProjectFilter={setProjectFilter} />
              </section>
            </>
          )}

          {activeNav === 'Settings' && (
            <SettingsPanel
              role={role}
              setRole={(nextRole) => void updateSettings({ role: nextRole })}
              workspaceName={workspaceName}
              setWorkspaceName={(name) => void updateSettings({ workspaceName: name })}
              oauthProvider={oauthProvider}
              setOauthProvider={(provider) => void updateSettings({ oauthProvider: provider })}
            />
          )}
        </section>
      </section>

      {mobileNavOpen && <button className="scrim" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} />}
      {mobileNavOpen && (
        <button className="closeNav" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)}>
          <X size={18} />
        </button>
      )}
    </main>
  );
}

function Metric({
  icon,
  label,
  value,
  delta,
  tone
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  delta: string;
  tone: 'good' | 'bad';
}) {
  return (
    <article className="metricCard">
      <div className={`metricIcon ${tone}`}>{icon}</div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
        <p>
          vs last week <b className={tone}>{tone === 'good' ? '+' : '-'} {delta}</b>
        </p>
      </div>
    </article>
  );
}

function MetricGrid({
  totalLogged,
  overdueTasks,
  activeProjectCount
}: {
  totalLogged: number;
  overdueTasks: number;
  activeProjectCount: number;
}) {
  return (
    <section className="metricGrid">
      <Metric icon={<Clock3 />} label="Total Logged Hours" value={formatHours(totalLogged)} delta="10.2%" tone="good" />
      <Metric icon={<BriefcaseBusiness />} label="Billable Hours" value={formatHours(totalLogged - 34)} delta="6.4%" tone="good" />
      <Metric icon={<AlertTriangle />} label="Overdue Tasks" value={String(overdueTasks)} delta="50%" tone="bad" />
      <Metric icon={<Users />} label="Active Projects" value={String(activeProjectCount)} delta="16.7%" tone="good" />
    </section>
  );
}

function TimesheetPanel({
  timeRows,
  saved,
  totalLogged,
  weekLabel,
  setWeekLabel,
  updateHour,
  updateTimeRow,
  addTimesheetRow,
  saveTimesheet
}: {
  timeRows: TimeRow[];
  saved: boolean;
  totalLogged: number;
  weekLabel: WeekLabel;
  setWeekLabel: (week: WeekLabel) => void;
  updateHour: (rowId: number, index: number, value: string) => void;
  updateTimeRow: (rowId: number, field: 'project' | 'task' | 'code', value: string) => void;
  addTimesheetRow: () => void;
  saveTimesheet: () => void;
}) {
  const visibleDates = weekLabel === 'This Week' ? dates : nextDates;
  const dateRange = weekLabel === 'This Week' ? 'May 12 - May 18, 2025' : 'May 19 - May 25, 2025';

  return (
    <section className="panel timesheetPanel">
      <div className="panelHeader">
        <div>
          <h2>Weekly Timesheet</h2>
          <p>{dateRange}</p>
        </div>
        <div className="panelActions">
          <button
            className="softButton"
            onClick={() => setWeekLabel(weekLabel === 'This Week' ? 'Next Week' : 'This Week')}
          >
            <CalendarDays size={16} />
            {weekLabel}
          </button>
          <button className="primaryButton" onClick={saveTimesheet}>
            <Save size={16} />
            Save
          </button>
        </div>
      </div>
      <div className="tableScroller">
        <table className="timesheetTable">
          <thead>
            <tr>
              <th>Project</th>
              <th>Task / Activity</th>
              {days.map((day, index) => (
                <th key={day}>
                  {day}
                  <span>{visibleDates[index]}</span>
                </th>
              ))}
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {timeRows.map((row) => (
              <tr key={row.id}>
                <td>
                  <input
                    aria-label={`Project for ${row.task}`}
                    className="textCellInput"
                    value={row.project}
                    onChange={(event) => updateTimeRow(row.id, 'project', event.target.value)}
                  />
                </td>
                <td>
                  <input
                    aria-label={`Task for ${row.project}`}
                    className="textCellInput strongInput"
                    value={row.task}
                    onChange={(event) => updateTimeRow(row.id, 'task', event.target.value)}
                  />
                  <input
                    aria-label={`Task code for ${row.task}`}
                    className="textCellInput codeInput"
                    value={row.code}
                    onChange={(event) => updateTimeRow(row.id, 'code', event.target.value)}
                  />
                </td>
                {row.hours.map((hour, index) => (
                  <td key={`${row.id}-${days[index]}`}>
                    <input
                      aria-label={`${row.task} ${days[index]} hours`}
                      type="number"
                      min="0"
                      max="24"
                      step="0.5"
                      value={hour}
                      onChange={(event) => updateHour(row.id, index, event.target.value)}
                    />
                  </td>
                ))}
                <td className="strongCell">{row.hours.reduce((sum, value) => sum + value, 0).toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="tableFooter">
        <button className="outlineButton" onClick={addTimesheetRow}>
          <Plus size={16} />
          Add Row
        </button>
        <span className={saved ? 'savedState' : 'unsavedState'}>
          <CheckCircle2 size={16} />
          {saved ? 'Saved' : 'Unsaved changes'}
        </span>
        <strong>Total Logged: {formatHours(totalLogged)}</strong>
      </div>
    </section>
  );
}

function WorkloadPanel({
  members,
  role,
  weekLabel,
  setWeekLabel,
  expanded = false
}: {
  members: Member[];
  role: Role;
  weekLabel: WeekLabel;
  setWeekLabel: (week: WeekLabel) => void;
  expanded?: boolean;
}) {
  return (
    <section className={`panel workloadPanel ${expanded ? 'expandedPanel' : ''}`}>
      <div className="panelHeader">
        <div>
          <h2>Team Workload</h2>
          <p>{role === 'Manager' ? 'Logged capacity by member' : 'Your team capacity'}</p>
        </div>
        <button
          className="softButton"
          onClick={() => setWeekLabel(weekLabel === 'This Week' ? 'Next Week' : 'This Week')}
        >
          {weekLabel}
        </button>
      </div>
      <div className="workloadList">
        {members.map((member) => {
          const displayedHours = weekLabel === 'This Week' ? member.hours : Math.max(member.hours - 3, 8);
          const utilization = Math.round((displayedHours / member.capacity) * 100);
          return (
            <article key={member.name} className="workloadRow">
              <div className="person">
                <div className="miniAvatar">{initials(member.name)}</div>
                <div>
                  <strong>{member.name}</strong>
                  <small>{member.role}</small>
                </div>
              </div>
              <div className="barBlock">
                <span>
                  {displayedHours.toFixed(1)} / {member.capacity}h
                </span>
                <div className="bar">
                  <div style={{ width: `${utilization}%`, background: member.accent }} />
                </div>
              </div>
              <strong style={{ color: member.accent }}>{utilization}%</strong>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function TasksPanel({
  tasks,
  statusFilter,
  setStatusFilter,
  changeTaskStatus
}: {
  tasks: Task[];
  statusFilter: Status | 'All';
  setStatusFilter: (status: Status | 'All') => void;
  changeTaskStatus: (taskId: number, status: Status) => void;
}) {
  return (
    <section className="panel">
      <div className="panelHeader">
        <div>
          <h2>My Tasks</h2>
          <p>{tasks.length} tasks in view</p>
        </div>
        <select className="compactSelect" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as Status | 'All')}>
          <option>All</option>
          <option>Todo</option>
          <option>In Progress</option>
          <option>Review</option>
          <option>Done</option>
        </select>
      </div>
      <div className="tableScroller">
        <table className="taskTable">
          <thead>
            <tr>
              <th>Task</th>
              <th>Project</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Due Date</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.id}>
                <td>
                  <strong>{task.title}</strong>
                  <small>{task.code}</small>
                </td>
                <td>{task.project}</td>
                <td>
                  <select
                    className={`statusPill ${task.status.replace(' ', '').toLowerCase()}`}
                    value={task.status}
                    onChange={(event) => changeTaskStatus(task.id, event.target.value as Status)}
                  >
                    <option>Todo</option>
                    <option>In Progress</option>
                    <option>Review</option>
                    <option>Done</option>
                  </select>
                </td>
                <td>
                  <span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span>
                </td>
                <td>{task.dueDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function ProjectsPanel({
  expanded = false,
  projects,
  projectFilter,
  setProjectFilter
}: {
  expanded?: boolean;
  projects: Project[];
  projectFilter: ProjectFilter;
  setProjectFilter: (filter: ProjectFilter) => void;
}) {
  const visibleProjects = projects.filter((project) => {
    const utilization = Math.round((project.logged / project.budget) * 100);
    if (projectFilter === 'Active Projects') return project.progress >= 50;
    if (projectFilter === 'At Risk') return project.progress < 40 || utilization > 80;
    return true;
  });

  return (
    <section className={`panel ${expanded ? 'expandedPanel' : ''}`}>
      <div className="panelHeader">
        <div>
          <h2>Project Progress</h2>
          <p>Budget utilization and delivery health</p>
        </div>
        <select
          className="compactSelect"
          value={projectFilter}
          onChange={(event) => setProjectFilter(event.target.value as ProjectFilter)}
        >
          <option>All Projects</option>
          <option>Active Projects</option>
          <option>At Risk</option>
        </select>
      </div>
      <div className="projectList">
        {visibleProjects.map((project) => {
          const utilization = Math.round((project.logged / project.budget) * 100);
          return (
            <article key={project.name} className="projectRow">
              <div className="projectName">
                <span style={{ background: project.color }}>{project.name.slice(0, 1)}</span>
                <strong>{project.name}</strong>
              </div>
              <div className="progressBlock">
                <div className="bar">
                  <div style={{ width: `${project.progress}%`, background: project.color }} />
                </div>
                <span>{project.progress}%</span>
              </div>
              <span>{project.logged.toFixed(1)}h</span>
              <span>{project.budget.toFixed(1)}h</span>
              <strong>{utilization}%</strong>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function SettingsPanel({
  role,
  setRole,
  workspaceName,
  setWorkspaceName,
  oauthProvider,
  setOauthProvider
}: {
  role: Role;
  setRole: (role: Role) => void;
  workspaceName: string;
  setWorkspaceName: (name: string) => void;
  oauthProvider: string;
  setOauthProvider: (provider: string) => void;
}) {
  return (
    <section className="settingsGrid">
      <section className="panel">
        <div className="panelHeader">
          <div>
            <h2>Workspace Settings</h2>
            <p>Demo controls for OAuth identity and role-based access</p>
          </div>
        </div>
        <div className="settingsBody">
          <label>
            Workspace name
            <input value={workspaceName} onChange={(event) => setWorkspaceName(event.target.value)} />
          </label>
          <label>
            Active role
            <select value={role} onChange={(event) => setRole(event.target.value as Role)}>
              <option>Manager</option>
              <option>Team Member</option>
            </select>
          </label>
          <label>
            Authentication mode
            <input value="OAuth-only demo flow" readOnly />
          </label>
          <label>
            Production provider
            <input value={oauthProvider} onChange={(event) => setOauthProvider(event.target.value)} />
          </label>
        </div>
      </section>
      <section className="panel">
        <div className="panelHeader">
          <div>
            <h2>Access Summary</h2>
            <p>How permissions are intended to work in production</p>
          </div>
        </div>
        <div className="accessList">
          <p><strong>Manager:</strong> can review workload, project reports, all tasks, and team timesheets.</p>
          <p><strong>Team Member:</strong> can update assigned tasks and submit weekly time logs.</p>
          <p><strong>No passwords:</strong> user identity is delegated to the OAuth provider.</p>
        </div>
      </section>
    </section>
  );
}
