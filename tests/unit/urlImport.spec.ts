import { describe, expect, it } from 'vitest';
import { mergeParsedUrlImports, parseUrlFileText, parseUrlInputText } from '../../src/helpers/urlImport.ts';

describe('urlImport', () => {
  it('parses multiple input urls separated by commas, whitespace, and newlines', () => {
    const result = parseUrlInputText(
      'https://example.com/a, https://example.com/b\nhttps://example.com/c\tinvalid',
    );

    expect(result.urls).toEqual([
      'https://example.com/a',
      'https://example.com/b',
      'https://example.com/c',
    ]);
    expect(result.skipped).toBe(1);
  });

  it('extracts urls from csv-like file content', () => {
    const result = parseUrlFileText(
      'title,url\nExample,https://example.com/watch?v=1\nTwo,https://example.com/watch?v=2',
    );

    expect(result.urls).toEqual([
      'https://example.com/watch?v=1',
      'https://example.com/watch?v=2',
    ]);
  });

  it('deduplicates merged imports', () => {
    const result = mergeParsedUrlImports([
      { urls: ['https://example.com/a', 'https://example.com/b'], skipped: 1 },
      { urls: ['https://example.com/b', 'https://example.com/c'], skipped: 2 },
    ]);

    expect(result.urls).toEqual([
      'https://example.com/a',
      'https://example.com/b',
      'https://example.com/c',
    ]);
    expect(result.skipped).toBe(3);
  });
});

describe('CSV column boundaries', () => {
  it('keeps notes out of a URL and separates adjacent URL columns', () => {
    const text = 'title,url,notes\nExample,https://example.org/watch?v=1,single video\n'
      + 'Two,https://example.org/a,https://example.org/b';
    expect(parseUrlFileText(text, 'list.CSV')).toEqual({
      urls: ['https://example.org/watch?v=1', 'https://example.org/a', 'https://example.org/b'],
      skipped: 0,
    });
  });

  it('preserves commas within quoted fields and plain text links', () => {
    const url = 'https://example.org/watch?ids=1,2';
    expect(parseUrlFileText(`"A ""quoted"" title","${url}",notes`, 'list.csv').urls).toEqual([url]);
    expect(parseUrlFileText(url, 'list.txt').urls).toEqual([url]);
  });
});
