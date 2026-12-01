'use client';

import { createContext, use, useActionState, useState } from 'react';
import { useFormStatus } from 'react-dom';
import type { FormState } from '../actions';
import { buttonStyles } from './ui';

// Form building blocks for the admin.
//
// <AdminForm> runs a server action and keeps its result (errors and the
// submitted values) in context. Fields read that context, so after a failed
// save they show their error and keep what the user typed.

const FormStateContext = createContext<FormState>({});

export function AdminForm({
  action,
  submitLabel,
  children,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  submitLabel: string;
  children: React.ReactNode;
}) {
  const [state, formAction] = useActionState(action, {});
  return (
    <form action={formAction} className='flex flex-col gap-5'>
      {state.error && (
        <p
          role='alert'
          className='rounded-md border border-red-300 bg-red-50 p-3 text-red-800'
        >
          {state.error}
        </p>
      )}
      <FormStateContext value={state}>{children}</FormStateContext>
      <div>
        <SubmitButton label={submitLabel} />
      </div>
    </form>
  );
}

function SubmitButton({
  label,
  variant = 'primary',
}: {
  label: string;
  variant?: 'primary' | 'danger';
}) {
  const { pending } = useFormStatus();
  return (
    <button type='submit' disabled={pending} className={buttonStyles[variant]}>
      {pending ? 'Saving…' : label}
    </button>
  );
}

function useField(name: string, defaultValue: string) {
  const state = use(FormStateContext);
  return {
    value: state.values?.[name] ?? defaultValue,
    error: state.fieldErrors?.[name],
  };
}

const inputStyle =
  'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-base focus:border-base-blue focus:ring-2 focus:ring-base-blue/30 focus:outline-none aria-invalid:border-red-500';

function FieldShell({
  name,
  label,
  hint,
  error,
  children,
}: {
  name: string;
  label: string;
  hint?: React.ReactNode;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className='flex flex-col gap-1'>
      <label htmlFor={name} className='font-medium text-gray-800'>
        {label}
      </label>
      {children}
      {hint && !error && <p className='text-sm text-gray-500'>{hint}</p>}
      {error && (
        <p id={`${name}-error`} className='text-sm text-red-700'>
          {error}
        </p>
      )}
    </div>
  );
}

export function TextField({
  name,
  label,
  defaultValue = '',
  hint,
  type = 'text',
  required,
  placeholder,
}: {
  name: string;
  label: string;
  defaultValue?: string;
  hint?: React.ReactNode;
  type?: 'text' | 'email' | 'url' | 'date' | 'time';
  required?: boolean;
  placeholder?: string;
}) {
  const { value, error } = useField(name, defaultValue);
  return (
    <FieldShell name={name} label={label} hint={hint} error={error}>
      <input
        id={name}
        name={name}
        // Re-mount when the server returns new values so they show up.
        key={value}
        type={type}
        defaultValue={value}
        required={required}
        placeholder={placeholder}
        step={type === 'time' ? 300 : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
        className={inputStyle}
      />
    </FieldShell>
  );
}

export function TextArea({
  name,
  label,
  defaultValue = '',
  hint,
  rows = 4,
}: {
  name: string;
  label: string;
  defaultValue?: string;
  hint?: React.ReactNode;
  rows?: number;
}) {
  const { value, error } = useField(name, defaultValue);
  return (
    <FieldShell name={name} label={label} hint={hint} error={error}>
      <textarea
        id={name}
        name={name}
        key={value}
        rows={rows}
        defaultValue={value}
        aria-invalid={error ? true : undefined}
        className={inputStyle}
      />
    </FieldShell>
  );
}

export function Select({
  name,
  label,
  options,
  defaultValue = '',
  hint,
  placeholder,
}: {
  name: string;
  label: string;
  options: { value: string; label: string }[];
  defaultValue?: string;
  hint?: React.ReactNode;
  placeholder?: string;
}) {
  const { value, error } = useField(name, defaultValue);
  return (
    <FieldShell name={name} label={label} hint={hint} error={error}>
      <select
        id={name}
        name={name}
        key={value}
        defaultValue={value}
        aria-invalid={error ? true : undefined}
        className={inputStyle}
      >
        {placeholder && <option value=''>{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

export function Checkbox({
  name,
  label,
  defaultChecked = false,
  hint,
}: {
  name: string;
  label: string;
  defaultChecked?: boolean;
  hint?: React.ReactNode;
}) {
  const { value, error } = useField(name, defaultChecked ? 'on' : '');
  const checked = value === 'on';
  return (
    <div className='flex flex-col gap-1'>
      <label className='flex items-start gap-3'>
        <input
          type='checkbox'
          name={name}
          key={String(checked)}
          defaultChecked={checked}
          className='mt-1 h-5 w-5 accent-dark-blue'
        />
        <span>
          <span className='font-medium text-gray-800'>{label}</span>
          {hint && <span className='block text-sm text-gray-500'>{hint}</span>}
        </span>
      </label>
      {error && <p className='text-sm text-red-700'>{error}</p>}
    </div>
  );
}

// "Delete" button that asks for confirmation inline before submitting.
export function ConfirmDelete({
  action,
  label = 'Delete',
  warning,
}: {
  action: () => Promise<void>;
  label?: string;
  warning: React.ReactNode;
}) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type='button'
        onClick={() => setConfirming(true)}
        className='font-medium text-red-700 underline-offset-2 hover:underline'
      >
        {label}…
      </button>
    );
  }

  return (
    <div
      role='alertdialog'
      aria-label='Confirm delete'
      className='rounded-lg border border-red-300 bg-red-50 p-4'
    >
      <p className='text-red-900'>{warning}</p>
      <form action={action} className='mt-3 flex flex-wrap gap-3'>
        <SubmitButton label={`Yes, ${label.toLowerCase()}`} variant='danger' />
        <button
          type='button'
          onClick={() => setConfirming(false)}
          className={buttonStyles.secondary}
        >
          Cancel
        </button>
      </form>
    </div>
  );
}
