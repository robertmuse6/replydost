import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Start automating your Instagram
          </h1>
          <p className="text-gray-500 mt-1">Free forever. No credit card needed.</p>
        </div>
        <SignUp />
      </div>
    </div>
  );
}
