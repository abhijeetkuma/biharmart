/**
 * Renders a JSON-LD structured-data block. Pass one schema.org object or an array
 * of them. Rendered server-side; no client JS.
 */
export default function JsonLd({ data }: { data: object | object[] }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
