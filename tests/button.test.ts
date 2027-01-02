// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { expect, test } from 'bun:test';
import { flushSync, mount, unmount } from 'svelte';
import Button from '../packages/docvelte/src/ui/components/Button.svelte';

test('renders a button', () => {
    const target = document.createElement('div');
    document.body.append(target);
    const component = mount(Button, { target, props: { label: 'Go' } });
    flushSync();
    expect(target.querySelector('button')).not.toBeNull();
    unmount(component);
});
