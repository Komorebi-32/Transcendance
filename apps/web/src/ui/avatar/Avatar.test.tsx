// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import '../../i18n/i18n';
import { Avatar } from './Avatar';

describe('Avatar', () => {
  it('shows the picture, named after the member', () => {
    render(<Avatar name="Alex Lopez" imageUrl="/alex.png" />);

    expect(screen.getByRole('img', { name: 'Alex Lopez' })).toHaveAttribute('src', '/alex.png');
    expect(screen.queryByText('AL')).not.toBeInTheDocument();
  });

  it('shows the initials without a picture, named after the member', () => {
    render(<Avatar name="Alex Lopez" imageUrl={null} />);

    expect(screen.getByRole('img', { name: 'Alex Lopez' })).toHaveTextContent('AL');
  });

  it('shows the initials when the picture fails, then tries a new picture', () => {
    const { rerender } = render(<Avatar name="Alex Lopez" imageUrl="/broken.png" />);

    fireEvent.error(screen.getByRole('img'));
    expect(screen.getByText('AL')).toBeInTheDocument();

    rerender(<Avatar name="Alex Lopez" imageUrl="/new.png" />);
    expect(screen.getByRole('img')).toHaveAttribute('src', '/new.png');
  });

  it.each([null, '/alex.png'])('is silent with an empty alt (picture: %s)', (imageUrl) => {
    render(<Avatar name="Alex Lopez" imageUrl={imageUrl} alt="" />);

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('says that the member is online, only when they are', () => {
    const { rerender } = render(<Avatar name="Alex Lopez" isOnline />);
    expect(screen.getByRole('img', { name: 'Online' })).toBeInTheDocument();

    rerender(<Avatar name="Alex Lopez" />);
    expect(screen.queryByRole('img', { name: 'Online' })).not.toBeInTheDocument();
  });
});
