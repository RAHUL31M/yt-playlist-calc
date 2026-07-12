import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        The page you're looking for doesn't exist. Head back and paste a playlist URL instead.
      </p>
      <Button asChild>
        <Link href="/">Back to calculator</Link>
      </Button>
    </div>
  );
}
