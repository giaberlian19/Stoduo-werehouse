import FullBackground from "@/components/background/fullbackground/page";

export default function FormLogin() {
  return (
    <main className="relative flex min-h-screen items-center justify-center px-4">
      <FullBackground />
      <div className="relative z-10 w-full max-w-md rounded-lg bg-white p-8 shadow-md">
        <h1 className="mb-6 text-center text-2xl font-bold">Login</h1>
        <form>
          <div className="mb-4">
            <label htmlFor="username" className="mb-2 block font-semibold">
              Username
            </label>
            <input
              type="text"
              id="username"
              className="w-full rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="mb-6">
            <label htmlFor="password" className="mb-2 block font-semibold">
              Password
            </label>
            <input
              type="password"
              id="password"
              className="w-full rounded border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded bg-blue-500 px-4 py-2 font-semibold text-white hover:bg-blue-600 focus:outline-none"
          >
            Login
          </button>
        </form>
      </div>
    </main>
  );
}
