import { Nav } from '@/components/nav';
import { Admin } from '@/components/admin';

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black">
      <Nav />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <Admin />
      </main>
    </div>
  );
}

