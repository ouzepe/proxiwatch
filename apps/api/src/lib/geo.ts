import { sql, type SQL } from 'drizzle-orm';
import type { LatLng } from '@proxiwatch/shared';
import type { AnyPgColumn } from 'drizzle-orm/pg-core';

/** Point PostGIS (géographie WGS 84) à partir de coordonnées. */
export const point = ({ lat, lng }: LatLng): SQL => sql`ST_SetSRID(ST_MakePoint(${lng}::float8, ${lat}::float8), 4326)::geography`;

export const latOf = (col: AnyPgColumn): SQL<number> => sql<number>`ST_Y(${col}::geometry)`;
export const lngOf = (col: AnyPgColumn): SQL<number> => sql<number>`ST_X(${col}::geometry)`;

/** Distance en mètres (arrondie) entre une colonne géographique et un point. */
export const distanceFrom = (col: AnyPgColumn, origin: LatLng): SQL<number> =>
  sql<number>`round(ST_Distance(${col}, ${point(origin)}))::int`;

/** Vrai si la colonne est à moins de `meters` du point (utilise l'index GiST). */
export const within = (col: AnyPgColumn, origin: LatLng, meters: number): SQL =>
  sql`ST_DWithin(${col}, ${point(origin)}, ${meters}::float8)`;
