import { supabase } from './supabase';
export async function listAcknowledgements(offset = 0, limit = 24) {
  const result = await supabase.rpc('list_acknowledgements_preview', { p_offset: offset, p_limit: limit });
  // Older backends can still render approved stories while awaiting migration.
  if (result.error?.code === 'PGRST202') return supabase.rpc('list_acknowledgements', { p_offset: offset, p_limit: limit });
  return result;
}
