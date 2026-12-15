import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
            <p className="text-5xl font-semibold text-primary">404</p>
            <h1 className="text-2xl font-semibold">We could not find that page</h1>
            <p className="max-w-sm text-sm text-muted-foreground">
                It may have been moved or deleted, or the link may be wrong.
            </p>
            <Link href="/" className={buttonVariants()}>
                Back to FlowDesk
            </Link>
        </main>
    );
}