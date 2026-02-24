export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white">Analytics Hub</h1>
          <p className="text-zinc-400 text-sm mt-1">
            Performance de anúncios e e-commerce
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}
