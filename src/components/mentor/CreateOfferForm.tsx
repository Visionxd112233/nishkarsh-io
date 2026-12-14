import React, { useState } from 'react';
import { AlertOctagon, CalendarPlus, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { SKILL_CATEGORIES } from '../../engine/skillSwapEngine';
import type {
  CreateOfferInput,
  EngineResult,
  SessionDuration,
  SkillCategory,
  SkillLevel,
  SkillOffer,
} from '../../engine/types';
import { formatDateTime } from '../../utils/formatters';

interface CreateOfferFormProps {
  now: number;
  onCreateOffer: (input: CreateOfferInput) => EngineResult<SkillOffer>;
}

function toLocalInputValue(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export const CreateOfferForm: React.FC<CreateOfferFormProps> = ({
  now,
  onCreateOffer,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Programming');
  const [level, setLevel] = useState<SkillLevel>('Intermediate');
  const [durationMinutes, setDurationMinutes] = useState<SessionDuration>(60);
  const [creditCost, setCreditCost] = useState<number>(3);
  const [slotInput, setSlotInput] = useState<string>(() =>
    toLocalInputValue(Date.now() + 3 * 60 * 60 * 1000)
  );
  const [slots, setSlots] = useState<number[]>([]);
  const [formError, setFormError] = useState<{ title: string; message: string } | null>(
    null
  );
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const addSlotTimestamp = (ts: number) => {
    setFormError(null);
    setFormSuccess(null);
    if (!Number.isFinite(ts) || ts <= Date.now()) {
      setFormError({
        title: 'PAST TIME SLOT REJECTED',
        message: 'Choose a future date and time within the next 7 days.',
      });
      return;
    }
    if (ts > Date.now() + 7 * 24 * 60 * 60 * 1000 + 60_000) {
      setFormError({
        title: 'HORIZON EXCEEDED',
        message: 'Slots must be scheduled within the next 7 days.',
      });
      return;
    }
    if (slots.includes(ts)) {
      setFormError({
        title: 'DUPLICATE SLOT REJECTED',
        message: 'That exact time slot is already in your schedule list.',
      });
      return;
    }
    const durMs = durationMinutes * 60_000;
    const overlapsExisting = slots.some(
      (s) => ts < s + durMs && s < ts + durMs
    );
    if (overlapsExisting) {
      setFormError({
        title: 'OVERLAPPING OFFER SLOTS',
        message: 'This slot overlaps another slot already added to this offer.',
      });
      return;
    }
    setSlots((prev) => [...prev, ts].sort((a, b) => a - b));
  };

  const handleAddFromInput = () => {
    if (!slotInput) {
      setFormError({
        title: 'INVALID DATE/TIME',
        message: 'Pick a valid date and time before adding a slot.',
      });
      return;
    }
    addSlotTimestamp(new Date(slotInput).getTime());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const res = onCreateOffer({
      title,
      description,
      category,
      level,
      durationMinutes,
      creditCost,
      slotStartTimes: slots,
    });

    if (!res.ok) {
      setFormError({ title: res.title, message: res.error });
      return;
    }

    setFormSuccess(`"${res.data.title}" published with ${res.data.slots.length} slot(s).`);
    setTitle('');
    setDescription('');
    setSlots([]);
  };

  return (
    <section className="comic-panel border-slate-300 dark:border-slate-700 bg-white dark:bg-[#11151C] p-5 shadow-comic-light dark:shadow-comic-dark space-y-4">
      <div className="border-b-2 border-slate-200 dark:border-slate-800 pb-3">
        <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400 font-bold">
          LATVERIAN FORGE
        </span>
        <h3 className="font-display text-2xl tracking-wide uppercase text-slate-900 dark:text-white leading-none mt-0.5">
          Create New Skill Offer
        </h3>
      </div>

      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 border-2 border-rose-500 bg-rose-500/10 p-3 text-rose-800 dark:text-rose-200"
        >
          <AlertOctagon className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-mono font-bold uppercase text-rose-600 dark:text-rose-400">
              {formError.title}
            </p>
            <p className="mt-0.5">{formError.message}</p>
          </div>
        </div>
      )}

      {formSuccess && (
        <div className="flex items-start gap-2.5 border-2 border-emerald-500 bg-emerald-500/10 p-3 text-emerald-800 dark:text-emerald-200 text-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
          <span>{formSuccess}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="offer-title" className="block text-xs font-mono uppercase font-bold mb-1">
            Skill Title
          </label>
          <input
            id="offer-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Graph Algorithms & Dijkstra Lab"
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#090B0E] border-2 border-slate-300 dark:border-slate-700 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label htmlFor="offer-desc" className="block text-xs font-mono uppercase font-bold mb-1">
            Session Summary
          </label>
          <textarea
            id="offer-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What students will learn and practice during this session..."
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#090B0E] border-2 border-slate-300 dark:border-slate-700 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="offer-cat" className="block text-xs font-mono uppercase font-bold mb-1">
              Category
            </label>
            <select
              id="offer-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as SkillCategory)}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#090B0E] border-2 border-slate-300 dark:border-slate-700"
            >
              {SKILL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="offer-level" className="block text-xs font-mono uppercase font-bold mb-1">
              Level
            </label>
            <select
              id="offer-level"
              value={level}
              onChange={(e) => setLevel(e.target.value as SkillLevel)}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#090B0E] border-2 border-slate-300 dark:border-slate-700"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="offer-dur" className="block text-xs font-mono uppercase font-bold mb-1">
              Duration
            </label>
            <select
              id="offer-dur"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value) as SessionDuration)}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#090B0E] border-2 border-slate-300 dark:border-slate-700 font-mono"
            >
              <option value={30}>30 minutes</option>
              <option value={60}>60 minutes</option>
            </select>
          </div>

          <div>
            <label htmlFor="offer-cost" className="block text-xs font-mono uppercase font-bold mb-1">
              Credit Cost (1–5)
            </label>
            <select
              id="offer-cost"
              value={creditCost}
              onChange={(e) => setCreditCost(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#090B0E] border-2 border-slate-300 dark:border-slate-700 font-mono"
            >
              {[1, 2, 3, 4, 5].map((c) => (
                <option key={c} value={c}>
                  {c} credit{c === 1 ? '' : 's'}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="border-2 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090B0E] p-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="offer-slot-picker" className="text-xs font-mono font-bold uppercase flex items-center gap-1.5">
              <CalendarPlus className="w-3.5 h-3.5 text-emerald-500" />
              Time Slots (Next 7 Days)
            </label>
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              {slots.length} added
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              id="offer-slot-picker"
              type="datetime-local"
              value={slotInput}
              onChange={(e) => setSlotInput(e.target.value)}
              className="flex-1 px-3 py-1.5 text-xs font-mono bg-white dark:bg-[#11151C] border-2 border-slate-300 dark:border-slate-700"
            />
            <button
              type="button"
              onClick={handleAddFromInput}
              className="inline-flex items-center justify-center gap-1 px-3 py-1.5 bg-slate-900 dark:bg-emerald-500 hover:bg-slate-800 dark:hover:bg-emerald-400 text-white dark:text-slate-950 text-xs font-mono font-bold uppercase transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Slot
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5 text-[11px]">
            {[
              { label: '+3h', offsetMs: 3 * 3600_000 },
              { label: '+1d', offsetMs: 24 * 3600_000 },
              { label: '+2d', offsetMs: 48 * 3600_000 },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  addSlotTimestamp(
                    Math.ceil((now + preset.offsetMs) / 60_000) * 60_000
                  )
                }
                className="px-2 py-1 border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#11151C] hover:border-emerald-500 font-mono text-slate-700 dark:text-slate-300"
              >
                {preset.label} quick slot
              </button>
            ))}
          </div>

          {slots.length > 0 && (
            <ul className="space-y-1.5">
              {slots.map((ts) => (
                <li
                  key={ts}
                  className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-white dark:bg-[#11151C] border border-emerald-500/40 text-xs font-mono"
                >
                  <span className="tabular-nums-mono">
                    {formatDateTime(ts)} ({durationMinutes}m)
                  </span>
                  <button
                    type="button"
                    onClick={() => setSlots((prev) => prev.filter((s) => s !== ts))}
                    aria-label="Remove slot"
                    className="text-rose-500 hover:text-rose-400 p-0.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          type="submit"
          className="w-full bevel-panel py-3 px-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-mono font-bold uppercase tracking-wider transition-all"
        >
          Publish Skill Offer
        </button>
      </form>
    </section>
  );
};
