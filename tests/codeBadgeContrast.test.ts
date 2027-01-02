// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
    BUILTIN_SCHEMES,
    contrastRatio,
    schemeRoles,
    TEXT_CONTRAST
} from '../packages/docvelte/src/ui/colorSchemes.ts';

const css = readFileSync(join(import.meta.dir, '../packages/docvelte/src/dom/mdrs.css'), 'utf8');
const badge = css.match(/\.mdrs-code-badge \{\s*@apply ([^;]+);/)?.[1].split(/\s+/) ?? [];

test('the code language badge uses muted text at full strength', () => {
    expect(badge).toContain('text-fg-muted');
    expect(badge.filter(name => /^(text-[\w-]+\/\d+|opacity-\d+)$/.test(name))).toEqual([]);
});

test('muted text on the code background reaches the text contrast in every scheme', () => {
    for (const scheme of BUILTIN_SCHEMES)
        expect(
            contrastRatio(schemeRoles(scheme.palette)['fg-muted'], scheme.palette.base00)
        ).toBeGreaterThanOrEqual(TEXT_CONTRAST);
});
