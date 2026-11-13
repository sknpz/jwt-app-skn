export function formValues(form: HTMLFormElement) {
  const values: Record<string, FormDataEntryValue | null> = {};
  new FormData(form).forEach((value, key) => {
    values[key] = value === '' ? null : value;
  });
  return values;
}

export function withQuery(path: string, params: Record<string, string>) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) {
      query.set(key, value);
    }
  }
  const text = query.toString();
  return text ? `${path}?${text}` : path;
}
