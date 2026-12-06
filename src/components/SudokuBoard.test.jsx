import { describe, test, expect } from 'vitest';
import { render, screen, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SudokuBoard from './SudokuBoard';

async function fillCell(user, container) {
    const cell = container.querySelector('.sudoku-cell.empty');

    expect(cell).not.toBeNull();

    await user.click(cell);
    await user.click(screen.getByRole('button', { name: '1', exact: true }));

    expect(cell).toHaveTextContent('1');

    return cell;
}

describe('Reset game confirmation', () => {
    test('Does not show confirmation when no progress exists', async () => {
        const user = userEvent.setup();
        render(<SudokuBoard />);

        await user.click(screen.getByRole('button', { name: 'Reset', exact: true }));

        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    test('Shows confirmation when the player has made progress', async () => {
        const user = userEvent.setup();
        const { container } = render(<SudokuBoard />);

        await fillCell(user, container);
        await user.click(screen.getByRole('button', { name: 'Reset', exact: true }));

        expect(screen.getByRole('dialog')).toBeVisible();
        expect(screen.getByRole('heading', { name: 'Reset game?' })).toBeVisible();
    });

    test('Cancel preserves player progress', async () => {
        const user = userEvent.setup();
        const { container } = render(<SudokuBoard />);

        const cell = await fillCell(user, container);

        await user.click(screen.getByRole('button', { name: 'Reset', exact: true }));

        const dialog = screen.getByRole('dialog');

        await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));

        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(cell).toHaveTextContent('1');
    });

    test('Confirming reset clears player progress', async () => {
        const user = userEvent.setup();
        const { container } = render(<SudokuBoard />);

        const cell = await fillCell(user, container);

        await user.click(screen.getByRole('button', { name: 'Reset', exact: true }));

        const dialog = screen.getByRole('dialog');

        await user.click(within(dialog).getByRole('button', { name: 'Reset game' }));

        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(cell).toBeEmptyDOMElement();
    });

    test('Cancelling the dialog preserves player progress', async () => {
        const user = userEvent.setup();
        const { container } = render(<SudokuBoard />);

        const cell = await fillCell(user, container);

        await user.click(screen.getByRole('button', { name: 'Reset', exact: true }));

        fireEvent(screen.getByRole('dialog'), new Event('cancel', {
            cancelable: true
        }));

        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(cell).toHaveTextContent('1');
    });
});

describe('New game confirmation', () => {
    test.each(['Easy', 'Hard', '6x6'])(
        'Shows confirmation when selecting %s during a game',
        async (option) => {
            const user = userEvent.setup();
            const { container } = render(<SudokuBoard />);

            await fillCell(user, container);

            await user.click(
                screen.getByRole('button', { name: option, exact: true })
            );

            expect(screen.getByRole('dialog')).toBeVisible();

            expect(
                screen.getByRole('heading', { name: 'Start a new game?' })
            ).toBeVisible();
        }
    );

    test.each(['Easy', 'Hard', '6x6'])(
        'Cancelling %s preserves the current game',
        async (option) => {
            const user = userEvent.setup();
            const { container } = render(<SudokuBoard />);

            const cell = await fillCell(user, container);

            await user.click(
                screen.getByRole('button', { name: option, exact: true })
            );

            const dialog = screen.getByRole('dialog');

            await user.click(
                within(dialog).getByRole('button', { name: 'Cancel' })
            );

            expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
            expect(cell).toHaveTextContent('1');

            expect(
                screen.getByRole('button', { name: 'Medium' })
            ).toHaveClass('active');

            expect(
                screen.getByRole('button', { name: '9x9' })
            ).toHaveClass('active');

            expect(
                container.querySelectorAll('.sudoku-cell')
            ).toHaveLength(81);
        }
    );

    test('Confirming a grid size change starts a new game', async () => {
        const user = userEvent.setup();
        const { container } = render(<SudokuBoard />);

        await fillCell(user, container);

        await user.click(
            screen.getByRole('button', { name: '6x6' })
        );

        const dialog = screen.getByRole('dialog');

        await user.click(
            within(dialog).getByRole('button', { name: 'New game' })
        );

        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

        expect(
            container.querySelectorAll('.sudoku-cell')
        ).toHaveLength(36);

        expect(
            container.querySelectorAll('.sudoku-cell.filled')
        ).toHaveLength(0);

        expect(
            screen.getByRole('button', { name: '6x6' })
        ).toHaveClass('active');
    });

    test('Confirming a difficulty change starts a new game', async () => {
        const user = userEvent.setup();
        const { container } = render(<SudokuBoard />);

        await fillCell(user, container);

        await user.click(
            screen.getByRole('button', { name: 'Hard' })
        );

        const dialog = screen.getByRole('dialog');

        await user.click(
            within(dialog).getByRole('button', { name: 'New game' })
        );

        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

        expect(
            screen.getByRole('button', { name: 'Hard' })
        ).toHaveClass('active');

        expect(
            container.querySelectorAll('.sudoku-cell.filled')
        ).toHaveLength(0);
    });
});
