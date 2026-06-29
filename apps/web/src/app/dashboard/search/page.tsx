'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Search, Filter, X, Loader2, Clock, MessageSquare, Mail, FileText, Users, Download, Share2, Flag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn, formatRelativeTime, truncate } from '@/lib/utils';
import Link from 'next/link';

const types = ['MESSAGE', 'EMAIL', 'DOCUMENT', 'FILE', 'TASK', 'EVENT', 'NOTE', 'MEETING', 'DECISION', 'CONTACT'];

const typeIcons = {
  MESSAGE: MessageSquare,
  EMAIL: Mail,
  DOCUMENT: FileText,
  FILE: FileText,
  TASK: Clock,
  EVENT: Clock,
  NOTE: FileText,
  MEETING: Users,
  DECISION: Users,
  CONTACT: Users,
};

const mockResults = [
  { id: '1', type: 'MESSAGE', title: 'Q4 Planning Decision', source: 'Slack #leadership', author: 'Sarah Chen', time: '2h ago', content: 'Decided to move forward with the new architecture proposal. The team agreed on using Next.js 14 with Server Components for the frontend. Sarah will create the RFC document by EOD Friday.', excerpt: 'Decided to move forward with the new architecture proposal...', tags: ['decision', 'architecture', 'q4'] },
  { id: '2', type: 'EMAIL', title: 'Contract Renewal - Acme Corp', source: 'Gmail', author: 'Legal Team', time: '4h ago', content: 'Please review the updated terms for the Acme Corp renewal. The contract value has increased by 15% with new SLA terms. Response needed by Dec 20.', excerpt: 'Please review the updated terms for the Acme Corp renewal...', tags: ['contract', 'legal', 'acme'] },
  { id: '3', type: 'DOCUMENT', title: 'API Design Doc v2.1', source: 'Google Drive', author: 'Mike Johnson', time: '6h ago', content: 'Updated the authentication flow section with new OAuth2 details. Added refresh token rotation and PKCE implementation guide.', excerpt: 'Updated the authentication flow section with new OAuth2 details...', tags: ['api', 'auth', 'docs'] },
  { id: '4', type: 'MESSAGE', title: 'Bug Fix Deployed', source: 'Slack #engineering', author: 'Alex Kim', time: '8h ago', content: 'Hotfix for the payment processing issue is now live. The race condition in the webhook handler has been resolved.', excerpt: 'Hotfix for the payment processing issue is now live...', tags: ['bug', 'payment', 'hotfix'] },
  { id: '5', type: 'MEETING', title: 'Weekly Sync Notes', source: 'Calendar', author: 'Team Lead', time: '1d ago', content: 'Action items: 1. Update docs 2. Review PRs 3. Plan sprint. Decisions: Move to weekly releases. Blockers: API rate limits.', excerpt: 'Action items: 1. Update docs 2. Review PRs 3. Plan sprint...', tags: ['meeting', 'sync', 'action-items'] },
];

export default function SearchPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const { data: results, isLoading } = useQuery({
    queryKey: ['search', query, selectedTypes],
    queryFn: async () => {
      if (!query.trim()) return [];
      setIsSearching(true);
      await new Promise(r => setTimeout(r, 500));
      setIsSearching(false);
      return mockResults.filter(r => 
        r.content.toLowerCase().includes(query.toLowerCase()) ||
        r.title.toLowerCase().includes(query.toLowerCase()) &&
        (selectedTypes.length === 0 || selectedTypes.includes(r.type))
      );
    },
    enabled: query.length > 0,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/dashboard/search?q=${encodeURIComponent(query)}`);
  };

  const typeColors: Record<string, string> = {
    MESSAGE: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
    EMAIL: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    DOCUMENT: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    FILE: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
    MEETING: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
    DEFAULT: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Search Memories</h1>
          <p className="text-muted-foreground">Find anything across all your team&apos;s conversations, documents, and emails</p>
        </div>
      </div>

      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search memories... (try: 'Q4 budget decision', 'API auth', 'Sarah contract')"
                className="w-full pl-11 pr-4 py-3 bg-muted border border-border rounded-lg text-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                autoFocus
              />
              {query && (
                <Button type="button" variant="ghost" size="icon" className="absolute right-2 top-1/2 -translate-y-1/2" onClick={() => setQuery('')}>
                  <X className="w-5 h-5" />
                </Button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <Filter className="w-4 h-4" />
                    Filter by Type
                    {selectedTypes.length > 0 && (
                      <span className="bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300 text-xs px-2 py-0.5 rounded-full">
                        {selectedTypes.length}
                      </span>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>Memory Types</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {types.map((type) => (
                    <DropdownMenuItem key={type} className="flex items-center gap-2" onClick={() => {
                      setSelectedTypes(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]);
                    }}>
                      <span className={cn('w-2 h-2 rounded-full', selectedTypes.includes(type) ? 'bg-primary-500' : 'bg-transparent border border-border')} />
                      <span className="flex-1 capitalize">{type.toLowerCase()}</span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <div className="flex-1" />
              {results && results.length > 0 && (
                <span className="text-sm text-muted-foreground">{results.length} result{results.length !== 1 ? 's' : ''}</span>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {query && (
        <div className="space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
            </div>
          ) : results && results.length > 0 ? (
            results.map((result) => {
              const Icon = typeIcons[result.type as keyof typeof typeIcons] || FileText;
              const typeColor = typeColors[result.type] || typeColors.DEFAULT;
              return (
                <Card key={result.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex gap-4">
                      <div className={cn('w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0', typeColor)}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-start gap-2 mb-2">
                          <Link href={`/dashboard/memories/${result.id}`} className="font-semibold text-lg hover:text-primary-600">
                            {result.title}
                          </Link>
                          <span className={cn('px-2 py-0.5 rounded text-xs font-medium', typeColor)}>
                            {result.type}
                          </span>
                          <span className="px-2 py-0.5 rounded text-xs font-medium bg-muted text-muted-foreground">
                            {result.source}
                          </span>
                        </div>
                        <p className="text-muted-foreground mb-3 line-clamp-2">{result.excerpt}</p>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Avatar className="h-5 w-5">
                              <AvatarFallback className="text-xs">{result.author[0]}</AvatarFallback>
                            </Avatar>
                            <span>{result.author}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            <span>{result.time}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            {result.tags.map(tag => (
                              <span key={tag} className="px-2 py-0.5 bg-muted rounded text-xs">{tag}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Share2 className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Flag className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <Card className="text-center py-12">
              <CardContent>
                <Search className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-medium mb-2">No results found</h3>
                <p className="text-muted-foreground">Try adjusting your search terms or filters</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}