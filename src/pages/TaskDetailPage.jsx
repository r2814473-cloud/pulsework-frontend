import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import StatusBadge from '../components/StatusBadge';
import { SERVER_URL } from '../services/api';
import { taskService } from '../services/taskService';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const allowedTypes = ['image/png', 'image/jpeg'];

function formatFileSize(bytes) {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [loadedId, setLoadedId] = useState(null);
  const loading = loadedId !== id;
  const [error, setError] = useState('');
  const [summary, setSummary] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [dragging, setDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ title: '', description: '', priority: 'medium', dueDate: '' });

  useEffect(() => {
    let active = true;
    taskService.getTask(id)
      .then((result) => {
        if (active) {
          setTask(result.task);
          setLoadedId(id);
          setError('');
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message);
          setLoadedId(id);
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  const updateStatus = async (event) => {
    try {
      const result = await taskService.updateTask(id, { status: event.target.value });
      setTask(result.task);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const startEditing = () => {
    let dueDate = '';
    if (task.dueDate) {
      const localDate = new Date(task.dueDate);
      localDate.setMinutes(localDate.getMinutes() - localDate.getTimezoneOffset());
      dueDate = localDate.toISOString().slice(0, 10);
    }

    setEditForm({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      dueDate,
    });
    setEditing(true);
    setError('');
  };

  const saveTaskChanges = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const result = await taskService.updateTask(id, {
        ...editForm,
        dueDate: editForm.dueDate || null,
      });
      setTask(result.task);
      setEditing(false);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const uploadFiles = async (files) => {
    const selectedFiles = Array.from(files);
    const invalidFile = selectedFiles.find(
      (file) => !allowedTypes.includes(file.type) || file.size > MAX_FILE_SIZE,
    );
    if (invalidFile) {
      setError(`${invalidFile.name}: use a PNG or JPG image that is 5 MB or smaller.`);
      return;
    }
    if (!selectedFiles.length) return;

    setSaving(true);
    setError('');
    try {
      const result = await taskService.uploadAttachments(id, selectedFiles);
      setTask(result.task);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteAttachment = async (attachmentId) => {
    try {
      const result = await taskService.deleteAttachment(id, attachmentId);
      setTask(result.task);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const deleteTask = async () => {
    if (!window.confirm('Delete this task and its attached files?')) return;
    try {
      await taskService.deleteTask(id);
      navigate('/tasks');
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const createSummary = () => {
    const attachmentNames = task.attachments.map((file) => file.originalName).join(', ');
    setSummary(
      `${task.title}: ${task.description || 'No description was added.'}${attachmentNames ? ` Attached files: ${attachmentNames}.` : ''}`,
    );
  };

  const answerQuestion = (event) => {
    event.preventDefault();
    if (!question.trim()) return;
    const source = task.attachments[0]?.originalName;
    setAnswer(
      source
        ? `Demo answer: review “${source}” for information related to “${question.trim()}”. This preview does not use a connected AI model.`
        : 'No documents are attached yet. Add a PNG or JPG file to use it as a source in this demo.',
    );
  };

  if (loading) return <div className="loading-state"><span className="loading-spinner" /> Loading task…</div>;
  if (error && !task) return <div className="notice-error" role="alert">{error} <Link to="/tasks">Back to tasks</Link></div>;
  if (!task) return null;

  return (
    <div className="detail-page">
      <div className="detail-breadcrumb">
        <Link to="/tasks">← All tasks</Link>
        <button className="text-button delete-task-button" type="button" onClick={deleteTask}>Delete task</button>
      </div>
      <div className="detail-heading">
        <div>
          <p className="eyebrow">TASK DETAILS</p>
          <h1>{task.title}</h1>
          <div className="detail-badges">
            <select className="status-select" aria-label="Change task status" value={task.status} onChange={updateStatus}>
              <option value="todo">To do</option>
              <option value="doing">Doing</option>
              <option value="done">Done</option>
            </select>
            <StatusBadge value={task.priority} kind="priority" />
          </div>
        </div>
        <span className="detail-owner">Created by {task.createdBy?.name || 'a team member'}</span>
      </div>

      {error && <div className="notice-error" role="alert">{error}</div>}
      <div className="detail-columns">
        <section className="detail-main-column">
          <article className="panel description-panel">
            <div className="description-heading">
              <div><p className="eyebrow">OVERVIEW</p><h2>About this task</h2></div>
              {!editing && <button className="button button-quiet edit-task-button" type="button" onClick={startEditing}>Edit details</button>}
            </div>
            {editing ? (
              <form className="task-form edit-task-form" onSubmit={saveTaskChanges}>
                <label>
                  Title
                  <input
                    value={editForm.title}
                    maxLength={120}
                    onChange={(event) => setEditForm((current) => ({ ...current, title: event.target.value }))}
                    required
                  />
                </label>
                <label>
                  Description
                  <textarea
                    rows="4"
                    value={editForm.description}
                    onChange={(event) => setEditForm((current) => ({ ...current, description: event.target.value }))}
                  />
                </label>
                <div className="form-grid">
                  <label>
                    Priority
                    <select value={editForm.priority} onChange={(event) => setEditForm((current) => ({ ...current, priority: event.target.value }))}>
                      <option value="low">Low</option><option value="medium">Medium</option>
                      <option value="high">High</option><option value="urgent">Urgent</option>
                    </select>
                  </label>
                  <label>
                    Due date
                    <input type="date" value={editForm.dueDate} onChange={(event) => setEditForm((current) => ({ ...current, dueDate: event.target.value }))} />
                  </label>
                </div>
                <div className="modal-actions">
                  <button className="button button-quiet" type="button" onClick={() => setEditing(false)}>Cancel</button>
                  <button className="button button-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
                </div>
              </form>
            ) : (
              <>
                <p className="task-description">{task.description || 'There is no description for this task yet.'}</p>
                {task.dueDate && <p className="detail-due-date">Due {new Intl.DateTimeFormat('en', { dateStyle: 'long' }).format(new Date(task.dueDate))}</p>}
              </>
            )}
          </article>

          <section className="attachments-section">
            <div className="section-heading">
              <div><p className="eyebrow">FILES & CONTEXT</p><h2>Attachments <span className="subtle-count">{task.attachments.length}</span></h2></div>
            </div>
            {task.attachments.length > 0 && (
              <ul className="attachment-list">
                {task.attachments.map((file) => (
                  <li className="attachment-row" key={file._id}>
                    <span className="file-icon">▧</span>
                    <a href={`${SERVER_URL}/uploads/${encodeURIComponent(file.filename)}`} target="_blank" rel="noreferrer">
                      <strong>{file.originalName}</strong><small>{formatFileSize(file.size)}</small>
                    </a>
                    <button className="icon-button remove-file" type="button" onClick={() => deleteAttachment(file._id)} aria-label={`Remove ${file.originalName}`}>×</button>
                  </li>
                ))}
              </ul>
            )}
            <label
              className={`drop-zone${dragging ? ' is-dragging' : ''}`}
              onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                uploadFiles(event.dataTransfer.files);
              }}
            >
              <input type="file" accept="image/png,image/jpeg" multiple onChange={(event) => uploadFiles(event.target.files)} />
              <span className="drop-icon">↑</span>
              <strong>{saving ? 'Uploading…' : 'Drop PNG / JPG here'}</strong>
              <span>or click to choose files · max 5 MB each</span>
            </label>
          </section>
        </section>

        <aside className="detail-side-column">
          <section className="panel ai-panel">
            <div className="ai-heading">
              <span className="ai-sparkle">✦</span>
              <div><p className="eyebrow">PULSEWORKS AI</p><h2>Task summary</h2></div>
              <span className="demo-label">DEMO</span>
            </div>
            <p className="ai-description">A quick overview of this task and its context.</p>
            {summary && <p className="ai-result">{summary}</p>}
            <button className="button button-primary full-button" type="button" onClick={createSummary}>✦ Summarise</button>
          </section>

          <section className="panel ask-panel">
            <div><p className="eyebrow">DOCUMENT Q&A</p><h2>Ask your documents</h2></div>
            <p className="ai-description">Ask a question about the files attached to this task.</p>
            <form className="ask-form" onSubmit={answerQuestion}>
              <input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask a question…" aria-label="Question about documents" />
              <button className="button button-primary" type="submit">Ask</button>
            </form>
            {answer && <p className="ai-result">{answer}</p>}
            <p className="source-footer">Demo feature · No AI service is connected</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
