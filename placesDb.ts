import * as SQLite from 'expo-sqlite';

export type PlaceRow = {
  id: string;
  userId: string;
  imageUri: string;
  address: string;
  latitude: number;
  longitude: number;
};

let db: SQLite.SQLiteDatabase;

/**
 * Open DB (only once)
 */
export const openDb = async () => {
  if (!db) {
    db = await SQLite.openDatabaseAsync('places.db');
  }
};

/**
 * Create table (safe)
 */
export const initDb = async () => {
  await openDb();

  // Create table (fresh install)
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS places (
      id TEXT PRIMARY KEY NOT NULL,
      userId TEXT,
      imageUri TEXT NOT NULL,
      address TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL
    );
  `);

  // Migrate old DBs safely
  try {
    await db.execAsync(`
      ALTER TABLE places ADD COLUMN userId TEXT;
    `);
  } catch (e) {
    // column already exists → ignore
  }
};

/**
 * Insert place (PER USER)
 */
export const insertPlace = async (place: PlaceRow) => {
  await openDb();

  await db.runAsync(
    `INSERT OR REPLACE INTO places
     (id, userId, imageUri, address, latitude, longitude)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      place.id,
      place.userId,
      place.imageUri,
      place.address,
      place.latitude,
      place.longitude,
    ]
  );
};

/**
 * Fetch places (PER USER)
 */
export const fetchPlaces = async (
  userId: string
): Promise<PlaceRow[]> => {
  await openDb();

  const result = await db.getAllAsync<PlaceRow>(
    `SELECT * FROM places WHERE userId = ?`,
    [userId]
  );

  return result;
};
