import checkUrl from './check.svg';
import chevronDownUrl from './chevron-down.svg';
import closeUrl from './close.svg';
import friendsAndChatUrl from './friends-and-chat.png';
import menuUrl from './menu.svg';
import notificationsUrl from './notifications.png';
import searchUrl from './search.png';
import uploadUrl from './upload.svg';
import './icon.css';

/**
 * The icons of the design system (Figma, Components page, "Icons").
 * - Interface icons: 24 px, single-color. They take the text color (`currentColor`).
 * - Glossy icons: 32 px pictures that keep their own colors (the icon menu).
 */
const icons = {
  menu: { url: menuUrl, glossy: false },
  close: { url: closeUrl, glossy: false },
  'chevron-down': { url: chevronDownUrl, glossy: false },
  check: { url: checkUrl, glossy: false },
  upload: { url: uploadUrl, glossy: false },
  search: { url: searchUrl, glossy: true },
  'friends-and-chat': { url: friendsAndChatUrl, glossy: true },
  notifications: { url: notificationsUrl, glossy: true },
} as const;

export type IconName = keyof typeof icons;

/** Every icon name, in the order of Figma. */
export const iconNames = Object.keys(icons) as IconName[];

type Props = {
  name: IconName;
  /**
   * What the icon means, when it is the only thing that says it (already translated).
   * Without it, the icon is decorative and hidden from screen readers: the text next to it,
   * or the `aria-label` of its button, says what it means.
   */
  label?: string;
  className?: string;
};

/** One icon: `<Icon name="close" />`, or `<Icon name="close" label={t('…')} />` if it stands alone. */
export function Icon({ name, label, className }: Props) {
  const { url, glossy } = icons[name];
  const classes = ['icon', glossy ? 'icon--glossy' : 'icon--mono', className]
    .filter(Boolean)
    .join(' ');

  if (glossy) {
    return (
      <img className={classes} src={url} alt={label ?? ''} aria-hidden={label ? undefined : true} />
    );
  }

  // A single-color icon is a mask filled with the text color, so it follows `color` like text does.
  return (
    <span
      className={classes}
      style={{ maskImage: `url("${url}")` }}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    />
  );
}
