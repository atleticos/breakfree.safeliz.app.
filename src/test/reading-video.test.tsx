import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DailyReading } from '../components/ces/daily-reading';
import { ExerciseVideo } from '../components/ces/exercise-video';
import { CoachVideoBank } from '../components/ces/coach-video-bank';
import { dayPatch, dayKey, readDay } from '../components/ces/daily-model';
import { initialProgress } from '../components/ces/model';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const state = vi.hoisted(() => ({ lessons: [] as number[], update: vi.fn() }));
vi.mock('../components/ces/provider', () => ({ useCES: () => ({ progress: { lessons: state.lessons }, update: state.update }) }));
vi.mock('../components/ces/account-settings', () => ({ useAccountSettings: () => ({ t: (text: string) => text, settings: { language: 'es' as const } }) }));
afterEach(() => { cleanup(); state.lessons = []; state.update.mockClear(); });

describe('Reading completion and demonstration videos', () => {
  it('keeps completion after all questions and restores read state', () => {
    const view = render(<DailyReading week={1} day={1} />);
    const button = screen.getByRole('button', { name: 'Marcar como leído' });
    expect(button.parentElement?.lastElementChild).toBe(button);
    expect(screen.getAllByRole('textbox')).toHaveLength(3);
    fireEvent.click(button);
    expect(state.update).toHaveBeenCalledWith({ lessons: [1001] });
    state.lessons = [1001];
    view.rerender(<DailyReading week={1} day={1} />);
    expect(screen.getByRole('button', { name: 'Leído' })).toBeDisabled();
  });
  it('stores read markers only in the selected day and preserves them', () => {
    const key = dayKey(1, 2);
    const saved = { ...initialProgress, ...dayPatch(initialProgress, key, { lessons: [1002] }) };
    const reopened = JSON.parse(JSON.stringify(saved));
    expect(readDay(reopened, key).lessons).toContain(1002);
    expect(readDay(reopened, dayKey(1, 1)).lessons).not.toContain(1002);
  });
  it('opens available weekly reading without completing other days', () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={queryClient}><DailyReading week={1} day={1}/></QueryClientProvider>);
    expect(screen.queryByText('PÍLDORA BREAK FREE · Día 1')).toBeNull();
    expect(screen.getByRole('heading', { name: 'Preguntas clave del día' })).toBeVisible();
    expect(state.update).not.toHaveBeenCalled();
  });
  it('shows no player for unsafe URLs and provides native controls', () => {
    const view = render(<ExerciseVideo name="Sentadilla" url="javascript:alert(1)" />);
    expect(view.container.querySelector('video')).toBeNull();
    view.rerender(<ExerciseVideo name="Sentadilla" url="https://example.com/squat.mp4" />);
    expect(view.container.querySelector('video')?.controls).toBe(true);
    expect(screen.getByRole('button', { name: 'Repetir video' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Ampliar video' })).toBeVisible();
  });
  it('validates assignment and allows video replacement and removal', () => {
    const change = vi.fn();
    const view = render(<CoachVideoBank name="Sentadilla" plans={[]} onChange={change} />);
    expect(screen.getByRole('button', { name: 'Asignar video' })).toBeDisabled();
    fireEvent.change(screen.getByRole('textbox', { name: 'Video del ejercicio (URL HTTPS)' }), { target: { value: 'https://example.com/squat.mp4' } });
    fireEvent.click(screen.getByRole('button', { name: 'Asignar video' }));
    expect(change).toHaveBeenCalledWith('https://example.com/squat.mp4');
    view.rerender(<CoachVideoBank name="Sentadilla" url="https://example.com/squat.mp4" plans={[]} onChange={change} />);
    expect(screen.getByRole('button', { name: 'Reemplazar video' })).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: 'Quitar video' }));
    expect(change).toHaveBeenLastCalledWith('');
  });
});