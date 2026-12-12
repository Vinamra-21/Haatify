import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Admin sign in" };

export default function AdminLoginPage({ searchParams }: { searchParams: { next?: string } }) {
  return <AuthForm mode="login" next={searchParams.next} adminOnly />;
}
