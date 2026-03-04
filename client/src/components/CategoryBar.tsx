import { useStore } from "@/store/StoreContext";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

export function CategoryBar({ 
  activeCategory, 
  setActiveCategory 
}: { 
  activeCategory: string | null;
  setActiveCategory: (id: string | null) => void;
}) {
  const { categories } = useStore();

  return (
    <div id="categories-section" className="w-full bg-white border-b border-border shadow-sm sticky top-[10rem] z-30">
      <div className="container mx-auto px-2">
        <ScrollArea className="w-full whitespace-nowrap">
          <div className="flex w-max space-x-3 p-4">
            <button
              onClick={() => setActiveCategory(null)}
              className={cn(
                "px-5 py-2 rounded-full font-medium text-sm transition-all duration-200 shadow-sm",
                activeCategory === null 
                  ? "bg-secondary text-primary ring-2 ring-primary/20" 
                  : "bg-muted text-muted-foreground hover:bg-secondary/50 hover:text-primary"
              )}
            >
              All Products
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={cn(
                  "px-5 py-2 rounded-full font-medium text-sm transition-all duration-200 shadow-sm",
                  activeCategory === cat.id 
                    ? "bg-secondary text-primary ring-2 ring-primary/20" 
                    : "bg-muted text-muted-foreground hover:bg-secondary/50 hover:text-primary"
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>
          <ScrollBar orientation="horizontal" className="hidden" />
        </ScrollArea>
      </div>
    </div>
  );
}
