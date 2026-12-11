import { ArrowDown, ArrowUp, ChevronRight, FileText, Plus, Trash2 } from 'lucide-react';
import { useId, useRef, useState, type ReactNode } from 'react';
import { asset } from '@/cms/content';
import { TechIcon, techIcons } from '@/components/site/tech-icon';
import { cn } from '@/lib/utils';
import { MediaDialog } from './media-picker';
import { Button, inputClass } from './ui';

/** A field described in app/Support/ContentSchema.php. */
export interface Field {
    type: 'text' | 'textarea' | 'email' | 'url' | 'image' | 'file' | 'icon' | 'number' | 'bool' | 'tags' | 'paragraphs' | 'select' | 'group' | 'list';
    label: string;
    help?: string;
    required?: boolean;
    /** Suggested length; shows a counter. */
    ideal?: number;
    options?: Record<string, string> | string[];
    fields?: Record<string, Field>;
    titleField?: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Value = any;

interface FieldProps {
    field: Field;
    value: Value;
    path: string;
    errors: Record<string, string>;
    onChange: (value: Value) => void;
}

export function FieldGroup({ fields, value, path, errors, onChange }: Omit<FieldProps, 'field'> & { fields: Record<string, Field> }) {
    return (
        <div className="space-y-6">
            {Object.entries(fields).map(([key, field]) => (
                <FieldEditor
                    key={key}
                    field={field}
                    value={value?.[key]}
                    path={path ? `${path}.${key}` : key}
                    errors={errors}
                    onChange={(next) => onChange({ ...value, [key]: next })}
                />
            ))}
        </div>
    );
}

export function FieldEditor(props: FieldProps) {
    const { field, value, path, errors, onChange } = props;
    const id = useId();
    const error = errors[path];
    const described = [field.help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
    const common = { id, 'aria-invalid': error ? true : undefined, 'aria-describedby': described };

    if (field.type === 'group') {
        // The server only renames keys on schema changes, so a missing value is an empty group.
        return (
            <fieldset className="rounded-xl border border-border p-4 sm:p-5">
                <legend className="px-2 text-sm font-semibold">{field.label}</legend>
                <FieldGroup fields={field.fields!} value={value ?? {}} path={path} errors={errors} onChange={onChange} />
            </fieldset>
        );
    }
    if (field.type === 'list') return <ListEditor {...props} />;
    if (field.type === 'bool') {
        return (
            <label className="flex min-h-10 cursor-pointer items-center justify-between gap-4 text-sm font-medium">
                {field.label}
                <input type="checkbox" role="switch" checked={!!value} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
                <span
                    aria-hidden
                    className="relative h-6 w-11 shrink-0 rounded-full bg-foreground/25 transition-colors peer-checked:bg-emerald-600 peer-focus-visible:ring-2 peer-focus-visible:ring-foreground/50 after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5"
                />
            </label>
        );
    }

    let control: ReactNode;
    switch (field.type) {
        case 'textarea':
            control = <textarea {...common} rows={Math.min(8, Math.max(2, Math.ceil((value ?? '').length / 60) + (value ?? '').split('\n').length - 1))} className={inputClass} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
            break;
        case 'tags':
            control = <textarea {...common} rows={Math.min(10, Math.max(3, (value ?? []).length + 1))} className={inputClass} value={(value ?? []).join('\n')} onChange={(e) => onChange(e.target.value.split('\n'))} />;
            break;
        case 'paragraphs':
            control = <textarea {...common} rows={10} className={inputClass} value={(value ?? []).join('\n\n')} onChange={(e) => onChange(e.target.value.split('\n\n'))} />;
            break;
        case 'select':
            control = (
                <select {...common} className={inputClass} value={String(value)} onChange={(e) => onChange(/^\d+$/.test(e.target.value) ? Number(e.target.value) : e.target.value)}>
                    {Object.entries(field.options ?? {}).map(([key, label]) => (
                        <option key={key} value={key}>
                            {label}
                        </option>
                    ))}
                </select>
            );
            break;
        case 'icon':
            control = (
                <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border">
                        <TechIcon name={value} className="text-xl" />
                    </span>
                    <select {...common} className={inputClass} value={techIcons[value] ? value : 'FaCode'} onChange={(e) => onChange(e.target.value)}>
                        {Object.keys(techIcons)
                            .map((name) => [name, name.replace(/^(Fa|Si)/, '').replace('dot', '.').replace(/Alt$|Square$/, '')])
                            .sort((a, b) => a[1].localeCompare(b[1]))
                            .map(([name, label]) => (
                                <option key={name} value={name}>
                                    {label === 'Code' ? 'Code (general)' : label}
                                </option>
                            ))}
                    </select>
                </div>
            );
            break;
        case 'image':
        case 'file':
            control = <MediaField common={common} kind={field.type} value={value ?? ''} onChange={onChange} />;
            break;
        default:
            control = (
                <input
                    {...common}
                    type={field.type === 'number' ? 'number' : field.type === 'email' ? 'email' : field.type === 'url' ? 'url' : 'text'}
                    min={field.type === 'number' ? 0 : undefined}
                    className={inputClass}
                    value={value ?? ''}
                    onChange={(e) => onChange(field.type === 'number' && e.target.value !== '' ? Number(e.target.value) : e.target.value)}
                />
            );
    }

    const length = typeof value === 'string' ? value.length : 0;

    return (
        <div data-error={error ? '' : undefined}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3">
                <label htmlFor={id} className="text-sm font-medium">
                    {field.label}
                </label>
                {field.ideal && (
                    <span className={cn('text-xs tabular-nums', length > field.ideal ? 'text-amber-700 dark:text-amber-400' : 'text-foreground/60')}>
                        {length} of {field.ideal}
                        {length > field.ideal && ', Google may cut it off'}
                    </span>
                )}
            </div>
            {control}
            {field.help && (
                <p id={`${id}-help`} className="mt-1.5 text-xs text-foreground/65">
                    {field.help}
                </p>
            )}
            {error && (
                <p id={`${id}-error`} className="mt-1.5 text-sm text-red-600 dark:text-red-400">
                    {error}
                </p>
            )}
        </div>
    );
}

function MediaField({ common, kind, value, onChange }: { common: object; kind: 'image' | 'file'; value: string; onChange: (value: string) => void }) {
    const [open, setOpen] = useState(false);

    return (
        <div className="flex items-center gap-4">
            <div className="flex h-20 w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-foreground/5 p-1 text-center text-xs text-foreground/60">
                {!value ? kind === 'image' ? 'Current photo' : 'No file' : kind === 'image' ? <img src={asset(value)} alt="" className="h-full w-full rounded object-contain" /> : <FileText className="h-7 w-7" aria-label={value.split('/').pop()} />}
            </div>
            <div className="flex flex-wrap gap-2">
                <button {...common} type="button" onClick={() => setOpen(true)} className="inline-flex min-h-10 items-center rounded-lg border border-border px-3.5 text-sm font-medium hover:bg-foreground/5">
                    {value ? 'Change' : 'Choose'}
                </button>
                {value && (
                    <Button variant="ghost" onClick={() => onChange('')}>
                        Remove
                    </Button>
                )}
            </div>
            {open && <MediaDialog accept={kind === 'image' ? 'image' : 'pdf'} onPick={onChange} onClose={() => setOpen(false)} />}
        </div>
    );
}

const emptyValue = (field: Field): Value => {
    switch (field.type) {
        case 'group':
            return emptyItem(field.fields!);
        case 'list':
        case 'tags':
        case 'paragraphs':
            return [];
        case 'bool':
            return false;
        case 'number':
            return 0;
        case 'icon':
            return 'FaCode';
        case 'select': {
            const first = Object.keys(field.options ?? {})[0];
            return /^\d+$/.test(first) ? Number(first) : first;
        }
        default:
            return '';
    }
};

const emptyItem = (fields: Record<string, Field>): Value => Object.fromEntries(Object.entries(fields).map(([key, field]) => [key, emptyValue(field)]));

let nextId = 0;

function ListEditor({ field, value, path, errors, onChange }: FieldProps) {
    const items: Value[] = value ?? [];
    // Stable ids so a card stays open, and keeps focus, while it is moved.
    const ids = useRef<number[]>([]);
    while (ids.current.length < items.length) ids.current.push(nextId++);
    ids.current.length = items.length;

    const [open, setOpen] = useState<number | null>(null);
    const singular = field.label.replace(/ies$/, 'y').replace(/s$/, '').toLowerCase();

    const move = (from: number, to: number) => {
        const next = [...items];
        next.splice(to, 0, ...next.splice(from, 1));
        ids.current.splice(to, 0, ...ids.current.splice(from, 1));
        onChange(next);
    };
    const remove = (index: number) => {
        ids.current.splice(index, 1);
        onChange(items.filter((_, i) => i !== index));
    };
    const add = () => {
        const id = nextId++;
        ids.current.push(id);
        setOpen(id);
        onChange([...items, emptyItem(field.fields!)]);
    };

    return (
        <section>
            <div className="mb-2 flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold">
                    {field.label} <span className="font-normal text-foreground/60">({items.length})</span>
                </h3>
            </div>
            <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border">
                {items.map((item, i) => {
                    const id = ids.current[i];
                    const hasError = Object.keys(errors).some((key) => key.startsWith(`${path}.${i}.`));
                    const expanded = open === id || hasError;
                    const title = item?.[field.titleField ?? ''] || `New ${singular}`;
                    return (
                        <li key={id} data-error={hasError ? '' : undefined}>
                            <div className="flex items-center gap-0.5 pr-1.5">
                                <button
                                    type="button"
                                    aria-expanded={expanded}
                                    onClick={() => setOpen(open === id ? null : id)}
                                    className="flex min-h-12 min-w-0 flex-1 items-center gap-2 px-3 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-foreground/40 focus-visible:ring-inset"
                                >
                                    <ChevronRight className={cn('h-4 w-4 shrink-0 text-foreground/55 transition-transform', expanded && 'rotate-90')} aria-hidden />
                                    <span className={cn('truncate', hasError && 'text-red-600 dark:text-red-400')}>{title}</span>
                                </button>
                                <Button variant="ghost" className="w-9 px-0" disabled={i === 0} onClick={() => move(i, i - 1)} aria-label={`Move ${title} up`}>
                                    <ArrowUp className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" className="w-9 px-0" disabled={i === items.length - 1} onClick={() => move(i, i + 1)} aria-label={`Move ${title} down`}>
                                    <ArrowDown className="h-4 w-4" />
                                </Button>
                                <Button variant="danger" className="w-9 px-0" onClick={() => window.confirm(`Remove "${title}"?`) && remove(i)} aria-label={`Remove ${title}`}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                            {expanded && (
                                <div className="border-t border-border bg-foreground/[0.025] p-4 sm:p-5">
                                    <FieldGroup
                                        fields={field.fields!}
                                        value={item}
                                        path={`${path}.${i}`}
                                        errors={errors}
                                        onChange={(next) => onChange(items.map((old, n) => (n === i ? next : old)))}
                                    />
                                </div>
                            )}
                        </li>
                    );
                })}
                <li>
                    <button
                        type="button"
                        onClick={add}
                        className="flex min-h-12 w-full items-center gap-2 px-3 text-sm font-medium text-foreground/75 outline-none hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-foreground/40 focus-visible:ring-inset"
                    >
                        <Plus className="h-4 w-4" aria-hidden />
                        Add {singular}
                    </button>
                </li>
            </ul>
        </section>
    );
}
