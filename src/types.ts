/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface SholatTiming {
  Imsak: string;
  Subuh: string;
  Dzuhur: string;
  Ashar: string;
  Maghrib: string;
  Isya: string;
}

export interface HijriDate {
  day: string;
  month: { en: string };
  year: string;
}

export interface Kegiatan {
  judul: string;
  tanggal: string;
  waktu: string;
  deskripsi: string;
  gambar: string;
}

export interface KasEntry {
  tanggal: string;
  keterangan: string;
  masuk: number;
  keluar: number;
}

export interface AlbumItem {
  judul: string;
  url: string;
  tipe: 'foto' | 'video';
}
