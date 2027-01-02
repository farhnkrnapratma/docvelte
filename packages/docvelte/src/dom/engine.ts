// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { load, type WasmSource } from '@mdrs/mdrs/lazy';

export const loadMdrsEngine = (source?: WasmSource): Promise<void> => load(source);
