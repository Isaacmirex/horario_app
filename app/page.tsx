import Link from "next/link";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await auth();

  if (session?.user) {
    redirect('/admin');
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white text-black">
      <div className="text-center max-w-2xl px-4">
        <h1 className="mb-6 text-6xl font-extrabold tracking-tighter text-black">Horario App</h1>
        <p className="mb-10 text-xl text-gray-600 font-light">Manega tu tiempo con precision y elegancia.</p>
        <div className="flex justify-center space-x-6">
          <Link
            href="/login"
            className="px-8 py-3 text-lg font-medium text-white bg-black rounded-lg hover:bg-gray-800 transition duration-300"
          >
            Log In
          </Link>
          <Link
            href="/register"
            className="px-8 py-3 text-lg font-medium text-black border-2 border-black rounded-lg hover:bg-black hover:text-white transition duration-300"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
}
