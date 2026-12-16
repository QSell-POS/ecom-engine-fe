"use client";

import { useRouter } from "next/navigation";
import { useGlobalSearch, type SearchResult } from "@/hooks/use-global-search";
import {
  CommandDialog,
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
} from "@/components/ui/command";
import {
  PackageIcon,
  UsersIcon,
  ShoppingCartIcon,
  ReceiptIcon,
  PlusIcon,
} from "lucide-react";

const ICON_MAP: Record<string, typeof PackageIcon> = {
  product: PackageIcon,
  contact: UsersIcon,
  order: ShoppingCartIcon,
  sale: ReceiptIcon,
};

interface GlobalSearchProps {
  context?: "commerce" | "pos";
}

export function GlobalSearch({ context }: GlobalSearchProps) {
  const router = useRouter();
  const { open, setOpen, query, search, results, isPending, close } = useGlobalSearch();

  function handleSelect(result: SearchResult) {
    close();
    router.push(result.href);
  }

  function handleQuickCreate(type: "product" | "contact") {
    close();
    if (type === "product") {
      router.push(context === "pos" ? "/pos/products" : "/products/create");
    } else {
      router.push(context === "pos" ? "/pos/contacts" : "/customers");
    }
  }

  return (
    <CommandDialog open={open} onOpenChange={setOpen} title="Search" description="Search products, contacts, and documents">
      <Command shouldFilter={false}>
        <CommandInput
          placeholder="Search products, contacts, documents..."
          value={query}
          onValueChange={search}
        />
        <CommandList>
          {!query && !isPending && (
            <CommandGroup heading="Quick Actions">
              <CommandItem onSelect={() => handleQuickCreate("product")}>
                <PlusIcon className="mr-2 size-4" />
                New Product
              </CommandItem>
              <CommandItem onSelect={() => handleQuickCreate("contact")}>
                <PlusIcon className="mr-2 size-4" />
                New Contact
              </CommandItem>
            </CommandGroup>
          )}

          {query && !isPending && results.length === 0 && (
            <CommandEmpty>No results found.</CommandEmpty>
          )}

          {query && isPending && (
            <CommandEmpty>Searching...</CommandEmpty>
          )}

          {results.length > 0 && (
            <>
              {(["product", "contact", "order", "sale"] as const).map((type) => {
                const group = results.filter((r) => r.type === type);
                if (group.length === 0) return null;
                const Icon = ICON_MAP[type] ?? PackageIcon;
                const label =
                  type === "product" ? "Products"
                    : type === "contact" ? "Contacts"
                    : type === "order" ? "Orders"
                    : "Sales";
                return (
                  <CommandGroup key={type} heading={label}>
                    {group.map((r) => (
                      <CommandItem key={r.id} onSelect={() => handleSelect(r)}>
                        <Icon className="mr-2 size-4 text-muted-foreground" />
                        <div className="flex flex-col">
                          <span>{r.title}</span>
                          {r.subtitle && (
                            <span className="text-xs text-muted-foreground">{r.subtitle}</span>
                          )}
                        </div>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                );
              })}
            </>
          )}

          {!query && (
            <>
              <CommandSeparator />
              <CommandGroup heading="Tips">
                <CommandItem disabled>
                  <span className="text-muted-foreground text-xs">
                    Type to search across products, contacts, and documents
                  </span>
                </CommandItem>
              </CommandGroup>
            </>
          )}
        </CommandList>
      </Command>
    </CommandDialog>
  );
}

export function SearchTrigger({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-8 w-56 items-center gap-2 rounded-md border border-input bg-background px-3 text-sm text-muted-foreground hover:bg-accent transition-colors"
    >
      <span className="flex-1 text-left">Search...</span>
      <kbd className="pointer-events-none hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground sm:flex">
        <span className="text-xs">⌘</span>K
      </kbd>
    </button>
  );
}
