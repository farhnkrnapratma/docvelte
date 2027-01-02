// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { expect, mock, test } from 'bun:test';

mock.module('../packages/docvelte/src/ui/styles/tokens.css?raw', () => ({
    default:
        '@theme {\n    --color-ink: var(--color-white);\n    --color-ghost: var(--color-nowhere);\n}\n'
}));

const { themeToken } = await import('../packages/docvelte/src/ui/themeColors.ts');

test('tokens that point at a Tailwind palette color resolve to its literal', () => {
    expect(themeToken('--color-ink')).toBe('#ffffff');
    expect(() => themeToken('--color-ghost')).toThrow('--color-nowhere');
});
