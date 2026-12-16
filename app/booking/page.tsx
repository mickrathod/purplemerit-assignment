import type { Metadata } from 'next';
import { CreatorDashboard } from '../../src/dashboard/dashboard';
import './dashboard.css';
export const metadata: Metadata = { title:'Bookings | Creators.app' };
export default function Page() { return <CreatorDashboard/>; }
