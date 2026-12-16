export const DEMO_EMAIL = 'aanya@example.com';
export const DEMO_PASSWORD = 'Creator123!';
export const DEMO_CODE = '123456';
export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
export const isMobile = (value: string) => /^\d{10}$/.test(value.replace(/[\s-]/g, ''));
export const isStrong = (value: string) => value.length >= 8 && /[a-z]/i.test(value) && /\d/.test(value) && /[^a-z\d\s]/i.test(value);
export const isUsername = (value: string) => /^[a-z\d][a-z\d._]{2,29}$/i.test(value);
export const isTaken = (value: string) => ['aanya', 'admin', 'creators'].includes(value.toLowerCase());
export const photoIssue = (file: Pick<File, "type" | "size">) => !['image/png', 'image/jpeg'].includes(file.type)
  ? 'Please use a PNG or JPG image.'
  : file.size >= 5_000_000 ? 'This file is too large. Please use a PNG or JPG under 5MB.' : '';
