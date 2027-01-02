// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

declare module 'virtual:docvelte/site' {
    const data: import('../site.ts').SiteData;
    export default data;
}

declare module 'docvelte:styles';
