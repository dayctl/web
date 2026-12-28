export interface Download {
  name: string;
  url: string;
  size: number;
}

export interface ChangeEntry {
  type: string;
  description: string;
}

export interface Release {
  version: string;
  date: string;
  url: string;
  minimumMacOS: string;
  downloads: { arm64: Download; x64: Download };
  unreleased: ChangeEntry[];
}

const ASSETS = "https://github.com/dayctl/dayctl/releases/download/";

function isDownload(value: Download | undefined, version: string): boolean {
  return Boolean(
    value?.url.startsWith(`${ASSETS}v${version}/`) &&
    value.url.endsWith(value.name) &&
    value.size > 0,
  );
}

function validate(data: Release): Release {
  const valid =
    /^\d+\.\d+\.\d+$/.test(data.version) &&
    /^\d{4}-\d{2}-\d{2}$/.test(data.date) &&
    isDownload(data.downloads?.arm64, data.version) &&
    isDownload(data.downloads?.x64, data.version);
  if (!valid) throw new Error("src/data/release.json is invalid. Run pnpm sync.");
  return data;
}

const files = import.meta.glob<Release>("../data/release.json", {
  eager: true,
  import: "default",
});
const data = Object.values(files)[0];

export const release: Release | null = data ? validate(data) : null;
