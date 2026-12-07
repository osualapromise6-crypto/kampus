import { UNIVERSITIES } from '../data/universities';
import { Chip, Field, Select, Toggle } from './ui';
import Icon from './Icon';
import { naira, nairaShort } from '../lib/format';
import { cn } from '../lib/cn';

const TYPES = [
  { id: 'single', label: 'Single room' },
  { id: 'self-contained', label: 'Self-contained' },
  { id: 'shared', label: 'Shared apartment' },
  { id: 'hostel', label: 'Hostel' },
  { id: 'apartment', label: 'Apartment' },
];

export default function Filters({ f, set, onReset, resultCount, className }) {
  const toggleType = (id) =>
    set({ types: f.types.includes(id) ? f.types.filter((t) => t !== id) : [...f.types, id] });

  return (
    <div className={cn('space-y-lg', className)}>
      <div className="flex items-center justify-between gap-xs">
        <h2 className="flex items-center gap-xs text-body-lg font-semibold">
          <Icon name="sliders" size={18} />
          Filters
        </h2>
        <button onClick={onReset} className="cursor-pointer text-body-sm text-ink-soft underline underline-offset-2 transition-colors duration-fast hover:text-ink">
          Reset
        </button>
      </div>

      <Field label="University">
        <Select
          value={f.uniId}
          onChange={(v) => set({ uniId: v })}
          options={UNIVERSITIES.map((u) => ({ value: u.id, label: `${u.short} — ${u.city}` }))}
        />
      </Field>

      <Field label="Keyword">
        <div className="relative">
          <Icon name="search" size={15} className="pointer-events-none absolute left-md top-1/2 -translate-y-1/2 text-ink-soft" />
          <input
            value={f.q}
            onChange={(e) => set({ q: e.target.value })}
            placeholder="Area, name, amenity…"
            className="field pl-[38px]"
          />
        </div>
      </Field>

      <Field label={`Budget · ${nairaShort(f.min)} – ${nairaShort(f.max)}`}>
        <div className="mt-xs space-y-sm">
          <input
            type="range"
            min={0}
            max={2000000}
            step={25000}
            value={f.max}
            onChange={(e) => set({ max: Math.max(+e.target.value, f.min + 25000) })}
            aria-label="Maximum budget"
            className="w-full"
          />
          <div className="grid grid-cols-2 gap-xs">
            <div>
              <span className="mb-xxs block text-caption-md text-ink-soft">Min</span>
              <input
                type="number"
                value={f.min}
                step={25000}
                min={0}
                onChange={(e) => set({ min: Math.min(+e.target.value || 0, f.max - 25000) })}
                className="field"
              />
            </div>
            <div>
              <span className="mb-xxs block text-caption-md text-ink-soft">Max</span>
              <input
                type="number"
                value={f.max}
                step={25000}
                onChange={(e) => set({ max: Math.max(+e.target.value || 0, f.min + 25000) })}
                className="field"
              />
            </div>
          </div>
        </div>
      </Field>

      <Field label="Room type">
        <div className="flex flex-wrap gap-xs">
          {TYPES.map((t) => (
            <Chip key={t.id} on={f.types.includes(t.id)} onClick={() => toggleType(t.id)}>
              {t.label}
            </Chip>
          ))}
        </div>
      </Field>

      <Field label="Bedrooms">
        <div className="flex flex-wrap gap-xs">
          {[0, 1, 2, 3].map((n) => (
            <Chip key={n} on={f.bedrooms === n} onClick={() => set({ bedrooms: n })}>
              {n === 0 ? 'Any' : `${n}+`}
            </Chip>
          ))}
        </div>
      </Field>

      <Field label="Furnishing">
        <div className="flex flex-wrap gap-xs">
          {[
            { v: 'any', l: 'Any' },
            { v: 'yes', l: 'Furnished' },
            { v: 'no', l: 'Unfurnished' },
          ].map((o) => (
            <Chip key={o.v} on={f.furnished === o.v} onClick={() => set({ furnished: o.v })}>
              {o.l}
            </Chip>
          ))}
        </div>
      </Field>

      <Field label={`Max distance from campus · ${f.maxDistance} km`}>
        <input
          type="range"
          min={0.5}
          max={10}
          step={0.5}
          value={f.maxDistance}
          onChange={(e) => set({ maxDistance: +e.target.value })}
          aria-label="Maximum distance from campus"
          className="mt-xs w-full"
        />
      </Field>

      <Field label="Available from">
        <input
          type="date"
          value={f.availableFrom}
          onChange={(e) => set({ availableFrom: e.target.value })}
          className="field"
        />
      </Field>

      <Field label="Must have">
        <div className="space-y-sm">
          <Toggle id="f-elec" checked={f.electricity} onChange={(v) => set({ electricity: v })} label="Electricity" />
          <Toggle id="f-water" checked={f.water} onChange={(v) => set({ water: v })} label="Running water" />
          <Toggle id="f-ver" checked={f.verifiedOnly} onChange={(v) => set({ verifiedOnly: v })} label="Verified listings only" />
        </div>
      </Field>

      {typeof resultCount === 'number' && (
        <p className="rounded-md bg-cloud px-md py-sm text-body-sm">
          <span className="font-semibold">{resultCount}</span> homes match — from{' '}
          {resultCount > 0 ? naira(f.min) : '—'}
        </p>
      )}
    </div>
  );
}
