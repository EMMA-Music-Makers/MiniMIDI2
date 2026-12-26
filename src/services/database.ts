import Dexie, { Table } from 'dexie';
import { Instrument } from '../types';

export interface InstrumentConfig {
  id: number;
  sets: number[][];
}

export interface SessionData {
  key: string;
  value: string;
}

export class MiniMIDIDB extends Dexie {
  instruments!: Table<InstrumentConfig>;
  sessions!: Table<SessionData>;

  constructor() {
    super('MiniMIDIDB');
    this.version(1).stores({
      instruments: 'id',
      sessions: 'key'
    });
  }
}

export const db = new MiniMIDIDB();

export async function saveInstrumentConfig(id: number, sets: number[][]): Promise<void> {
  await db.instruments.put({ id, sets });
}

export async function getInstrumentConfig(id: number): Promise<number[][] | undefined> {
  const config = await db.instruments.get(id);
  return config?.sets;
}

export async function getAllInstruments(): Promise<InstrumentConfig[]> {
  return await db.instruments.toArray();
}

export async function saveSession(key: string, value: string): Promise<void> {
  await db.sessions.put({ key, value });
}

export async function getSession(key: string): Promise<string | undefined> {
  const data = await db.sessions.get(key);
  return data?.value;
}

export async function clearDatabase(): Promise<void> {
  await db.instruments.clear();
  await db.sessions.clear();
}
