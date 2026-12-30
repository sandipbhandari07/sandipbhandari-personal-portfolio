import { useMemo, useState, type ChangeEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ImagePlus,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { SkillGroup } from '@/data/portfolio';
import { SKILL_ICON_PRESETS, SkillBrandBadge } from '@/components/ui/SkillBrandBadge';
import { AdminGlassSelect, type GlassSelectOption } from './AdminGlassSelect';

interface AdminSkillsTabProps {
  skillGroups: SkillGroup[];
  onChange: (nextGroups: SkillGroup[]) => void;
  onToast: (kind: 'ok' | 'err', msg: string) => void;
}

/** Compress uploaded skill icon cleanly to 96×96 PNG (preserving transparency, < 10 KB for Spark free tier) */
function compressIconToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read icon file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid icon image file'));
      img.onload = () => {
        const size = 96;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable'));
        ctx.clearRect(0, 0, size, size);
        const scale = Math.min(size / img.naturalWidth, size / img.naturalHeight);
        const w = Math.round(img.naturalWidth * scale);
        const h = Math.round(img.naturalHeight * scale);
        const dx = Math.round((size - w) / 2);
        const dy = Math.round((size - h) / 2);
        ctx.drawImage(img, dx, dy, w, h);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

interface SkillDraftForm {
  groupIdx: number;
  skillIdx: number | null; // null = adding new skill; number = editing existing skill
  title: string;
  icon: string;
}

export function AdminSkillsTab({
  skillGroups,
  onChange,
  onToast,
}: AdminSkillsTabProps) {
  const [expandedGroupIdx, setExpandedGroupIdx] = useState<number | null>(0);
  const [skillForm, setSkillForm] = useState<SkillDraftForm | null>(null);

  const updateGroup = (idx: number, patch: Partial<SkillGroup>) => {
    const next = skillGroups.map((g, i) => (i === idx ? { ...g, ...patch } : g));
    onChange(next);
  };

  const addCategory = () => {
    if (skillGroups.length >= 12) {
      onToast('err', 'Maximum 12 skill categories allowed.');
      return;
    }
    const nextIdx = skillGroups.length;
    const next: SkillGroup = {
      name: 'New Skill Category',
      description: 'Short subtitle describing this skill group.',
      skills: [],
      skillIcons: {},
    };
    onChange([...skillGroups, next]);
    setExpandedGroupIdx(nextIdx);
    setSkillForm({
      groupIdx: nextIdx,
      skillIdx: null,
      title: '',
      icon: '',
    });
  };

  const removeCategory = (idx: number) => {
    if (skillGroups.length <= 1) {
      onToast('err', 'Keep at least one skill category.');
      return;
    }
    onChange(skillGroups.filter((_, i) => i !== idx));
    if (skillForm?.groupIdx === idx) {
      setSkillForm(null);
    }
    if (expandedGroupIdx === idx) {
      setExpandedGroupIdx(Math.max(0, idx - 1));
    } else if (expandedGroupIdx !== null && expandedGroupIdx > idx) {
      setExpandedGroupIdx(expandedGroupIdx - 1);
    }
  };

  const moveCategory = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= skillGroups.length) return;
    const copy = [...skillGroups];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    onChange(copy);
    if (expandedGroupIdx === idx) {
      setExpandedGroupIdx(target);
    } else if (expandedGroupIdx === target) {
      setExpandedGroupIdx(idx);
    }
    if (skillForm) setSkillForm(null);
  };

  const openAddSkill = (groupIdx: number) => {
    setExpandedGroupIdx(groupIdx);
    setSkillForm({ groupIdx, skillIdx: null, title: '', icon: '' });
  };

  const openEditSkill = (groupIdx: number, skillIdx: number) => {
    const group = skillGroups[groupIdx];
    const title = group.skills[skillIdx];
    const icon = group.skillIcons?.[title] || '';
    setExpandedGroupIdx(groupIdx);
    setSkillForm({ groupIdx, skillIdx, title, icon });
  };

  const handleUploadIcon = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !skillForm) return;
    try {
      const dataUrl = await compressIconToDataUrl(file);
      setSkillForm((prev) => (prev ? { ...prev, icon: dataUrl } : prev));
      onToast('ok', 'Skill icon uploaded & compressed cleanly!');
    } catch (err: unknown) {
      onToast('err', (err as { message?: string })?.message || 'Could not process icon image.');
    }
  };

  const commitSkillForm = () => {
    if (!skillForm) return;
    const cleanTitle = skillForm.title.trim();
    if (!cleanTitle) {
      onToast('err', 'Please enter a skill title.');
      return;
    }
    const cleanIcon = skillForm.icon.trim();
    const next = skillGroups.map((group, gIdx) => {
      if (gIdx !== skillForm.groupIdx) return group;
      const nextSkills = [...group.skills];
      const nextIcons: Record<string, string> = { ...(group.skillIcons || {}) };

      if (skillForm.skillIdx === null) {
        if (!nextSkills.includes(cleanTitle)) {
          nextSkills.push(cleanTitle);
        }
      } else {
        const oldTitle = nextSkills[skillForm.skillIdx];
        if (oldTitle && oldTitle !== cleanTitle) {
          delete nextIcons[oldTitle];
        }
        nextSkills[skillForm.skillIdx] = cleanTitle;
      }

      if (cleanIcon) {
        nextIcons[cleanTitle] = cleanIcon;
      } else {
        delete nextIcons[cleanTitle];
      }

      return {
        ...group,
        skills: nextSkills,
        skillIcons: nextIcons,
      };
    });

    onChange(next);
    setSkillForm(null);
  };

  const removeSkill = (groupIdx: number, skillIdx: number) => {
    const next = skillGroups.map((group, gIdx) => {
      if (gIdx !== groupIdx) return group;
      const removed = group.skills[skillIdx];
      const nextSkills = group.skills.filter((_, i) => i !== skillIdx);
      const nextIcons: Record<string, string> = { ...(group.skillIcons || {}) };
      if (removed) delete nextIcons[removed];
      return { ...group, skills: nextSkills, skillIcons: nextIcons };
    });
    onChange(next);
    if (skillForm?.groupIdx === groupIdx && skillForm?.skillIdx === skillIdx) {
      setSkillForm(null);
    }
  };

  const isPresetIcon = (val: string) =>
    SKILL_ICON_PRESETS.some((p) => p.toLowerCase() === val.trim().toLowerCase());

  const iconPresetOptions: GlassSelectOption[] = useMemo(
    () => [
      {
        value: '',
        label: 'Auto-match by Title (default)',
        subtitle: 'Automatically selects matching brand SVG icon',
        icon: <Sparkles className="h-3.5 w-3.5 text-teal-300" />,
      },
      ...SKILL_ICON_PRESETS.map((preset) => ({
        value: preset,
        label: preset,
        dotClass: 'bg-teal-400/80 text-teal-400',
      })),
    ],
    [],
  );

  return (
    <div className="space-y-6">
      {/* Clean Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-teal-400">
            01 · Portfolio Core
          </p>
          <h3 className="mt-1 font-[var(--font-display)] text-xl font-extrabold text-white">
            Technical Skills ({skillGroups.length})
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Click any category to expand &amp; manage its subtitle, skills, and custom icons. Click <strong>Save Changes</strong> above to sync everywhere.
          </p>
        </div>
        <button
          type="button"
          onClick={addCategory}
          className="console-snappy inline-flex h-10 items-center gap-1.5 rounded-xl bg-teal-400 px-4 text-xs font-extrabold text-slate-950 hover:opacity-95 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Skill Category</span>
        </button>
      </div>

      {/* Collapsible Skill Category Cards */}
      <div className="space-y-3.5">
        {skillGroups.map((group, gIdx) => {
          const isOpen = expandedGroupIdx === gIdx;
          const isEditingThisGroup = skillForm?.groupIdx === gIdx;

          return (
            <div key={`skill-group-${gIdx}`} className="admin-card overflow-hidden">
              {/* Compact Summary Header */}
              <div className="flex items-center justify-between gap-4 px-5 py-4">
                <button
                  type="button"
                  onClick={() => setExpandedGroupIdx(isOpen ? null : gIdx)}
                  className="flex min-w-0 flex-1 items-center gap-3.5 text-left cursor-pointer"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-400/15 font-mono text-xs font-extrabold text-teal-300 ring-1 ring-teal-400/35">
                    0{gIdx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-bold text-white">
                        {group.name || 'Untitled Category'}
                      </p>
                      <span className="rounded-full bg-white/8 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-300">
                        {group.skills.length} skills
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-400">
                      {group.description || 'No subtitle added yet'}
                    </p>
                  </div>
                </button>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveCategory(gIdx, -1)}
                    disabled={gIdx === 0}
                    title="Move category up"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:border-teal-400/50 hover:text-white disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveCategory(gIdx, 1)}
                    disabled={gIdx === skillGroups.length - 1}
                    title="Move category down"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:border-teal-400/50 hover:text-white disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeCategory(gIdx)}
                    title="Delete category"
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/12 text-rose-300 hover:bg-rose-500/25 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpandedGroupIdx(isOpen ? null : gIdx)}
                    aria-label={isOpen ? 'Collapse category' : 'Expand category'}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:text-white cursor-pointer"
                  >
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-teal-300' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Expanded Body */}
              {isOpen && (
                <div className="admin-panel-enter border-t border-white/10 bg-slate-950/40 p-6 space-y-6">
                  {/* Category Title & Subtitle */}
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="admin-label">Category Title</label>
                      <input
                        type="text"
                        value={group.name}
                        onChange={(e) => updateGroup(gIdx, { name: e.target.value })}
                        placeholder="e.g., Languages, Frameworks & Backend"
                        className="admin-input"
                      />
                    </div>
                    <div>
                      <label className="admin-label">Subtitle / Description</label>
                      <input
                        type="text"
                        value={group.description}
                        onChange={(e) => updateGroup(gIdx, { description: e.target.value })}
                        placeholder="e.g., Core languages for mobile, backend, and databases."
                        className="admin-input"
                      />
                    </div>
                  </div>

                  {/* Skills Grid with Live Icon + Title Preview */}
                  <div className="space-y-4 border-t border-white/10 pt-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-300">
                          Skills in this Category ({group.skills.length})
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          Click any skill badge below to change its title or brand icon.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openAddSkill(gIdx)}
                        className="console-snappy inline-flex h-9 items-center gap-1.5 rounded-xl bg-teal-500/18 px-3.5 text-xs font-bold text-teal-200 ring-1 ring-teal-400/35 hover:bg-teal-500/28 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Skill</span>
                      </button>
                    </div>

                    {group.skills.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-white/12 bg-slate-950/40 px-5 py-6 text-center text-xs text-slate-400">
                        No skills in this category yet. Click <strong>Add Skill</strong> to add an icon and title.
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2.5">
                        {group.skills.map((skill, sIdx) => {
                          const isSelected =
                            skillForm?.groupIdx === gIdx && skillForm?.skillIdx === sIdx;
                          return (
                            <div
                              key={`${skill}-${sIdx}`}
                              className={`inline-flex items-center gap-1 rounded-xl border p-1 transition-all ${
                                isSelected
                                  ? 'border-teal-400 bg-teal-500/15 ring-2 ring-teal-400/30'
                                  : 'border-white/8 bg-slate-950/55 hover:border-white/15'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => openEditSkill(gIdx, sIdx)}
                                title="Edit skill icon & title"
                                className="cursor-pointer text-left"
                              >
                                <SkillBrandBadge
                                  name={skill}
                                  icon={group.skillIcons?.[skill]}
                                  theme="dark"
                                  compact
                                />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditSkill(gIdx, sIdx)}
                                aria-label={`Edit ${skill}`}
                                className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-teal-300 cursor-pointer"
                              >
                                <Pencil className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeSkill(gIdx, sIdx)}
                                aria-label={`Remove ${skill}`}
                                className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-500/20 hover:text-rose-300 cursor-pointer"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Clean Inline Add / Edit Skill Drawer */}
                  {isEditingThisGroup && skillForm && (
                    <div className="rounded-2xl border border-teal-400/35 bg-slate-950/92 p-5 sm:p-6 space-y-5 shadow-xl">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
                        <p className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-teal-300">
                          <Sparkles className="h-4 w-4" />
                          <span>
                            {skillForm.skillIdx === null
                              ? `Add Skill to "${group.name}"`
                              : `Edit Skill in "${group.name}"`}
                          </span>
                        </p>
                        <button
                          type="button"
                          onClick={() => setSkillForm(null)}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                          <span>Cancel</span>
                        </button>
                      </div>

                      <div className="grid gap-5 md:grid-cols-2">
                        {/* Skill Title */}
                        <div>
                          <label className="admin-label">Skill Title *</label>
                          <input
                            type="text"
                            value={skillForm.title}
                            onChange={(e) =>
                              setSkillForm((p) => (p ? { ...p, title: e.target.value } : p))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                commitSkillForm();
                              }
                            }}
                            placeholder="e.g., Python, Docker, Kotlin"
                            className="admin-input"
                          />
                        </div>

                        {/* Built-in Brand Icon Preset Picker */}
                        <div>
                          <label className="admin-label">Built-in Icon Preset</label>
                          <AdminGlassSelect
                            value={isPresetIcon(skillForm.icon) ? skillForm.icon : ''}
                            options={iconPresetOptions}
                            accent="teal"
                            searchable
                            searchPlaceholder="Search brand icon..."
                            ariaLabel="Built-in Icon Preset"
                            onChange={(val) =>
                              setSkillForm((p) => (p ? { ...p, icon: val } : p))
                            }
                          />
                        </div>

                        {/* Custom Icon Upload OR URL / Emoji */}
                        <div className="md:col-span-2">
                          <label className="admin-label">
                            Custom Icon (Upload PNG/SVG, Paste URL, or Type Emoji)
                          </label>
                          <div className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap">
                            <input
                              type="text"
                              value={
                                skillForm.icon.startsWith('data:image/')
                                  ? '[Uploaded Icon Image Ready ✓]'
                                  : skillForm.icon
                              }
                              onChange={(e) =>
                                setSkillForm((p) => (p ? { ...p, icon: e.target.value } : p))
                              }
                              placeholder="https://... or ⚡"
                              className="admin-input flex-1"
                            />
                            <label
                              title="Upload custom icon image (PNG, SVG, JPG, WebP)"
                              className="console-snappy inline-flex h-[2.7rem] shrink-0 items-center gap-2 rounded-[0.85rem] border border-teal-400/40 bg-teal-500/15 px-4 text-xs font-semibold text-teal-200 hover:bg-teal-500/25 cursor-pointer"
                            >
                              <ImagePlus className="h-4 w-4" />
                              <span>Upload Icon</span>
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                                onChange={handleUploadIcon}
                                className="hidden"
                              />
                            </label>
                          </div>
                        </div>
                      </div>

                      {/* Live Preview + Confirm Button */}
                      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Live Preview
                          </span>
                          <SkillBrandBadge
                            name={skillForm.title.trim() || 'Skill Title'}
                            icon={skillForm.icon}
                            theme="dark"
                          />
                          {skillForm.icon && (
                            <button
                              type="button"
                              onClick={() => setSkillForm((p) => (p ? { ...p, icon: '' } : p))}
                              className="text-xs text-slate-400 underline hover:text-rose-300 cursor-pointer"
                            >
                              Clear icon
                            </button>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={commitSkillForm}
                          className="console-snappy inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-teal-400 to-cyan-400 px-5 text-xs font-extrabold text-slate-950 shadow-md hover:opacity-95 cursor-pointer"
                        >
                          <Check className="h-4 w-4" />
                          <span>
                            {skillForm.skillIdx === null ? 'Add Skill' : 'Update Skill'}
                          </span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
