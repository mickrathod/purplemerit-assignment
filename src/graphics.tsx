const icons = {
  arrow:'<path d="M19 12H5m6-6-6 6 6 6"/>',
  phone:'<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M10 18h4"/>',
  eye:'<path d="M2 12s3.6-6.2 10-6.2S22 12 22 12s-3.6 6.2-10 6.2S2 12 2 12Z"/><circle cx="12" cy="12" r="2.7"/>',
  eyeOff:'<path d="m3 3 18 18M10 6a11 11 0 0 1 2-.2c6.4 0 10 6.2 10 6.2s-1 1.8-3 3.5m-3 2a10 10 0 0 1-4 .7C5.6 18.2 2 12 2 12s1.4-2.4 4-4.2"/>',
  alert:'<path d="M10.6 4.4a1.6 1.6 0 0 1 2.8 0l7.1 12.9a1.6 1.6 0 0 1-1.4 2.4H4.9a1.6 1.6 0 0 1-1.4-2.4zM12 9v4m0 3h.01"/>',
  user:'<circle cx="12" cy="7" r="4.2"/><path d="M4.8 21v-2.4a4.5 4.5 0 0 1 4.5-4.5h5.4a4.5 4.5 0 0 1 4.5 4.5V21z"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m4 17 5-5 5 5m0-2 2-2 4 4"/><circle cx="15" cy="9" r="1"/>',
};
const icon = (name: keyof typeof icons) => '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
const google = '<svg class="icon" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.7 2.4 30.3 0 24 0 14.6 0 6.4 5.4 2.5 13.3l7.8 6.1C12.1 13.7 17.6 9.5 24 9.5Z"/><path fill="#4285F4" d="M47 24.5c0-1.5-.1-3-.4-4.5H24v9h12.9a11 11 0 0 1-4.8 7.2l7.8 6.1c4.5-4.1 7.1-10.2 7.1-17.8Z"/><path fill="#FBBC05" d="M10.3 28.6a14.4 14.4 0 0 1 0-9.2l-7.8-6.1a24 24 0 0 0 0 21.4z"/><path fill="#34A853" d="M24 48c6.5 0 12-2.1 15.9-5.7l-7.8-6.1c-2.2 1.5-4.9 2.3-8.1 2.3-6.4 0-11.9-4.2-13.7-9.9l-7.8 6.1C6.4 42.6 14.6 48 24 48Z"/></svg>';
const apple = '<svg class="icon" viewBox="0 0 24 24" fill="#000" aria-hidden="true"><path d="M17.1 12.4c0-2 1.6-3 1.7-3.1-1-1.5-2.6-1.7-3.1-1.8-1.3-.1-2.5.8-3.2.8-.7 0-1.7-.8-2.8-.8C7 7.6 5 9.6 5 12.6c0 1.8.7 3.7 1.5 5 1 .9 1.7 2.4 2.9 2.4 1.2-.1 1.6-.8 3-.8 1.3 0 1.7.8 3 .8 1.3 0 2-1.2 2.8-2.4.7-1 1-2 1.1-2.1-.1-.1-2.2-.9-2.2-3.1ZM15 6.1c.6-.7 1-1.6.9-2.5-.8 0-1.8.5-2.4 1.2-.5.6-1 1.6-.8 2.5.9 0 1.8-.5 2.3-1.2Z"/></svg>';

export function Icon({ name }: { name: keyof typeof icons | "google" | "apple" }) {
  const svg = name === "google" ? google : name === "apple" ? apple : icon(name);
  return <span className="icon-wrap" aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />;
}
