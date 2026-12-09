import { useState } from 'react';

const initialForm = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  dueDate: '',
};

export default function TaskFormModal({ onClose, onSave }) {
  const [form, setForm] = useState(initialForm);
  const [titleError, setTitleError] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const validateTitle = (value) => {
    const valid = value.trim().length >= 3 && value.trim().length <= 120;
    setTitleError(valid ? '' : 'Title must be 3-120 characters');
    return valid;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validateTitle(form.title)) return;

    setSaving(true);
    setError('');
    try {
      await onSave({ ...form, dueDate: form.dueDate || null });
      onClose();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  };

  const updateField = (event) =>
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal-card" aria-labelledby="new-task-title" role="dialog" aria-modal="true">
        <div className="modal-heading">
          <div>
            <p className="eyebrow">TASK DETAILS</p>
            <h2 id="new-task-title">Create a task</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close dialog">×</button>
        </div>

        <form className="task-form" onSubmit={handleSubmit}>
          {error && <p className="form-error" role="alert">{error}</p>}
          <label>
            Title <span className="required-mark">*</span>
            <input
              autoFocus
              name="title"
              maxLength={120}
              value={form.title}
              onChange={(event) => {
                updateField(event);
                if (titleError) validateTitle(event.target.value);
              }}
              onBlur={() => validateTitle(form.title)}
              placeholder="e.g. Prepare the launch plan"
              required
            />
            {titleError && <span className="field-error">{titleError}</span>}
          </label>

          <label>
            Description
            <textarea name="description" rows="4" value={form.description} onChange={updateField} placeholder="What needs to be done?" />
          </label>

          <div className="form-grid">
            <label>
              Status
              <select name="status" value={form.status} onChange={updateField}>
                <option value="todo">To do</option>
                <option value="doing">Doing</option>
                <option value="done">Done</option>
              </select>
            </label>
            <label>
              Priority
              <select name="priority" value={form.priority} onChange={updateField}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </label>
            <label>
              Due date
              <input name="dueDate" type="date" value={form.dueDate} onChange={updateField} />
            </label>
          </div>

          <div className="modal-actions">
            <button className="button button-quiet" type="button" onClick={onClose}>Cancel</button>
            <button className="button button-primary" type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save task'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
