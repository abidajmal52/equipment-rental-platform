"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, ClipboardCheck, Plus, Search, X } from "lucide-react";
import { useRentalStore, type WorkTaskCategory } from "@/lib/store";

const categories: Array<"All" | WorkTaskCategory> = [
  "All",
  "Identity verification",
  "Listing approval",
  "Rental request",
  "Agreement",
  "Payment verification",
  "Handover",
  "Return review",
  "Financial settlement",
];

export function WorkListView() {
  const tasks = useRentalStore((state) => state.workTasks);
  const resolveTask = useRentalStore((state) => state.resolveTask);
  const addTask = useRentalStore((state) => state.addTask);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>("All");
  const [statusFilter, setStatusFilter] = useState<"Pending" | "Completed" | "All">("Pending");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const visibleTasks = useMemo(() => {
    const query = search.trim().toLowerCase();
    return tasks
      .filter((task) => category === "All" || task.category === category)
      .filter((task) => statusFilter === "All" || (statusFilter === "Pending" ? task.status !== "Completed" : task.status === "Completed"))
      .filter((task) => !query || [task.title, task.reference, task.relatedUser, task.relatedItem, task.category].join(" ").toLowerCase().includes(query))
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }, [category, search, statusFilter, tasks]);

  const pendingCount = tasks.filter((task) => task.status !== "Completed").length;
  const completedCount = tasks.filter((task) => task.status === "Completed").length;
  const selectedTask = tasks.find((task) => task.id === selectedId) ?? null;

  function createTask() {
    const id = `DEMO-${Date.now().toString().slice(-6)}`;
    addTask({
      id,
      title: "New demo work item",
      reference: `RQ-${id.slice(-4)}`,
      category: "Rental request",
      relatedUser: "Rafi Ahmed",
      relatedItem: "Sony A7 III + 50mm lens",
      createdAt: "2026-12-30 14:15",
      status: "Pending",
      priority: "Normal",
      actionHref: "/admin/bookings",
    });
    setCreateOpen(false);
  }

  return (
    <>
      <div className="admin-page-title">
        <div><span className="eyebrow">Marketplace operations</span><h1>Work List</h1><p>Review and resolve the oldest pending tasks first.</p></div>
        <button className="button button-primary compact-button" type="button" onClick={() => setCreateOpen(true)}><Plus size={15} /> Create task</button>
      </div>

      <section className="worklist-counters">
        <button type="button" className={statusFilter === "Pending" ? "counter-card active" : "counter-card"} onClick={() => setStatusFilter("Pending")}><span><ClipboardCheck size={17} /> Pending</span><strong>{pendingCount}</strong><small>oldest task first</small></button>
        <button type="button" className={statusFilter === "Completed" ? "counter-card active" : "counter-card"} onClick={() => setStatusFilter("Completed")}><span><CheckCircle2 size={17} /> Completed</span><strong>{completedCount}</strong><small>resolved records</small></button>
        <button type="button" className={statusFilter === "All" ? "counter-card active" : "counter-card"} onClick={() => setStatusFilter("All")}><span><ClipboardCheck size={17} /> All work</span><strong>{tasks.length}</strong><small>this queue</small></button>
      </section>

      <section className="admin-panel worklist-panel">
        <div className="worklist-toolbar">
          <div className="admin-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search task, ID, user or item" aria-label="Search work list" /></div>
          <span className="worklist-result-count">{visibleTasks.length} tasks</span>
        </div>
        <div className="worklist-tabs" role="tablist" aria-label="Task categories">
          {categories.map((item) => (
            <button type="button" role="tab" aria-selected={category === item} className={category === item ? "worklist-tab active" : "worklist-tab"} onClick={() => setCategory(item)} key={item}>{item === "All" ? "All categories" : item}</button>
          ))}
        </div>

        <div className="worklist-table">
          <div className="worklist-table-head"><span>Task</span><span>Related user</span><span>Related item</span><span>Created</span><span>Status</span><span /></div>
          {visibleTasks.map((task) => (
            <article className="worklist-row" key={task.id}>
              <button className="worklist-task-main" type="button" onClick={() => setSelectedId(task.id)}>
                <span className={`priority-dot ${task.priority.toLowerCase()}`} />
                <span><strong>{task.title}</strong><small>{task.reference} · {task.category}</small></span>
              </button>
              <span className="worklist-user">{task.relatedUser}</span>
              <span className="worklist-item">{task.relatedItem}</span>
              <time>{task.createdAt.replace("2026-", "")}</time>
              <span><span className={`work-status ${task.status.toLowerCase().replace(" ", "-")}`}>{task.status}</span></span>
              <Link className="worklist-action" href={task.actionHref} aria-label={`Review ${task.title}`}>Review <ArrowRight size={14} /></Link>
            </article>
          ))}
          {!visibleTasks.length ? <div className="worklist-empty"><Search size={20} /><strong>কোনো কাজ পাওয়া যায়নি</strong><span>Search বা category filter পরিবর্তন করে আবার চেষ্টা করুন।</span></div> : null}
        </div>
      </section>

      {selectedTask ? (
        <>
          <button className="drawer-backdrop" type="button" aria-label="Close task details" onClick={() => setSelectedId(null)} />
          <aside className="task-detail-drawer" aria-label="Task details">
            <div className="task-detail-head"><div><span className="sms-kicker">TASK DETAIL</span><h2>{selectedTask.title}</h2></div><button type="button" aria-label="Close task details" onClick={() => setSelectedId(null)}><X size={18} /></button></div>
            <dl className="task-detail-list">
              <div><dt>Reference ID</dt><dd>{selectedTask.reference}</dd></div>
              <div><dt>Related user</dt><dd>{selectedTask.relatedUser}</dd></div>
              <div><dt>Related item</dt><dd>{selectedTask.relatedItem}</dd></div>
              <div><dt>Created</dt><dd>{selectedTask.createdAt}</dd></div>
              <div><dt>Category</dt><dd>{selectedTask.category}</dd></div>
              <div><dt>Priority</dt><dd><span className={`priority-badge ${selectedTask.priority.toLowerCase()}`}>{selectedTask.priority}</span></dd></div>
              <div><dt>Current status</dt><dd>{selectedTask.status}</dd></div>
            </dl>
            <div className="task-detail-actions">
              <Link className="button button-primary" href={selectedTask.actionHref}>Review screen <ArrowRight size={15} /></Link>
              {selectedTask.status !== "Completed" ? <button className="button button-outline" type="button" onClick={() => { resolveTask(selectedTask.id); setSelectedId(null); }}><CheckCircle2 size={15} /> Resolve task</button> : <span className="resolved-label"><CheckCircle2 size={15} /> Already resolved</span>}
            </div>
          </aside>
        </>
      ) : null}

      {createOpen ? (
        <>
          <button className="drawer-backdrop" type="button" aria-label="Close create task" onClick={() => setCreateOpen(false)} />
          <aside className="task-detail-drawer" aria-label="Create demo task">
            <div className="task-detail-head"><div><span className="sms-kicker">NEW DEMO TASK</span><h2>Create work item</h2></div><button type="button" aria-label="Close create task" onClick={() => setCreateOpen(false)}><X size={18} /></button></div>
            <p className="create-task-copy">Create a simple rental-request task for tester flow. No configurable workflow engine is used.</p>
            <dl className="task-detail-list"><div><dt>Category</dt><dd>Rental request</dd></div><div><dt>Related user</dt><dd>Rafi Ahmed</dd></div><div><dt>Related item</dt><dd>Sony A7 III + 50mm lens</dd></div><div><dt>Priority</dt><dd>Normal</dd></div></dl>
            <div className="task-detail-actions"><button className="button button-primary" type="button" onClick={createTask}><Plus size={15} /> Add to work list</button></div>
          </aside>
        </>
      ) : null}
    </>
  );
}
