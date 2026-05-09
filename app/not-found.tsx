import Link from "next/link"
import { protocol, rootDomain } from "@/lib/utils"

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        <div className="mb-8">
          <div className="text-6xl mb-4">🚀</div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Portfolio Not Found
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            This portfolio hasn't been created yet, or the URL is incorrect.
          </p>
        </div>

        <div className="space-y-4">
          <Link
            href="/onboarding"
            className="block w-full bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Create Your Portfolio
          </Link>
          
          <Link
            href={`${protocol}://${rootDomain}`}
            className="block w-full border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            Go to Homepage
          </Link>
        </div>

        <div className="mt-12 text-sm text-gray-500">
          <p>Build your professional portfolio in minutes with LinkedIn data.</p>
          <p className="mt-1">Choose from three beautiful themes and showcase your work.</p>
        </div>
      </div>
    </div>
  )
}
