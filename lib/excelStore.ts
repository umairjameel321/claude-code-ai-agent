/**
 * excelStore.ts — Read and write job data to Excel files.
 *
 * File strategy:
 *   - One Excel file per sync: data/jobs-YYYY-MM-DD-HH.xlsx
 *   - An index file: data/index.json (tracks all sync runs)
 *   - Reading "latest jobs" = reading the most recent Excel file
 */

import ExcelJS from 'exceljs';
import fs from 'fs';
import path from 'path';
import type { Job, SyncIndex, SyncRun } from '@/types';

const DATA_DIR = path.join(process.cwd(), 'data');
const INDEX_FILE = path.join(DATA_DIR, 'index.json');

// ─── Helpers ──────────────────────────────────────────────────────────────────

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function getIndexFilePath(): string {
  return INDEX_FILE;
}

export function readIndex(): SyncIndex {
  ensureDataDir();
  if (!fs.existsSync(INDEX_FILE)) {
    return { lastSync: null, nextSync: null, runs: [] };
  }
  return JSON.parse(fs.readFileSync(INDEX_FILE, 'utf-8'));
}

function writeIndex(index: SyncIndex) {
  ensureDataDir();
  fs.writeFileSync(INDEX_FILE, JSON.stringify(index, null, 2));
}

// ─── Write Excel ──────────────────────────────────────────────────────────────

export async function saveJobsToExcel(jobs: Job[], runId: string): Promise<string> {
  ensureDataDir();

  const now = new Date();
  const timestamp = now
    .toISOString()
    .replace(/[:.]/g, '-')
    .slice(0, 16);
  const filename = `jobs-${timestamp}.xlsx`;
  const filepath = path.join(DATA_DIR, filename);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Job Hunt AI Agent';
  workbook.created = now;

  const sheet = workbook.addWorksheet('Jobs', {
    views: [{ state: 'frozen', ySplit: 1 }],
  });

  // Column definitions (matches _context/data-schema.md)
  sheet.columns = [
    { header: 'ID', key: 'id', width: 20 },
    { header: 'Title', key: 'title', width: 35 },
    { header: 'Company', key: 'company', width: 25 },
    { header: 'URL', key: 'url', width: 45 },
    { header: 'Email', key: 'email', width: 30 },
    { header: 'Location', key: 'location', width: 20 },
    { header: 'Category', key: 'category', width: 25 },
    { header: 'Skills', key: 'skills', width: 40 },
    { header: 'Salary', key: 'salary', width: 20 },
    { header: 'Seniority', key: 'seniorityLevel', width: 12 },
    { header: 'Description', key: 'description', width: 60 },
    { header: 'Posted At', key: 'postedAt', width: 22 },
    { header: 'Scraped At', key: 'scrapedAt', width: 22 },
    { header: 'Source', key: 'source', width: 15 },
  ];

  // Style the header row
  sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  sheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF1D4ED8' }, // Tailwind blue-700
  };

  // Add job rows
  for (const job of jobs) {
    sheet.addRow({
      ...job,
      skills: job.skills.join(', '),
    });
  }

  // Auto-filter on header
  sheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: sheet.columns.length },
  };

  await workbook.xlsx.writeFile(filepath);
  console.log(`[excel] Saved ${jobs.length} jobs to ${filename}`);
  return filename;
}

// ─── Read Jobs ────────────────────────────────────────────────────────────────

export async function readLatestJobs(): Promise<Job[]> {
  ensureDataDir();

  // Find the most recent xlsx file
  const files = fs
    .readdirSync(DATA_DIR)
    .filter((f) => f.endsWith('.xlsx'))
    .sort()
    .reverse();

  if (files.length === 0) return [];

  const filepath = path.join(DATA_DIR, files[0]);
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filepath);

  const sheet = workbook.getWorksheet('Jobs');
  if (!sheet) return [];

  const jobs: Job[] = [];
  sheet.eachRow((row, rowNum) => {
    if (rowNum === 1) return; // skip header

    const get = (col: number) => {
      const val = row.getCell(col).value;
      return val !== null && val !== undefined ? String(val) : '';
    };

    jobs.push({
      id: get(1),
      title: get(2),
      company: get(3),
      url: get(4),
      email: get(5),
      location: get(6),
      category: get(7),
      skills: get(8)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      salary: get(9),
      seniorityLevel: (get(10) as Job['seniorityLevel']) || 'unknown',
      description: get(11),
      postedAt: get(12),
      scrapedAt: get(13),
      source: get(14),
    });
  });

  return jobs;
}

export function getLatestExcelPath(): string | null {
  ensureDataDir();
  const files = fs
    .readdirSync(DATA_DIR)
    .filter((f) => f.endsWith('.xlsx'))
    .sort()
    .reverse();
  return files.length > 0 ? path.join(DATA_DIR, files[0]) : null;
}

// ─── Sync Run Tracking ────────────────────────────────────────────────────────

export function createSyncRun(): SyncRun {
  const run: SyncRun = {
    id: `run-${Date.now()}`,
    startedAt: new Date().toISOString(),
    completedAt: null,
    status: 'running',
    jobsFound: 0,
    jobsSaved: 0,
    error: null,
    excelFile: null,
  };

  const index = readIndex();
  index.runs = [run, ...index.runs].slice(0, 50); // keep last 50 runs
  writeIndex(index);

  return run;
}

export function completeSyncRun(
  runId: string,
  updates: Partial<SyncRun>,
  nextSyncTime: string
) {
  const index = readIndex();
  const run = index.runs.find((r) => r.id === runId);
  if (run) Object.assign(run, updates);
  index.lastSync = new Date().toISOString();
  index.nextSync = nextSyncTime;
  writeIndex(index);
}

// suppress unused warning on getIndexFilePath
void getIndexFilePath;
