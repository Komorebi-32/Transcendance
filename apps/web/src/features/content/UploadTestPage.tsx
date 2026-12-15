/**
 * A test page for the upload field, with no back end: the upload is simulated.
 * Open it at /content/upload-test. Temporary: delete it when POST /files exists.
 *
 * It doubles as a TypeScript tour: each "TS:" comment names the concept used.
 */
import { FILE_MAX_SIZE, FILE_MIME_TYPES } from '@ft/shared';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiRequestError } from '../../app/api/api-error';
import { formatFileSize } from '../../ui/file-size';
// TS: `import type` brings in types only. They vanish at compile time, so no JS is imported.
import { UploadField, type UploadedFile, type UploadOptions } from '../../ui/UploadField';

// TS: a union of string literals. Only these three values are allowed:
// `useState<Outcome>('unsupported')` would be a compile error.
type Outcome = 'success' | 'server-error' | 'network-error';

// TS: an object type. `readonly` forbids reassigning a field after creation.
interface LogEntry {
  readonly time: Date;
  readonly message: string;
}

// TS: a generic function. `<T>` is a type parameter: whatever `value` is,
// the promise resolves to the same type. `wait(10, 'a')` is a Promise<string>.
function wait<T>(ms: number, value: T, signal: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve(value), ms);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}

// TS: `Record<K, V>` maps every key of K to a V. Since K is the Outcome union,
// forgetting one of the three outcomes here is a compile error.
const outcomeLabels: Record<Outcome, string> = {
  success: 'Succeeds',
  'server-error': 'The server fails (500)',
  'network-error': 'The network fails',
};

export function UploadTestPage() {
  const { t, i18n } = useTranslation('content');
  // TS: the type argument tells useState what the state can hold.
  // Without it, TS would infer `never[]` from the empty array and refuse any entry.
  const [log, setLog] = useState<LogEntry[]>([]);
  const [outcome, setOutcome] = useState<Outcome>('success');

  const addLog = (message: string) =>
    setLog((entries) => [{ time: new Date(), message }, ...entries]);

  // TS: this function has the exact type UploadField expects for its `upload` prop:
  // (file: File, options: UploadOptions) => Promise<UploadedFile>.
  // Remove the return type or return `{ id: 42 }` and the <UploadField> below goes red.
  async function fakeUpload(
    file: File,
    { onProgress, signal }: UploadOptions,
  ): Promise<UploadedFile> {
    addLog(
      `Picked "${file.name}" (${file.type || 'unknown type'}, ${formatFileSize(file.size, i18n.resolvedLanguage)})`,
    );

    // The same checks as uploadFile in upload.data.ts, with the shared rules.
    if (!FILE_MIME_TYPES.includes(file.type))
      throw new ApiRequestError({
        statusCode: 415,
        code: 'unsupported_media_type',
        message: 'Unsupported file type',
      });
    if (file.size > FILE_MAX_SIZE)
      throw new ApiRequestError({
        statusCode: 413,
        code: 'payload_too_large',
        message: 'File too large',
      });

    // Ten steps of 200 ms: a two-second fake upload.
    for (let step = 1; step <= 10; step++) {
      await wait(200, undefined, signal);
      onProgress(step / 10);
    }

    // TS: narrowing. Inside each `case`, TS knows `outcome` is that one literal.
    switch (outcome) {
      case 'server-error':
        throw new ApiRequestError({
          statusCode: 500,
          code: 'internal',
          message: 'Simulated server error',
        });
      case 'network-error':
        throw new ApiRequestError({
          statusCode: 0,
          code: 'network',
          message: 'Simulated network error',
        });
      case 'success': {
        const id = crypto.randomUUID();
        addLog(`Uploaded, id ${id}`);
        return { id };
      }
    }
    // TS: no `return` needed here. TS sees the switch covers every Outcome,
    // so this line is unreachable. Add a fourth outcome and TS will complain.
  }

  async function fakeRemove(id: string): Promise<void> {
    await wait(300, undefined, new AbortController().signal);
    addLog(`Removed ${id}`);
  }

  return (
    <section>
      <h1>Upload field test</h1>
      <p>
        No file is sent: the upload is simulated. PNG, JPEG or PDF, up to{' '}
        {formatFileSize(FILE_MAX_SIZE, i18n.resolvedLanguage)}.
      </p>

      <fieldset>
        <legend>After the progress bar, the upload…</legend>
        {/* TS: `as Outcome[]` is a type assertion. Object.keys always returns string[],
            so we tell TS these strings are really Outcomes. Use it sparingly: TS trusts you. */}
        {(Object.keys(outcomeLabels) as Outcome[]).map((value) => (
          <label key={value} style={{ display: 'block' }}>
            <input
              type="radio"
              name="outcome"
              checked={outcome === value}
              onChange={() => setOutcome(value)}
            />{' '}
            {outcomeLabels[value]}
          </label>
        ))}
      </fieldset>

      <UploadField
        label={t('addContent.file.label')}
        hint={t('addContent.file.hint')}
        accept="image/png,image/jpeg,application/pdf"
        upload={fakeUpload}
        remove={fakeRemove}
      />

      <h2>Log</h2>
      <ul>
        {log.map((entry) => (
          <li key={entry.time.getTime() + entry.message}>
            {entry.time.toLocaleTimeString(i18n.resolvedLanguage)}: {entry.message}
          </li>
        ))}
      </ul>
    </section>
  );
}
