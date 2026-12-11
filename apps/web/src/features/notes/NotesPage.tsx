import { useEffect, useId, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Form, Link, useActionData, useLoaderData, useNavigation } from 'react-router';
import { NOTE_MAX_LENGTH } from '@ft/shared';
import type { notesAction, notesLoader } from './notes.data';

/**
 * EXAMPLE feature (adding-a-feature.md): post a short note, see the list.
 * The data comes from the route's loader; the form goes to the route's action.
 */
export function NotesPage() {
  // Your feature: your own namespace first, e.g. useTranslation(['content', 'errors'])
  const { t, i18n } = useTranslation(['common', 'errors']);
  const { items, page, pageSize, total } = useLoaderData<typeof notesLoader>();
  const result = useActionData<typeof notesAction>();
  const sending = useNavigation().state === 'submitting';

  // Empty the form once the note is saved
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (result?.ok) formRef.current?.reset();
  }, [result]);

  const ids = { text: useId(), hint: useId(), error: useId() };
  const textError = result?.fieldErrors?.text?.[0];
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const date = new Intl.DateTimeFormat(i18n.resolvedLanguage, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <section>
      <h1>{t('notes.title')}</h1>
      <p>{t('notes.intro')}</p>

      {/* noValidate: our checks run in the action, with translated messages */}
      <Form method="post" ref={formRef} noValidate>
        <label htmlFor={ids.text}>{t('notes.form.label')}</label>
        <textarea
          id={ids.text}
          name="text"
          rows={3}
          aria-invalid={textError ? true : undefined}
          aria-describedby={textError ? `${ids.hint} ${ids.error}` : ids.hint}
        />
        <p id={ids.hint}>{t('notes.form.hint', { count: NOTE_MAX_LENGTH })}</p>
        {textError && <p id={ids.error}>{textError}</p>}
        {result?.formError && <p role="alert">{t(result.formError)}</p>}
        <button type="submit" disabled={sending}>
          {sending ? t('notes.form.sending') : t('notes.form.submit')}
        </button>
      </Form>

      <h2>{t('notes.list.count', { count: total })}</h2>
      {items.length === 0 ? (
        <p>{t('notes.list.empty')}</p>
      ) : (
        <ul>
          {items.map((note) => (
            <li key={note.id}>
              <p>{note.text}</p>
              <time dateTime={note.createdAt}>{date.format(new Date(note.createdAt))}</time>
            </li>
          ))}
        </ul>
      )}

      {pageCount > 1 && (
        <nav aria-label={t('notes.list.pages')}>
          {page > 1 && <Link to={`?page=${page - 1}`}>{t('notes.list.previous')}</Link>}{' '}
          <span>{t('notes.list.page', { page, pageCount })}</span>{' '}
          {page < pageCount && <Link to={`?page=${page + 1}`}>{t('notes.list.next')}</Link>}
        </nav>
      )}
    </section>
  );
}
