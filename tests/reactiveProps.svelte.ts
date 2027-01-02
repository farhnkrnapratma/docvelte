// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

export function reactiveProps<T extends Record<string, unknown>>(initial: T): T {
    const props = $state(initial);
    return props;
}
