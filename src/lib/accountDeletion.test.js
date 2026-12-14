import { beforeEach, describe, expect, it, vi } from 'vitest';
import { accountWrite, beginDeletion, deletionPending, finishDeletion } from './accountDeletion.js';

describe('sincronización durante la baja', () => {
  beforeEach(() => localStorage.clear());

  it('espera las escrituras activas y bloquea solo a la cuenta que se borra', async () => {
    const { promise, resolve } = Promise.withResolvers();
    const writing = accountWrite('alice', () => promise);
    const ready = vi.fn();
    const deletion = beginDeletion('alice').then(ready);
    const blocked = vi.fn();
    await expect(accountWrite('alice', blocked)).rejects.toThrow();
    expect(blocked).not.toHaveBeenCalled();
    await expect(accountWrite('bob', () => 1)).resolves.toBe(1);
    expect(ready).not.toHaveBeenCalled();
    resolve();
    await Promise.all([writing, deletion]);
    expect(ready).toHaveBeenCalledOnce();
    expect(deletionPending('alice')).toBe(true);
    finishDeletion('alice');
    expect(deletionPending('alice')).toBe(false);
  });
});
