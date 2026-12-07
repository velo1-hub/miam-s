import type { Client, DB, Site, Staff } from "@/lib/db/types";
import { SERVICES } from "@/content/services";

export async function maps(db: DB) {
  const [clients, sites, staff] = await Promise.all([db.table("clients").list(), db.table("sites").list(), db.table("staff").list()]);
  const by = <T extends { id: string }>(xs: T[]) => Object.fromEntries(xs.map((x) => [x.id, x])) as Record<string, T>;
  return { clients, sites, staff, client: by<Client>(clients), site: by<Site>(sites), staffById: by<Staff>(staff), serviceName: (id: string) => SERVICES.find((s) => s.id === id)?.name.fr ?? id };
}
export const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
export const hoursLeft = (iso: string) => Math.round((new Date(iso).getTime() - Date.now()) / 36e5);
