// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { describe, expect, test } from 'bun:test';
import { EditHistory } from '../packages/editor/src/history.svelte.ts';

const text = (value: string, caret = value.length) => ({
    value,
    selectionStart: caret,
    selectionEnd: caret
});

describe('EditHistory', () => {
    test('steps back and forward through recorded states', () => {
        const history = new EditHistory();
        expect([history.canUndo, history.canRedo]).toEqual([false, false]);
        expect(history.undo(text('x'))).toBeNull();
        expect(history.redo(text('x'))).toBeNull();

        history.record(text('one'));
        history.record(text('one two'));
        expect(history.undo(text('one two three'))).toEqual(text('one two'));
        expect(history.undo(text('one two'))).toEqual(text('one'));
        expect(history.canUndo).toBe(false);
        expect(history.canRedo).toBe(true);
        expect(history.redo(text('one'))).toEqual(text('one two'));
        expect(history.redo(text('one two'))).toEqual(text('one two three'));
        expect(history.canRedo).toBe(false);
    });

    test('merges a burst of the same kind and starts a new step after a pause', () => {
        const history = new EditHistory();
        history.record(text(''), 'insertText', 0);
        history.record(text('h'), 'insertText', 300);
        history.record(text('hi'), 'insertText', 600);
        history.record(text('hi!'), 'insertText', 2000);
        history.record(text('hi!?'), 'deleteContentBackward', 2100);
        expect(history.undo(text('hi!'))).toEqual(text('hi!?'));
        expect(history.undo(text('hi!?'))).toEqual(text('hi!'));
        expect(history.undo(text('hi!'))).toEqual(text(''));
        expect(history.canUndo).toBe(false);
    });

    test('a new edit clears redo, breakMerge splits a burst and clear forgets all', () => {
        const history = new EditHistory();
        history.record(text('a'));
        history.undo(text('ab'));
        history.record(text('a'));
        expect(history.canRedo).toBe(false);

        history.record(text('x'), 'insertText', 0);
        history.breakMerge();
        history.record(text('xy'), 'insertText', 10);
        expect(history.undo(text('xyz'))).toEqual(text('xy'));
        history.clear();
        expect([history.canUndo, history.canRedo]).toEqual([false, false]);
    });

    test('keeps only the latest 200 steps', () => {
        const history = new EditHistory();
        for (let step = 0; step < 240; step++) history.record(text(`v${step}`));
        let oldest = '';
        for (let state = history.undo(text('now')); state; state = history.undo(state))
            oldest = state.value;
        expect(oldest).toBe('v40');
    });
});
