/**
 * Stable import surface for the native core.
 *
 * Screens and hooks import from here, never from `modules/phonebot-core`
 * directly, so the module can be moved or renamed in one place. Types are
 * re-exported from the module contract to keep a single source of truth.
 */
export * from '@modules/phonebot-core';
