import Link from 'next/link';

const NotFound = () => (
  <main className="grid min-h-screen place-items-center px-6">
    <div className="surface max-w-md rounded-3xl p-8 text-center">
      <p className="mono text-sm text-indigo-300">404</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">
        Signal not found
      </h1>
      <p className="mt-3 text-zinc-400">
        The page you requested does not exist.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex rounded-full bg-white px-5 py-2.5 font-medium text-black">
        Return home
      </Link>
    </div>
  </main>
);

export default NotFound;
