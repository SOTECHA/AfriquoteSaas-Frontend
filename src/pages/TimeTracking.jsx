import { useState, useEffect } from 'react';
import { Play, Square, Plus } from 'lucide-react';
import { PageHeader, StatCard, Spinner } from '../components/ui.jsx';
import { DataTable } from '../components/DataTable.jsx';
import { Modal } from '../components/Modal.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { domainApi } from '../api/services.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatDate } from '../utils/format.js';

function fmtDuration(secs) {
  const s = Number(secs) || 0;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${h}h ${m}m`;
}

export default function TimeTracking() {
  const toast = useToast();
  const running = useFetch(() => domainApi.runningTimer(), []);
  const logs = useFetch(() => domainApi.timeLogs(), []);
  const report = useFetch(() => domainApi.timeReport(), []);
  const [project, setProject] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const [logOpen, setLogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [manual, setManual] = useState({ projectName: '', task: '', hours: '', minutes: '', billable: true });

  const active = running.data?.timer;

  // Tick the elapsed display while a timer is running.
  useEffect(() => {
    if (!active) return;
    setElapsed(active.durationSecs || 0);
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, [active]);

  const reloadAll = () => { running.reload(); logs.reload(); report.reload(); };

  const start = async () => {
    try {
      await domainApi.startTimer({ projectName: project || 'Untitled', billable: true });
      toast.success('Timer started');
      reloadAll();
    } catch (err) { toast.error(err.message); }
  };

  const stop = async () => {
    try {
      await domainApi.stopTimer();
      toast.success('Timer stopped & logged');
      reloadAll();
    } catch (err) { toast.error(err.message); }
  };

  const saveManual = async () => {
    if (!Number(manual.hours) && !Number(manual.minutes)) return toast.error('Enter a duration');
    setSaving(true);
    try {
      await domainApi.logTime(manual);
      toast.success('Time logged');
      setLogOpen(false);
      setManual({ projectName: '', task: '', hours: '', minutes: '', billable: true });
      reloadAll();
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  const rep = report.data || {};

  return (
    <div>
      <PageHeader
        title="Time tracking"
        subtitle="Track billable hours across projects."
        action={<button className="btn-outline" onClick={() => setLogOpen(true)}><Plus size={16} /> Log time</button>}
      />

      {/* Timer */}
      <div className="card mb-6 flex flex-wrap items-center gap-4">
        {active ? (
          <>
            <div className="flex-1">
              <p className="text-sm text-ink-3">Running · {active.projectName}</p>
              <p className="font-mono text-3xl font-extrabold text-brand-dark dark:text-brand">{fmtDuration(elapsed)}</p>
            </div>
            <button className="btn bg-danger text-white hover:bg-danger/90" onClick={stop}><Square size={16} /> Stop</button>
          </>
        ) : (
          <>
            <input className="input flex-1" placeholder="What are you working on?" value={project} onChange={(e) => setProject(e.target.value)} />
            <button className="btn-primary" onClick={start}><Play size={16} /> Start timer</button>
          </>
        )}
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total hours" value={rep.totalHours ?? 0} tone="neutral" />
        <StatCard label="Billable hours" value={rep.billableHours ?? 0} tone="brand" />
        <StatCard label="Utilisation" value={`${rep.utilisationRate ?? 0}%`} tone="brand" />
        <StatCard label="Billable value" value={rep.billableValue ?? 0} tone="neutral" />
      </div>

      <DataTable
        loading={logs.loading}
        error={logs.error}
        rows={logs.data?.logs || []}
        columns={[
          { key: 'projectName', header: 'Project', render: (r) => <span className="font-medium">{r.projectName || 'Untitled'}</span> },
          { key: 'task', header: 'Task', render: (r) => r.task || '—' },
          { key: 'duration', header: 'Duration', render: (r) => fmtDuration(r.durationSecs) },
          { key: 'billable', header: 'Billable', render: (r) => (r.billable ? 'Yes' : 'No') },
          { key: 'date', header: 'Date', render: (r) => formatDate(r.date || r.startAt) },
        ]}
      />

      <Modal
        open={logOpen}
        onClose={() => setLogOpen(false)}
        title="Log time manually"
        footer={
          <>
            <button className="btn-outline" onClick={() => setLogOpen(false)}>Cancel</button>
            <button className="btn-primary" onClick={saveManual} disabled={saving}>{saving ? <Spinner /> : 'Log'}</button>
          </>
        }
      >
        <div className="space-y-4">
          <div><label className="label">Project</label><input className="input" value={manual.projectName} onChange={(e) => setManual((m) => ({ ...m, projectName: e.target.value }))} /></div>
          <div><label className="label">Task</label><input className="input" value={manual.task} onChange={(e) => setManual((m) => ({ ...m, task: e.target.value }))} placeholder="optional" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Hours</label><input className="input" type="number" min="0" value={manual.hours} onChange={(e) => setManual((m) => ({ ...m, hours: e.target.value }))} /></div>
            <div><label className="label">Minutes</label><input className="input" type="number" min="0" max="59" value={manual.minutes} onChange={(e) => setManual((m) => ({ ...m, minutes: e.target.value }))} /></div>
          </div>
          <label className="flex items-center gap-2 text-sm text-ink-2 dark:text-paper/80">
            <input type="checkbox" checked={manual.billable} onChange={(e) => setManual((m) => ({ ...m, billable: e.target.checked }))} className="h-4 w-4 accent-brand" />
            Billable
          </label>
        </div>
      </Modal>
    </div>
  );
}
