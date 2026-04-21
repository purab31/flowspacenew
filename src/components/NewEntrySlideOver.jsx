import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';

export default function NewEntrySlideOver() {
  const { isNewEntryOpen, closeNewEntry, addTask, addProject, users } = useAppStore();
  const [entryType, setEntryType] = useState('task');
  const [title, setTitle] = useState('');
  const [selectedAssignees, setSelectedAssignees] = useState([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [referenceLink, setReferenceLink] = useState('');

  if (!isNewEntryOpen) return null;

  const handleSubmit = () => {
    if (!title) return alert('Title is required');
    const newEntry = {
      title,
      assignees: selectedAssignees,
      status: 'todo',
      reference_link: referenceLink || null
    };
    if (entryType === 'task') {
      newEntry.project_id = selectedProject || null;
      addTask(newEntry);
    } else {
      addProject(newEntry);
    }
    closeNewEntry();
    setTitle('');
    setReferenceLink('');
    setSelectedProject('');
    setSelectedAssignees([]);
  };

  const toggleAssignee = (id) => {
    if (selectedAssignees.includes(id)) {
      setSelectedAssignees(prev => prev.filter(a => a !== id));
    } else {
      setSelectedAssignees(prev => [...prev, id]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity duration-300"
        onClick={closeNewEntry}
      ></div>
      
      {/* Panel */}
      <div className="absolute inset-y-0 right-0 w-full max-w-md bg-white dark:bg-slate-900 shadow-2xl transition-transform duration-300 flex flex-col ml-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-container-high">
          <h2 className="text-xl font-headline font-bold text-on-surface">Create New Entry</h2>
          <button onClick={closeNewEntry} className="p-2 rounded-full text-on-surface-variant hover:bg-surface-container transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        
        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Type Selection */}
          <div>
            <label className="block text-xs font-label font-semibold text-on-surface-variant mb-2">ENTRY TYPE</label>
            <div className="flex gap-4">
              <label className="flex-1 cursor-pointer">
                <input type="radio" name="entry_type" value="project" className="peer sr-only" checked={entryType === 'project'} onChange={() => setEntryType('project')} />
                <div className="p-3 text-center rounded-lg border border-outline-variant peer-checked:border-primary peer-checked:bg-primary-container peer-checked:text-on-primary-container transition-all text-sm font-headline font-medium">
                  Project
                </div>
              </label>
              <label className="flex-1 cursor-pointer">
                <input type="radio" name="entry_type" value="task" className="peer sr-only" checked={entryType === 'task'} onChange={() => setEntryType('task')} />
                <div className="p-3 text-center rounded-lg border border-outline-variant peer-checked:border-primary peer-checked:bg-primary-container peer-checked:text-on-primary-container transition-all text-sm font-headline font-medium">
                  Task
                </div>
              </label>
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-label font-semibold text-on-surface-variant mb-1.5">TITLE</label>
            <input 
              type="text" 
              placeholder="E.g., Website Redesign Q3" 
              className="w-full bg-surface-container-high border-none rounded-lg px-4 py-3 text-sm font-body text-on-surface focus:ring-2 focus:ring-primary-container transition-all"
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-4 w-full">
            <div className="w-full">
              <label className="block text-xs font-label font-semibold text-on-surface-variant mb-2">ASSIGNEES</label>
              <div className="flex flex-wrap gap-2">
                {users.map(u => (
                  <div 
                    key={u.id}
                    onClick={() => toggleAssignee(u.id)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full cursor-pointer border text-sm font-label transition-colors select-none ${selectedAssignees.includes(u.id) ? 'bg-primary-container border-primary text-primary-dim' : 'bg-surface-container-high border-transparent text-slate-600 hover:bg-slate-200'}`}
                  >
                     {u.avatar ? <img src={u.avatar} className="w-5 h-5 rounded-full shadow-sm" /> : <div className="w-5 h-5 rounded-full bg-slate-300 flex items-center justify-center font-bold text-[10px] text-slate-700">{u.name[0]}</div>}
                     <span className="font-semibold">{u.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {entryType === 'task' && (
              <div className="flex-1">
                <label className="block text-xs font-label font-semibold text-on-surface-variant mb-1.5">PROJECT</label>
                <div className="relative">
                  <select 
                    className="w-full bg-surface-container-high border-none rounded-lg px-4 py-3 text-sm font-body text-on-surface focus:ring-2 focus:ring-primary-container transition-all appearance-none cursor-pointer"
                    value={selectedProject}
                    onChange={e => setSelectedProject(e.target.value)}
                  >
                    <option value="">Independent Task</option>
                    {useAppStore.getState().projects.map(p => (
                      <option key={p.id} value={p.id}>{p.title}</option>
                    ))}
                  </select>
                  <span className="material-symbols-outlined absolute right-3 top-3.5 text-on-surface-variant pointer-events-none">expand_more</span>
                </div>
              </div>
            )}
          </div>

          {/* Drag & Drop Files */}
          <div>
            <label className="block text-xs font-label font-semibold text-on-surface-variant mb-1.5">ATTACHMENTS & BRIEFS</label>
            <div className="border-2 border-dashed border-outline-variant rounded-xl p-8 flex flex-col items-center justify-center text-center hover:border-primary hover:bg-surface-container transition-colors cursor-pointer group mb-3">
              <div className="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary">upload_file</span>
              </div>
              <p className="text-sm font-headline font-semibold text-on-surface mb-1">Click to upload or drag and drop</p>
              <p className="text-xs font-label text-on-surface-variant">SVG, PNG, JPG or PDF (max. 10MB)</p>
            </div>
            
            <div className="relative mt-2">
              <span className="material-symbols-outlined absolute left-3 top-3 text-slate-400">link</span>
              <input 
                type="url" 
                placeholder="Or paste a link to brief (Figma, Notion...)" 
                className="w-full bg-surface-container-high border-none rounded-lg pl-10 pr-4 py-3 text-sm font-body text-slate-800 focus:ring-2 focus:ring-primary transition-all"
                value={referenceLink}
                onChange={e => setReferenceLink(e.target.value)}
              />
            </div>
          </div>
        </div>
        
        {/* Footer Actions */}
        <div className="p-6 border-t border-surface-container-high bg-surface-container-lowest">
          <button 
            onClick={handleSubmit}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-primary to-primary-dim text-white rounded-xl px-4 py-3.5 font-semibold font-label text-sm hover:opacity-90 transition-opacity shadow-sm"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            Create Entry
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </button>
        </div>
      </div>
    </div>
  );
}
