import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back to ReplyDost
          </h1>
          <p className="text-gray-500 mt-1">Sign in to manage your automations</p>
        </div>
        <SignIn />
      </div>
    </div>
  );
}
