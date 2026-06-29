import { OpenAIEmbeddings, ChatOpenAI } from '@langchain/openai';
import { SupabaseVectorStore } from '@langchain/community/vectorstores/supabase';
import { createClient } from '@supabase/supabase-js';
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';
import { MemoryVectorStore } from 'langchain/vectorstores/memory';
import { Document } from '@langchain/core/documents';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { z } from 'zod';
import { prisma } from '@teamweave/db';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export const embeddings = new OpenAIEmbeddings({
  modelName: 'text-embedding-3-small',
  dimensions: 1536,
});

export const llm = new ChatOpenAI({
  modelName: 'gpt-4o-mini',
  temperature: 0.3,
});

export const summarizationLlm = new ChatOpenAI({
  modelName: 'gpt-4o-mini',
  temperature: 0.1,
});

const textSplitter = new RecursiveCharacterTextSplitter({
  chunkSize: 1500,
  chunkOverlap: 200,
  separators: ['\n\n', '\n', '. ', ' ', ''],
});

export async function generateEmbedding(text: string): Promise<number[]> {
  return embeddings.embedQuery(text);
}

export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  return embeddings.embedDocuments(texts);
}

export async function createVectorStore(teamId: string) {
  return SupabaseVectorStore.fromExistingIndex(embeddings, {
    client: supabase,
    tableName: 'memory_vectors',
    queryName: 'match_memory_vectors',
    filter: { teamId },
  });
}

export async function addToVectorStore(
  teamId: string,
  documents: Document[]
): Promise<string[]> {
  const vectorStore = await createVectorStore(teamId);
  const ids = await vectorStore.addDocuments(documents);
  return ids;
}

export async function searchVectorStore(
  teamId: string,
  query: string,
  k: number = 10,
  filter?: Record<string, unknown>
): Promise<Document[]> {
  const vectorStore = await createVectorStore(teamId);
  return vectorStore.similaritySearch(query, k, filter);
}

export async function searchVectorStoreByEmbedding(
  teamId: string,
  embedding: number[],
  k: number = 10,
  filter?: Record<string, unknown>
): Promise<Document[]> {
  const vectorStore = await createVectorStore(teamId);
  return vectorStore.similaritySearchVectorWithScore(embedding, k, filter);
}

export async function chunkAndEmbedContent(
  teamId: string,
  content: string,
  metadata: Record<string, unknown>
): Promise<{ ids: string[]; chunks: number }> {
  const docs = await textSplitter.createDocuments([content], [metadata]);
  const ids = await addToVectorStore(teamId, docs);
  return { ids, chunks: docs.length };
}

export async function removeFromVectorStore(
  teamId: string,
  ids: string[]
): Promise<void> {
  const vectorStore = await createVectorStore(teamId);
  await vectorStore.delete({ ids });
}

const SUMMARY_PROMPT = ChatPromptTemplate.fromTemplate(`
You are an expert at summarizing team communications and documents.
Create a concise, informative summary of the following content.

Content:
{content}

Context: This is a {type} from {source} in team {teamName}.

Guidelines:
- Keep summary under 200 words
- Highlight key decisions, action items, and important information
- Preserve important names, dates, and references
- Use professional, clear language
- Include any deadlines or follow-ups mentioned

Summary:
`);

export async function generateSummary(
  content: string,
  type: string,
  source: string,
  teamName: string
): Promise<string> {
  const chain = SUMMARY_PROMPT.pipe(summarizationLlm).pipe(new StringOutputParser());
  return chain.invoke({ content, type, source, teamName });
}

const ENTITY_EXTRACTION_PROMPT = ChatPromptTemplate.fromTemplate(`
Extract key entities from the following text. Return as JSON with these fields:
- people: array of person names mentioned
- organizations: array of company/organization names
- dates: array of dates mentioned (ISO format if possible)
- topics: array of key topics/themes
- actionItems: array of action items or tasks mentioned
- decisions: array of decisions made
- references: array of document/issue/ticket references

Text: {content}

Return valid JSON only.
`);

const EntitySchema = z.object({
  people: z.array(z.string()),
  organizations: z.array(z.string()),
  dates: z.array(z.string()),
  topics: z.array(z.string()),
  actionItems: z.array(z.string()),
  decisions: z.array(z.string()),
  references: z.array(z.string()),
});

export async function extractEntities(content: string): Promise<z.infer<typeof EntitySchema>> {
  const chain = ENTITY_EXTRACTION_PROMPT.pipe(llm).pipe(new StringOutputParser());
  const result = await chain.invoke({ content });
  const parsed = JSON.parse(result);
  return EntitySchema.parse(parsed);
}

const KNOWLEDGE_GRAPH_PROMPT = ChatPromptTemplate.fromTemplate(`
Analyze the following content and extract knowledge graph nodes and edges.
Return JSON with:
- nodes: array of { type, label, properties }
- edges: array of { sourceLabel, targetLabel, type, properties }

Types for nodes: Person, Organization, Project, Topic, Document, Task, Decision, Event, Technology
Types for edges: WORKS_FOR, MENTIONS, RELATES_TO, DEPENDS_ON, CREATED, PARTICIPATED_IN, DECIDED, ASSIGNED_TO, REFERENCES

Content: {content}

Return valid JSON only.
`);

const GraphSchema = z.object({
  nodes: z.array(z.object({
    type: z.string(),
    label: z.string(),
    properties: z.record(z.unknown()).optional(),
  })),
  edges: z.array(z.object({
    sourceLabel: z.string(),
    targetLabel: z.string(),
    type: z.string(),
    properties: z.record(z.unknown()).optional(),
  })),
});

export async function extractKnowledgeGraph(content: string): Promise<z.infer<typeof GraphSchema>> {
  const chain = KNOWLEDGE_GRAPH_PROMPT.pipe(llm).pipe(new StringOutputParser());
  const result = await chain.invoke({ content });
  const parsed = JSON.parse(result);
  return GraphSchema.parse(parsed);
}

const REMINDER_EXTRACTION_PROMPT = ChatPromptTemplate.fromTemplate(`
Extract any reminders, deadlines, follow-ups, or time-sensitive items from the content.
Return JSON array of reminders with:
- type: "follow_up" | "deadline" | "meeting" | "task" | "custom"
- title: brief title
- description: details
- dueDate: ISO date string if mentioned
- priority: "high" | "medium" | "low"

Content: {content}

Return empty array if none found. Valid JSON only.
`);

const ReminderSchema = z.array(z.object({
  type: z.enum(['follow_up', 'deadline', 'meeting', 'task', 'custom']),
  title: z.string(),
  description: z.string().optional(),
  dueDate: z.string().datetime().optional(),
  priority: z.enum(['high', 'medium', 'low']).default('medium'),
}));

export async function extractReminders(content: string): Promise<z.infer<typeof ReminderSchema>> {
  const chain = REMINDER_EXTRACTION_PROMPT.pipe(llm).pipe(new StringOutputParser());
  const result = await chain.invoke({ content });
  const parsed = JSON.parse(result);
  return ReminderSchema.parse(parsed);
}

const SEMANTIC_SEARCH_PROMPT = ChatPromptTemplate.fromTemplate(`
Given the search query and the following search results, provide a comprehensive answer.
Cite sources using [source_id] format.

Query: {query}

Results:
{results}

Answer:
`);

export async function generateSemanticAnswer(
  query: string,
  results: Array<{ id: string; content: string; title?: string; source: string }>
): Promise<string> {
  const formattedResults = results.map((r, i) => 
    `[${r.id}] ${r.title || 'Untitled'} (${r.source}): ${r.content.slice(0, 500)}`
  ).join('\n\n');

  const chain = SEMANTIC_SEARCH_PROMPT.pipe(llm).pipe(new StringOutputParser());
  return chain.invoke({ query, results: formattedResults });
}

export async function processMemoryContent(
  teamId: string,
  memoryId: string,
  content: string,
  type: string,
  source: string,
  teamName: string
): Promise<{
  summary: string;
  entities: z.infer<typeof EntitySchema>;
  knowledgeGraph: z.infer<typeof GraphSchema>;
  reminders: z.infer<typeof ReminderSchema>;
  embedding: number[];
}> {
  const [summary, entities, knowledgeGraph, reminders, embedding] = await Promise.all([
    generateSummary(content, type, source, teamName),
    extractEntities(content),
    extractKnowledgeGraph(content),
    extractReminders(content),
    generateEmbedding(content),
  ]);

  return { summary, entities, knowledgeGraph, reminders, embedding };
}