type Values = Record<string, string>

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function get<T>(from: Record<string, T>, key: string): T {
  if (!Object.hasOwn(from, key)) throw new Error(`Email template uses unknown "${key}"`)
  return from[key]
}

/**
 * Fills in an HTML email from the emails/ folder.
 *
 * - `{{key}}` becomes the value, always HTML-escaped: names and addresses are
 *   typed by customers.
 * - `<!-- each:key -->…<!-- end:key -->` is repeated once per entry in
 *   `sections[key]`, so an empty list leaves it out.
 *
 * Everything is replaced in one pass, so text a customer typed is never
 * treated as part of the template.
 */
export function renderTemplate(html: string, values: Values, sections: Record<string, Values[]>): string {
  // The comment at the top is for whoever edits the file, not for customers
  const body = html.replace(/^(<!DOCTYPE html>)\s*<!--[\s\S]*?-->/i, '$1')

  return body.replace(
    /<!-- each:(\w+) -->([\s\S]*?)<!-- end:\1 -->|\{\{(\w+)\}\}/g,
    (_match, section: string | undefined, inner: string, key: string) =>
      section
        ? get(sections, section)
            .map((entry) => renderTemplate(inner, { ...values, ...entry }, {}))
            .join('')
        : escapeHtml(get(values, key))
  )
}
