// 1 -> "1 part", 2 -> "2 parts"; pass the plural for irregular words
export function plural(count: number, singular: string, pluralForm = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}
