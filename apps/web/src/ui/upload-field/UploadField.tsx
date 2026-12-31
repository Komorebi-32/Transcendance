import { useEffect, useId, useRef, useState, type DragEvent } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { errorMessageKey } from '../../app/api/api-error';
import { Icon } from '../icons/Icon';
import { formatFileSize } from './file-size';
import './upload-field.css';

export interface UploadedFile {
  id: string;
}

export interface UploadOptions {
  /** Call it as the file is sent, with the part already sent: 0 to 1. */
  onProgress: (progress: number) => void;
  /** Aborted when the member leaves the page. */
  signal: AbortSignal;
}

interface UploadFieldProps {
  label: string;
  /** The accepted formats and size, shown in the drop zone. */
  hint: string;
  /** The formats the file picker offers. A dropped file can still be anything: check it in `upload`. */
  accept: string;
  /** Checks and sends the file. To refuse it, throw an ApiRequestError: its message shows under the field. */
  upload: (file: File, options: UploadOptions) => Promise<UploadedFile>;
  /** Deletes the uploaded file. */
  remove: (id: string) => Promise<void>;
  /** Called with the file's id once it is uploaded, and with undefined once it is removed. */
  onChange?: (fileId: string | undefined) => void;
}

type State =
  | { step: 'empty'; focus?: boolean }
  | { step: 'uploading'; file: File; progress: number }
  | { step: 'done'; file: File; id: string; previewUrl?: string };

/**
 * One file to upload: a drop zone, then the progress, then a card with a preview
 * and a Remove button. Figma: Components > Upload field.
 */
export function UploadField({ label, hint, accept, upload, remove, onChange }: UploadFieldProps) {
  const { t, i18n } = useTranslation(['content', 'errors']);
  const [state, setState] = useState<State>({ step: 'empty' });
  const [error, setError] = useState<ReturnType<typeof errorMessageKey>>();
  const [removing, setRemoving] = useState(false);
  const ids = { label: useId(), prompt: useId(), hint: useId(), error: useId() };

  // Leaving the page stops the upload
  const sending = useRef<AbortController>(null);
  useEffect(() => () => sending.current?.abort(), []);

  // A preview URL keeps the file in memory until it is revoked
  const previewUrl = state.step === 'done' ? state.previewUrl : undefined;
  useEffect(() => {
    if (previewUrl) return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  async function sendFile(file: File) {
    const controller = new AbortController();
    const { signal } = controller;
    sending.current = controller;
    const showProgress = (progress: number) => {
      if (!signal.aborted) setState({ step: 'uploading', file, progress });
    };

    setError(undefined);
    showProgress(0);
    try {
      const { id } = await upload(file, { onProgress: showProgress, signal });
      if (signal.aborted) return;
      const isImage = file.type.startsWith('image/');
      const previewUrl = isImage ? URL.createObjectURL(file) : undefined;
      setState({ step: 'done', file, id, previewUrl });
      onChange?.(id);
    } catch (error) {
      if (signal.aborted) return;
      setState({ step: 'empty', focus: true });
      setError(errorMessageKey(error));
    }
  }

  async function removeFile(id: string) {
    setError(undefined);
    setRemoving(true);
    try {
      await remove(id);
      setState({ step: 'empty', focus: true }); // the Remove button is gone: keep the keyboard here
      onChange?.(undefined);
    } catch (error) {
      setError(errorMessageKey(error));
    } finally {
      setRemoving(false);
    }
  }

  function dropFile(event: DragEvent) {
    event.preventDefault(); // otherwise the browser opens the file
    const file = event.dataTransfer.files[0];
    if (file) void sendFile(file);
  }

  const size = (bytes: number) => formatFileSize(bytes, i18n.resolvedLanguage);
  const percent = new Intl.NumberFormat(i18n.resolvedLanguage, { style: 'percent' });

  return (
    <div className="upload-field" role="group" aria-labelledby={ids.label}>
      <span id={ids.label} className="upload-field__label">
        {label}
      </span>

      {state.step === 'empty' && (
        <label
          className="upload-field__box upload-field__box--empty"
          data-invalid={error ? true : undefined}
          onDragOver={(event) => event.preventDefault()} // allows the drop
          onDrop={dropFile}
        >
          <input
            type="file"
            className="upload-field__input"
            accept={accept}
            autoFocus={state.focus}
            aria-labelledby={ids.prompt}
            aria-describedby={error ? `${ids.hint} ${ids.error}` : ids.hint}
            aria-invalid={error ? true : undefined}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void sendFile(file);
            }}
          />
          <Icon name="upload" className="upload-field__icon" />
          <span id={ids.prompt} className="upload-field__prompt">
            <Trans
              t={t}
              i18nKey="upload.prompt"
              components={{ browse: <span className="upload-field__link" /> }}
            />
          </span>
          <span id={ids.hint} className="upload-field__small">
            {hint}
          </span>
        </label>
      )}

      {state.step === 'uploading' && (
        <div className="upload-field__box upload-field__box--uploading">
          <div className="upload-field__row">
            <span className="upload-field__name">{state.file.name}</span>
            <span className="upload-field__small">{percent.format(state.progress)}</span>
          </div>
          <progress
            className="upload-field__progress"
            value={state.progress}
            aria-label={t('upload.progress', { name: state.file.name })}
          />
          <span className="upload-field__small">
            {t('upload.sent', {
              sent: size(state.file.size * state.progress),
              total: size(state.file.size),
            })}
          </span>
        </div>
      )}

      {/* Always there: screen readers announce only what is added to an existing status area */}
      <div role="status">
        {state.step === 'done' && (
          <div className="upload-field__box upload-field__box--done">
            <div className="upload-field__preview">
              {state.previewUrl && <img src={state.previewUrl} alt="" />}
            </div>
            <div className="upload-field__details">
              <span className="upload-field__name" title={state.file.name}>
                {state.file.name}
              </span>
              <span className="upload-field__small">
                {t('upload.done', { size: size(state.file.size) })}
              </span>
            </div>
            <button
              type="button"
              className="upload-field__remove"
              aria-label={t('upload.removeFile', { name: state.file.name })}
              disabled={removing}
              onClick={() => void removeFile(state.id)}
            >
              {t('upload.remove')}
            </button>
          </div>
        )}
      </div>

      {error && (
        <span id={ids.error} className="upload-field__error" role="alert">
          {t(error)}
        </span>
      )}
    </div>
  );
}
