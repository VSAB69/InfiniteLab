import Link from "next/link";

export default function ServicesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r shadow-sm p-6">
        <h2 className="text-xl font-bold text-blue-700 mb-8">
          Medical Services
        </h2>

        <nav className="flex flex-col space-y-4">
          <Link
            href="/services/tests"
            className="text-gray-700 hover:text-blue-600 font-medium"
          >
            Individual Tests
          </Link>

          <Link
            href="/services/parent-tests"
            className="text-gray-700 hover:text-blue-600 font-medium"
          >
            Parent Tests
          </Link>

          <Link
            href="/services/packages"
            className="text-gray-700 hover:text-blue-600 font-medium"
          >
            Packages
          </Link>
        </nav>
      </aside>

      {/* Content */}
      <main className="flex-1 p-10">{children}</main>
    </div>
  );
}
