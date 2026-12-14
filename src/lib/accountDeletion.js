// Bloquea nuevas escrituras mientras se vacían las que ya estaban en curso.
// El marcador sobrevive a una recarga y se comparte entre pestañas del origen.
const active = new Map();
const key = uid => 'hanyupath.deleting.' + uid;

export function deletionPending(uid) {
  try { return localStorage.getItem(key(uid)) === '1'; }
  catch { return false; }
}

export async function beginDeletion(uid) {
  // Si no podemos conservar el estado de recuperación, no empezar el borrado.
  localStorage.setItem(key(uid), '1');
  await Promise.allSettled(active.get(uid) || []);
}

export function finishDeletion(uid) {
  localStorage.removeItem(key(uid));
}

export async function accountWrite(uid, write) {
  if (deletionPending(uid)) throw new Error('Account deletion pending');
  const pending = active.get(uid) || new Set();
  active.set(uid, pending);
  const task = Promise.resolve().then(write);
  pending.add(task);
  try { return await task; }
  finally {
    pending.delete(task);
    if (!pending.size) active.delete(uid);
  }
}
