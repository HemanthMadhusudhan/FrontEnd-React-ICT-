import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { EnquiryCard, readApiResponse } from "../components/PagesShared.jsx";

export default function AdminPage() {
  const navigate = useNavigate();
  const [enquiries, setEnquiries] = useState([]);
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [savingId, setSavingId] = useState(null);
  const [draftStatuses, setDraftStatuses] = useState({});

  const loadDashboard = useCallback(async () => {
    setRefreshing(true);
    setMessage("");
    setIsError(false);
    try {
      const response = await fetch("/api/admin/enquiries", { credentials: "same-origin" });
      const result = await readApiResponse(response);
      if (response.status === 401) {
        navigate("/login");
        return;
      }
      if (response.status === 403) {
        navigate("/portal");
        return;
      }
      if (!response.ok) throw new Error(result.error || "The Owl Post inbox could not be loaded.");
      const studentsResponse = await fetch("/api/admin/students", { credentials: "same-origin" });
      const studentsResult = await readApiResponse(studentsResponse);
      if (!studentsResponse.ok) {
        throw new Error(studentsResult.error || "Student accounts could not be loaded.");
      }
      setEnquiries(result.enquiries);
      setStudents(studentsResult.students);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The Owl Post inbox could not be loaded.");
      setIsError(true);
    } finally {
      setRefreshing(false);
    }
  }, [navigate]);

  useEffect(() => { loadDashboard(); }, [loadDashboard]);

  const updateStatus = async (enquiry) => {
    setSavingId(enquiry.id);
    setMessage("");
    try {
      const response = await fetch(`/api/admin/enquiries/${enquiry.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ status: draftStatuses[enquiry.id] || enquiry.status }),
      });
      const result = await readApiResponse(response);
      if (!response.ok) throw new Error(result.error || "The enquiry could not be updated.");
      setEnquiries((current) => current.map((item) =>
        item.id === enquiry.id ? { ...item, status: result.status } : item,
      ));
      setDraftStatuses((current) => {
        const next = { ...current };
        delete next[enquiry.id];
        return next;
      });
      setMessage(result.message);
      setIsError(false);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The enquiry could not be updated.");
      setIsError(true);
    } finally {
      setSavingId(null);
    }
  };

  const totals = {
    total: enquiries.length,
    new: enquiries.filter((item) => item.status === "new").length,
    progress: enquiries.filter((item) => item.status === "in-progress").length,
    resolved: enquiries.filter((item) => item.status === "resolved").length,
  };
  const query = search.trim().toLowerCase();
  const visible = enquiries.filter((enquiry) => {
    const matchesStatus = !filter || enquiry.status === filter;
    const searchable = `${enquiry.name} ${enquiry.email} ${enquiry.topic} ${enquiry.message}`.toLowerCase();
    return matchesStatus && searchable.includes(query);
  });

  return (
    <main className="admin-dashboard">
      <section className="admin-welcome" aria-labelledby="admin-heading">
        <div>
          <p className="admin-eyebrow">Headmaster&apos;s &amp; Admissions Office</p>
          <h1 id="admin-heading">Owl Post &amp; Enquiry Management</h1>
          <p>Review prospective student dispatches, coordinate Head of House responses, and track each enquiry through to resolution.</p>
        </div>
        <img
          src="/assets/campus-photos/real-radcliffe-camera.webp"
          alt="Historic domed Radcliffe Camera archive library at Oxford"
          width="1000"
          height="750"
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
      </section>
      <p className={`form-message${message ? (isError ? " form-message--error" : " form-message--success") : ""}`} role="status" aria-live="polite">{message}</p>
      <section className="admin-metrics" aria-label="Enquiry summary">
        <article><span>Total dispatches</span><strong>{totals.total}</strong></article>
        <article><span>New</span><strong>{totals.new}</strong></article>
        <article><span>In progress</span><strong>{totals.progress}</strong></article>
        <article><span>Resolved</span><strong>{totals.resolved}</strong></article>
      </section>
      <section className="admin-inbox" aria-labelledby="inbox-heading">
        <div className="admin-inbox__toolbar">
          <div><h2 id="inbox-heading">Admissions Owl Post Inbox</h2><p>Accessible exclusively to authenticated Hogwarts School staff.</p></div>
          <button type="button" onClick={loadDashboard} disabled={refreshing}>{refreshing ? "Refreshing…" : "Refresh inbox"}</button>
        </div>
        <div className="admin-inbox__filters">
          <label htmlFor="enquiry-search">Search messages</label>
          <input id="enquiry-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name, email, subject, or message" />
          <label htmlFor="enquiry-filter">Filter by status</label>
          <select id="enquiry-filter" value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="">All statuses</option><option value="new">New</option><option value="in-progress">In progress</option><option value="resolved">Resolved</option>
          </select>
        </div>
        <div className="enquiry-list" aria-live="polite">
          {visible.length === 0 ? (
            <p className="admin-empty">{enquiries.length === 0 ? "No Owl Post enquiries have arrived yet." : "No enquiries match these filters."}</p>
          ) : visible.map((enquiry) => (
            <EnquiryCard
              key={enquiry.id}
              enquiry={enquiry}
              status={draftStatuses[enquiry.id] || enquiry.status}
              disabled={savingId === enquiry.id}
              onStatusChange={(status) => setDraftStatuses((current) => ({ ...current, [enquiry.id]: status }))}
              onSave={() => updateStatus(enquiry)}
            />
          ))}
        </div>
      </section>
      <section className="admin-inbox" aria-labelledby="student-directory-heading">
        <div className="admin-inbox__toolbar"><div><h2 id="student-directory-heading">Registered Student Accounts</h2><p><strong>{students.length}</strong> enrolled scholars</p></div></div>
        <div className="student-directory" aria-live="polite">
          {students.length === 0 ? <p className="admin-empty">No student accounts have been registered.</p> : students.map((student) => (
            <article className="student-row is-visible" key={student.email}>
              <strong>{student.name}</strong><a href={`mailto:${student.email}`}>{student.email}</a>
              <span>Registered {new Date(`${student.createdAt.replace(" ", "T")}Z`).toLocaleDateString()}</span>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
