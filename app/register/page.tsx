import AuthForm from "@/components/AuthForm";
export const metadata = { title: "Register" };
export default function Page({ searchParams }: { searchParams: { next?: string } }) {
  return <AuthForm mode="register" next={searchParams.next} />;
}
