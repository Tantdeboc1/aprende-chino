// Retirar el perfil y su código juntos. Sin perfil ya no se admiten
// invitaciones entrantes. Una segunda ejecución tolera documentos ausentes.
export async function deleteFirestoreData(fs, db, uid) {
  const profile = fs.doc(db, 'publicProfiles', uid);
  const snap = await fs.getDocFromServer(profile);
  const batch = fs.writeBatch(db);
  if (snap.exists()) {
    const code = snap.data().friendCode;
    if (code) {
      const ref = fs.doc(db, 'friendCodes', code);
      const reservation = await fs.getDocFromServer(ref);
      if (reservation.exists()) batch.delete(ref);
    }
    batch.delete(profile);
  }
  batch.delete(fs.doc(db, 'socialIdentities', uid));
  await batch.commit();


  // Borrar primero las invitaciones para que no se conviertan en amistades
  // después de consultar la lista. Lecturas del servidor, nunca de la caché.
  for (const [collection, field, op] of [
    ['friendRequests', 'from', '=='],
    ['friendRequests', 'to', '=='],
    ['friendships', 'members', 'array-contains'],
  ]) {
    const query = fs.query(fs.collection(db, collection), fs.where(field, op, uid), fs.limit(100));
    for (;;) {
      const page = await fs.getDocsFromServer(query);
      if (page.empty) break;
      const deletes = fs.writeBatch(db);
      for (const entry of page.docs) deletes.delete(entry.ref);
      await deletes.commit();
    }
  }
  await fs.deleteDoc(fs.doc(db, 'users', uid));
  return true;
}
