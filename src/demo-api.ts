export const demoActions = ['login','register','reset','send-code','verify-code','profile','google','apple'] as const;
export type DemoAction = typeof demoActions[number];
export function isDemoAction(value: unknown): value is DemoAction {
  return typeof value === 'string' && (demoActions as readonly string[]).includes(value);
}

export async function simulate(action: DemoAction) {
  const result = await fetch('/api/auth', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ demo: true, action }), cache: 'no-store',
  });
  if (!result.ok) throw new Error('The demo is unavailable. Please try again.');
}
