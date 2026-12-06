import { describe, test, expect } from "vitest";
import { generateSolvedBoard } from "./sudokuGenerator.js";
import { createPuzzle } from "./sudokuPuzzle.js";
import { countSolutions } from "./sudokuSolver.js";

describe("Sudoku puzzle generation", () => {
    const removedCells = [30, 40, 50];

    test.each(removedCells)(
        "Generates 20 valid puzzles with %i empty cells",
        (cellsToRemove) => {
            for (let i = 0; i < 20; i++) {
                const solution = generateSolvedBoard(9);
                const puzzle = createPuzzle(solution, cellsToRemove);

                expect(countSolutions(puzzle)).toBe(1);

                expect(
                    puzzle.flat().filter(cell => cell === null).length
                ).toBe(cellsToRemove);
            }
        }
    );
});