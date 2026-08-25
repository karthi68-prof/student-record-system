import { useEffect, useState, type FormEvent } from 'react';
import type { Student, StudentInput } from '@workspace/api-client-react';
import { Check, LoaderCircle, X } from 'lucide-react';

type StudentFormProps = {
  student?: Student;
  onSubmit: (data: StudentInput) => void;
  onCancel?: () => void;
  isPending?: boolean;
  submitLabel?: string;
  compact?: boolean;
};

const palette = ['#d77a5f', '#5b8f8a', '#c49a44', '#7896b8', '#9a789e', '#6f9d76'];
const blankForm: StudentInput = { studentId: '', firstName: '', lastName: '', email: '', phone: '', program: '', year: 1, status: 'active', gpa: 3.0, attendance: 90, joinedAt: new Date().toISOString().slice(0, 10), avatarColor: palette[0] };

export function StudentForm({ student, onSubmit, onCancel, isPending, submitLabel = 'Save record', compact }: StudentFormProps) {
  const [form, setForm] = useState<StudentInput>(blankForm);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    if (student) {
      setForm({ studentId: student.studentId, firstName: student.firstName, lastName: student.lastName, email: student.email, phone: student.phone ?? '', program: student.program, year: student.year, status: student.status, gpa: student.gpa, attendance: student.attendance, joinedAt: student.joinedAt.slice(0, 10), avatarColor: student.avatarColor ?? palette[0] });
    } else setForm(blankForm);
  }, [student]);

  const update = (key: keyof StudentInput, value: string | number) => setForm((current) => ({ ...current, [key]: value }));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const missing = [];
    if (!form.studentId.trim()) missing.push('Student ID');
    if (!form.firstName.trim()) missing.push('First name');
    if (!form.lastName.trim()) missing.push('Last name');
    if (!form.email.trim()) missing.push('Email');
    if (!form.program.trim()) missing.push('Program');
    if (missing.length) { setErrors(missing); return; }
    setErrors([]);
    onSubmit({ ...form, year: Number(form.year), gpa: Number(form.gpa), attendance: Number(form.attendance) });
  };

  const field = (label: string, key: keyof StudentInput, type = 'text', placeholder = '') => (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.12em] text-muted-foreground">{label}</span>
      <input data-testid={`input-student-${key}`} type={type} value={String(form[key] ?? '')} onChange={(event) => update(key, type === 'number' ? Number(event.target.value) : event.target.value)} placeholder={placeholder} min={key === 'year' ? 1 : key === 'gpa' ? 0 : key === 'attendance' ? 0 : undefined} max={key === 'year' ? 6 : key === 'gpa' ? 4 : key === 'attendance' ? 100 : undefined} step={key === 'gpa' ? '.01' : '1'} className="h-11 w-full rounded-xl border border-input bg-background/60 px-3.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:bg-card" />
    </label>
  );

  return (
    <form onSubmit={submit} className={compact ? 'space-y-5' : 'space-y-7'}>
      {errors.length > 0 && <div data-testid="status-form-error" className="rounded-xl border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm text-destructive">Please complete: {errors.join(', ')}.</div>}
      <div className="grid gap-4 sm:grid-cols-2">
        {field('Student ID', 'studentId', 'text', 'e.g. 2024-0187')}
        {field('Program', 'program', 'text', 'e.g. Environmental Design')}
        {field('First name', 'firstName', 'text', 'First name')}
        {field('Last name', 'lastName', 'text', 'Last name')}
        {field('Email', 'email', 'email', 'student@university.edu')}
        {field('Phone', 'phone', 'tel', '+1 555 010 2040')}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block"><span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.12em] text-muted-foreground">Year</span><select data-testid="select-student-year" value={form.year} onChange={(e) => update('year', Number(e.target.value))} className="h-11 w-full rounded-xl border border-input bg-background/60 px-3.5 text-sm">{[1,2,3,4,5,6].map((year) => <option key={year} value={year}>Year {year}</option>)}</select></label>
        <label className="block"><span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.12em] text-muted-foreground">Status</span><select data-testid="select-student-status" value={form.status} onChange={(e) => update('status', e.target.value)} className="h-11 w-full rounded-xl border border-input bg-background/60 px-3.5 text-sm"><option value="active">Active</option><option value="inactive">Inactive</option><option value="graduated">Graduated</option></select></label>
        {field('GPA', 'gpa', 'number', '0.00')}
        {field('Attendance %', 'attendance', 'number', '0')}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {field('Joined date', 'joinedAt', 'date')}
        <label className="block"><span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[.12em] text-muted-foreground">Profile color</span><div className="flex h-11 items-center gap-3 rounded-xl border border-input bg-background/60 px-3.5">{palette.map((color) => <button type="button" key={color} aria-label={`Choose profile color ${color}`} data-testid={`button-color-${color.slice(1)}`} onClick={() => update('avatarColor', color)} className={`h-5 w-5 rounded-full ${form.avatarColor === color ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''}`} style={{ backgroundColor: color }} />)}</div></label>
      </div>
      <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
        {onCancel && <button type="button" data-testid="button-cancel-student-form" onClick={onCancel} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border px-5 text-sm font-semibold hover:bg-muted"><X size={16} /> Cancel</button>}
        <button type="submit" data-testid="button-submit-student-form" disabled={isPending} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-bold text-primary-foreground shadow-[0_7px_16px_rgba(53,124,101,.2)] hover:bg-primary/90 disabled:cursor-wait disabled:opacity-60">{isPending ? <LoaderCircle size={16} className="animate-spin" /> : <Check size={16} />}{isPending ? 'Saving…' : submitLabel}</button>
      </div>
    </form>
  );
}