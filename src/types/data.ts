export interface DatasetRow {
  [key: string]: string | number;
}

export interface Dataset {
  id: string;
  name: string;
  fileName: string;
  headers: string[];
  rows: DatasetRow[];
  rowCount: number;
  uploadedAt: string;
}

export interface SerializerConfig {
  prefix: string;
  suffix: string;
  startValue: number;
  currentValue: number;
  step: number;
  padDigits: number; // e.g. 5 -> 00001
}
