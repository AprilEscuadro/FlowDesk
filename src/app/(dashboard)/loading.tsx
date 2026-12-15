import { Skeleton } from "@/components/ui/skeleton";

// Shows while any page inside the app shell is loading.
export default function DashboardLoading() {
    return (
        <div className="mx-auto max-w-3xl space-y-6" aria-busy="true" aria-live="polite">
            <span className="sr-only">Loading...</span>
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-10 w-full" />
            <div className="space-y-2">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
            </div>
        </div>
    );
}