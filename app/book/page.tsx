import type { Metadata } from 'next';
import { BookingFlow } from '../../src/booking-flow';
import './booking.css';

export const metadata: Metadata = { title:'Book a session | Creators.app demo' };
export default function BookingPage() { return <BookingFlow />; }
