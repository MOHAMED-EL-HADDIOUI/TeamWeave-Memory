'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Search as SearchIcon, Filter, X, Loader2, Clock, MessageSquare, Mail, FileText, Users, Download, Share2, Flag, ChevronRight, Sparkles, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn, formatRelativeTime } from '@/lib/utils';
import Link from 'next/link';

const types = ['MESSAGE', 'EMAIL', 'DOCUMENT', 'FILE', 'TASK', 'EVENT', 'NOTE', 'MEETING', 'DECISION', 'CONTACT'];

const typeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  MESSAGE: MessageSquare, EMAIL: Mail, DOCUMENT: FileText, FILE: FileText,
  TASK: Clock, EVENT: Clock, NOTE: FileText, MEETING: Users, DECISION: Users, CONTACT: Users,
};

const mockResults = [
  { id: '1', type: 'MESSAGE', title: 'Q4 Planning Decision', source: 'Slack #leadership', author: 'Sarah Chen', time: '2h ago', content: 'Decided to move forward with the new architecture proposal. The team agreed on using Next.js 14 with Server Components for the frontend.', excerpt: 'Decided to move forward with the new architecture proposal...', tags: ['decision', 'architecture', 'q4'] },
  { id: '2', type: 'EMAIL', title: 'Contract Renewal - Acme Corp', source: 'Gmail', author: 'Legal Team', time: '4h ago', content: 'Please review the updated terms for the Acme Corp renewal. The contract value has increased by 15% with new SLA terms.', excerpt: 'Please review the updated terms for the Acme Corp renewal...', tags: ['contract', 'legal', 'acme'] },
  { id: '3', type: 'DOCUMENT', title: 'API Design Doc v2.1', source: 'Google Drive', author: 'Mike Johnson', time: '6h ago', content: 'Updated the authentication flow section with new OAuth2 details.', excerpt: 'Updated the authentication flow section with new OAuth2 details...', tags: ['api', 'auth', 'docs'] },
  { id: '4', type: 'MESSAGE', title: 'Bug Fix Deployed', source: 'Slack #engineering', author: 'Alex Kim', time: '8h ago', content: 'Hotfix for the payment processing issue is now live.', excerpt: 'Hotfix for the payment processing issue is now live...', tags: ['bug', 'payment', 'hotfix'] },
  { id: '5', type: 'MEETING', title: 'Weekly Sync Notes', source: 'Calendar', author: 'Team Lead', time: '1d ago', content: 'Action items: 1. Update docs 2. Review PRs 3. Plan sprint.', excerpt: 'Action items: 1. Update docs 2. Review PRs 3. Plan sprint...', tags: ['meeting', 'sync', 'action-items'] },
];

function getTypeBadge(type: string) {
  const colors: Record<string, string> = {
    MESSAGE: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
    EMAIL: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    DOCUMENT: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    MEETING: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
  };
  return colors[type] || 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
}

export default function SearchPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);

  const { data: results, isLoading } = useQuery({
    queryKey: ['search', query, selectedTypes],
    queryFn: async () => {
      if (!query.trim()) return [];
      await new Promise(r => setTimeout(r, 500));
      return mockResults.filter(r =>
        (r.content.toLowerCase().includes(query.toLowerCase()) ||
        r.title.toLowerCase().includes(query.toLowerCase())) &&
        (selectedTypes.length === 0 || selectedTypes.includes(r.type))
      );
    },
    enabled: query.length > 0,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/dashboard/search?q=${encodeURIComponent(query)}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="animate-fade-in-up">
        <h1 className="text-3xl font-bold tracking-tight">Search Memories</h1>
        <p className="text-muted-foreground">Find anything across all your team&apos;s conversations, documents, and emails</p>
      </div>

      {/* Search Bar */}
      <div className="animate-fade-in-up animate-delay-100">
        <Card className="border-border/60">
          <CardContent className="p-4 sm:p-6">
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="relative">
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-primary/5 via-transparent to-primary/5 opacity-50" />
                <div className="relative flex items-center bg-muted/50 border border-border/60 rounded-2xl overflow-hidden focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 ring-offset-background transition-all">
                  <SearchIcon className="absolute left-4 w-5 h-5 text-muted-foreground" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search memories... (try: 'Q4 budget decision', 'API auth', 'Sarah contract')"
                    className="flex-1 bg-transparent pl-12 pr-4 py-3.5 text-base outline-none placeholder:text-muted-foreground/60"
                    autoFocus
                  />
                  {query && (
                    <Button type="button" variant="ghost" size="icon" className="mr-1 h-8 w-8 rounded-lg" onClick={() => setQuery('')} aria-label="Clear search">
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                  <kbd className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 mr-3 bg-background border rounded-md text-xs text-muted-foreground font-mono">
                    ⌘K
                  </kbd>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="gap-2 h-9 rounded-xl">
                      <SlidersHorizontal className="w-4 h-4" />
                      Type
                      {selectedTypes.length > 0 && (
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs font-medium">
                          {selectedTypes.length}
                        </span>
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-56">
                    <DropdownMenuLabel>Memory Types</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {types.map((type) => (
                      <DropdownMenuItem key={type} className="flex items-center gap-2" onClick={() => {
                        setSelectedTypes(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]);
                      }}>
                        <div className={cn('w-2 h-2 rounded-full', selectedTypes.includes(type) ? 'bg-primary' : 'bg-transparent border border-border')} />
                        <span className="flex-1 capitalize">{type.toLowerCase()}</span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                <div className="flex-1" />
                {results && results.length > 0 && (
                  <span className="text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">{results.length}</span> result{results.length !== 1 ? 's' : ''}
                  </span>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Results */}
      {query && (
        <div className="space-y-4 animate-fade-in-up animate-delay-200">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <div className="relative w-10 h-10">
                <div className="absolute inset-0 rounded-full border-2 border-primary/20" />
                <div className="absolute inset-0 rounded-full border-2 border-primary border-t-transparent animate-spin" />
              </div>
              <p className="text-sm text-muted-foreground">Searching...</p>
            </div>
          ) : results && results.length > 0 ? (
            results.map((result, i) => {
              const Icon = typeIcons[result.type] || FileText;
              const typeBadge = getTypeBadge(result.type);
              return (
                <div
                  key={result.id}
                  className="group bg-card border border-border/60 rounded-2xl hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 animate-fade-in-up"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <div className="p-5">
                    <div className="flex gap-4">
                      <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ring-1 ring-black/5', typeBadge)}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-start gap-2 mb-1.5">
                          <Link
                            href={`/dashboard/memories/${result.id}`}
                            className="font-semibold hover:text-primary transition-colors"
                          >
                            {result.title}
                          </Link>
                          <Badge variant="outline" className={cn('text-[10px] px-1.5 py-0 h-5', typeBadge)}>
                            {result.type}
                          </Badge>
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5 bg-muted/50 text-muted-foreground">
                            {result.source}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{result.excerpt}</p>
                        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1.5">
                            <Avatar className="h-5 w-5">
                              <AvatarFallback className="text-[10px]">{result.author[0]}</AvatarFallback>
                            </Avatar>
                            <span>{result.author}</span>
                          </div>
                          <span>·</span>
                          <span>{result.time}</span>
                          <span>·</span>
                          <div className="flex gap-1">
                            {result.tags.map(tag => (
                              <span key={tag} className="chip">{tag}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-start gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" aria-label="Download"><Download className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" aria-label="Share"><Share2 className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" aria-label="Flag"><Flag className="w-4 h-4" /></Button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-20">
              <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                <SearchIcon className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-1">No results found</h3>
              <p className="text-muted-foreground text-sm">Try adjusting your search terms or filters</p>
            </div>
          )}
        </div>
      )}

      {/* Empty state */}
      {!query && (
        <div className="text-center py-20 animate-fade-in animate-delay-300">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center mx-auto mb-4">
            <SearchIcon className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-lg font-semibold mb-1">Search your team&apos;s knowledge</h3>
          <p className="text-muted-foreground text-sm max-w-md mx-auto">
            Ask anything in natural language — find decisions, documents, and conversations across all your integrations
          </p>
        </div>
      )}
    </div>
  );
}
