import { MapPin, Phone } from 'lucide-react'
import Link from 'next/link'
function Footer() {
  return (
    <footer className="border-t bg-white px-4 py-8 text-sm text-stone-600 md:px-10">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="flex flex-col gap-2 sm:flex-row sm:gap-8">
          <span className="flex items-center gap-2">
            <MapPin className="size-4 text-emerald-800" />
            Station Road, Brahmanbaria, Sirajganj
          </span>
          <span className="flex items-center gap-2">
            <Phone className="size-4 text-emerald-800" />
            01711-000111
          </span>
          <span>Check-in from 12:00 pm · Check-out by 11:00 am</span>
        </div>
        <div className="flex gap-5 text-xs font-medium">
          <Link href="/" className="hover:text-emerald-900">
            Rooms
          </Link>
          <Link href="/my-bookings" className="hover:text-emerald-900">
            My Bookings
          </Link>
          <Link href="/auth/login" className="hover:text-emerald-900">
            Sign in
          </Link>
          <Link href="/admin" className="text-emerald-900 underline">
            Staff login
          </Link>
        </div>
      </div>
    </footer>  )
}

export default Footer