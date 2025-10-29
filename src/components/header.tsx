import { Recycle } from "lucide-react";

export function Header() {
  return (
    <header className="border-b bg-card">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-3">
          <Recycle className="h-8 w-8 text-primary" />
          <h1 className="text-xl font-bold tracking-tight text-foreground font-headline">
            E-Waste Sorter
          </h1>
        </div>
      </div>
    </header>
  );
}
