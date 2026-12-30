import { useState, type ChangeEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ImagePlus,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { SkillGroup } from '@/data/portfolio';
import { SKILL_ICON_PRESETS, SkillBrandBadge } from '@/components/ui/SkillBrandBadge';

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
    const next: SkillGroup = {
      name: 'New Skill Category',
      description: 'Short subtitle describing this skill group.',
      skills: [],
      skillIcons: {},
    };
    onChange([...skillGroups, next]);
    setSkillForm({
      groupIdx: skillGroups.length,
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
  };

  const moveCategory = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= skillGroups.length) return;
    const copy = [...skillGroups];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    onChange(copy);
    if (skillForm) setSkillForm(null);
  };

  const openAddSkill = (groupIdx: number) => {
    setSkillForm({ groupIdx, skillIdx: null, title: '', icon: '' });
  };

  const openEditSkill = (groupIdx: number, skillIdx: number) => {
    const group = skillGroups[groupIdx];
    const title = group.skills[skillIdx];
    const icon = group.skillIcons?.[title] || '';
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-[var(--font-display)] text-lg font-bold text-white">
            Technical Skills &amp; Subtitles
          </h3>
          <p className="text-xs text-slate-400">
            Manage all skill categories, subtitles, and individual skills with custom icons &amp; titles. Click <strong>Save Changes</strong> above to sync to both Simple View &amp; 3D View.
          </p>
        </div>
        <button
          type="button"
          onClick={addCategory}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-500/20 px-3.5 py-2 text-xs font-bold text-teal-200 ring-1 ring-teal-400/40 hover:bg-teal-500/30 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Skill Category</span>
        </button>
      </div>

      <div className="space-y-5">
        {skillGroups.map((group, gIdx) => {
          const isEditingThisGroup = skillForm?.groupIdx === gIdx;

          return (
            <div
              key={`skill-group-${gIdx}`}
              className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 sm:p-5 space-y-4"
            >
              {/* Category Header: Title + Subtitle + Reorder / Delete */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="grid flex-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-wider text-teal-300">
                      Category 0{gIdx + 1} · Title
                    </label>
                    <input
                      type="text"
                      value={group.name}
                      onChange={(e) => updateGroup(gIdx, { name: e.target.value })}
                      placeholder="e.g., Languages, Frameworks & Backend"
                      className="h-9 w-full rounded-xl border border-white/10 bg-slate-900 px-3 text-xs font-semibold text-white outline-none focus:border-teal-400"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Subtitle / Description
                    </label>
                    <input
                      type="text"
                      value={group.description}
                      onChange={(e) => updateGroup(gIdx, { description: e.target.value })}
                      placeholder="e.g., Core languages for mobile, backend, and databases."
                      className="h-9 w-full rounded-xl border border-white/10 bg-slate-900 px-3 text-xs text-slate-200 outline-none focus:border-teal-400"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1.5 sm:pt-5">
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
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Skills List with Live Icon + Title Preview */}
              <div className="space-y-2.5 border-t border-white/10 pt-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Skills ({group.skills.length}) — click any skill to edit icon &amp; title
                  </span>
                  <button
                    type="button"
                    onClick={() => openAddSkill(gIdx)}
                    className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-teal-200 hover:bg-teal-500/25 cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                    <span>Add Skill</span>
                  </button>
                </div>

                {group.skills.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-white/10 px-4 py-3 text-center text-xs text-slate-500">
                    No skills in this category yet. Click &quot;Add Skill&quot; to add an icon and title.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {group.skills.map((skill, sIdx) => {
                      const isSelected =
                        skillForm?.groupIdx === gIdx && skillForm?.skillIdx === sIdx;
                      return (
                        <div
                          key={`${skill}-${sIdx}`}
                          className={`group/item inline-flex items-center gap-1 rounded-xl p-0.5 transition-all ${
                            isSelected ? 'ring-2 ring-teal-400 bg-teal-500/10' : ''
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
                            className="flex h-6 w-6 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-teal-300 cursor-pointer"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeSkill(gIdx, sIdx)}
                            aria-label={`Remove ${skill}`}
                            className="flex h-6 w-6 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-500/20 hover:text-rose-300 cursor-pointer"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Inline Add / Edit Skill Drawer (Title + Icon Picker / Upload / URL / Emoji + Live Preview) */}
              {isEditingThisGroup && skillForm && (
                <div className="rounded-2xl border border-teal-400/35 bg-slate-900/95 p-4 space-y-3.5 shadow-lg">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-teal-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>
                        {skillForm.skillIdx === null
                          ? `Add Skill to "${group.name}"`
                          : `Edit Skill in "${group.name}"`}
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={() => setSkillForm(null)}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-slate-400 hover:bg-white/5 hover:text-white cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Cancel</span>
                    </button>
                  </div>

                  <div className="grid gap-3 md:grid-cols-12">
                    {/* Skill Title */}
                    <div className="md:col-span-4">
                      <label className="mb-1 block text-[11px] font-medium text-slate-300">
                        Skill Title *
                      </label>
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
                        className="h-9 w-full rounded-xl border border-white/15 bg-slate-950 px-3 text-xs text-white outline-none focus:border-teal-400"
                      />
                    </div>

                    {/* Built-in Brand Icon Preset Picker */}
                    <div className="md:col-span-4">
                      <label className="mb-1 block text-[11px] font-medium text-slate-300">
                        Built-in Icon Preset
                      </label>
                      <select
                        value={isPresetIcon(skillForm.icon) ? skillForm.icon : ''}
                        onChange={(e) =>
                          setSkillForm((p) => (p ? { ...p, icon: e.target.value } : p))
                        }
                        className="h-9 w-full rounded-xl border border-white/15 bg-slate-950 px-3 text-xs text-white outline-none focus:border-teal-400"
                      >
                        <option value="">Auto-match by Title (default)</option>
                        {SKILL_ICON_PRESETS.map((preset) => (
                          <option key={preset} value={preset}>
                            {preset}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Custom Icon Upload OR URL / Emoji */}
                    <div className="md:col-span-4">
                      <label className="mb-1 block text-[11px] font-medium text-slate-300">
                        Custom Icon (Upload, URL, or Emoji)
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={
                            skillForm.icon.startsWith('data:image/')
                              ? '[Uploaded Icon Image]'
                              : skillForm.icon
                          }
                          onChange={(e) =>
                            setSkillForm((p) => (p ? { ...p, icon: e.target.value } : p))
                          }
                          placeholder="https://... or ⚡"
                          className="h-9 min-w-0 flex-1 rounded-xl border border-white/15 bg-slate-950 px-3 text-xs text-white outline-none focus:border-teal-400"
                        />
                        <label
                          title="Upload custom icon image (PNG, SVG, JPG, WebP)"
                          className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl border border-teal-400/40 bg-teal-500/15 px-2.5 text-[11px] font-semibold text-teal-200 hover:bg-teal-500/25 cursor-pointer"
                        >
                          <ImagePlus className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Upload</span>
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
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                        Live Preview:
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
                          className="text-[11px] text-slate-400 underline hover:text-rose-300 cursor-pointer"
                        >
                          Clear icon
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={commitSkillForm}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-teal-400 to-cyan-400 px-4 text-xs font-bold text-slate-950 shadow-md hover:opacity-95 cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>
                        {skillForm.skillIdx === null ? 'Add Skill' : 'Update Skill'}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
