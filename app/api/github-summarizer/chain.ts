import { ChatPromptTemplate } from "@langchain/core/prompts";
import { ChatGroq } from "@langchain/groq";
import { z } from "zod";

export type SummarizeRepoResult = {
  summary: string;
  coll_facts: string[];
};

export const repositorySummarySchema = z.object({
  summary: z.string().describe("A concise summary of the repository described in the README file"),
  coll_facts: z.array(z.string()).describe("A list of interesting or important facts about the repository, collected from the README"),
}).strict();

/**
 * Builds a LangChain chain to summarize a GitHub repository from README content.
 * The chain returns an object: { summary: string, coll_facts: string[] }
 */
export function buildReadmeSummarizerChain(llm: any) {
  // The prompt template injects the README content as {readme_content}
  const prompt = ChatPromptTemplate.fromMessages([
    [
      "system",
      `You are an expert open-source analyst. Summarize this GitHub repository from its README file.

Return a JSON object with fields:
- "summary" (string): An executive summary of what this repository is about.
- "coll_facts" (list of strings): 3-5 salient, useful, or surprising facts about the repository.

README content:
{readme_content}
`
    ]
  ]);
  
  // The output parser. Extracts the structured object from the LLM response string.
  async function parseOutput(text: string): Promise<SummarizeRepoResult> {
    // Try to detect a JSON block anywhere in the reply
    const jsonMatch = text.match(/```json\s*([\s\S]+?)```/i) || text.match(/{[\s\S]+}/);
    let obj: any = null;
    try {
      obj = JSON.parse(jsonMatch ? (jsonMatch[1] || jsonMatch[0]) : text);
    } catch {
      // Try fallback: sometimes LLMs just output directly
      obj = { summary: text, coll_facts: [] };
    }
    if (
      !obj ||
      typeof obj.summary !== "string" ||
      !Array.isArray(obj.coll_facts)
    ) {
      // fallback: try heuristics for plain non-JSON answers
      return {
        summary: typeof obj === "string" ? obj : text,
        coll_facts: [],
      };
    }
    return {
      summary: obj.summary,
      coll_facts: obj.coll_facts,
    };
  }

  // The chain: prompt => llm => parseOutput
  return {
    async invoke(readmeContent: string): Promise<SummarizeRepoResult> {
      const messages = await prompt.invoke({ readme_content: readmeContent });
      const llmResult = await llm.invoke(messages);
      return parseOutput(llmResult.content ?? (llmResult.text || ""));
    },
  };
}

/**
 * Returns a strict-structured extraction chain using LangChain.
 * This chain prompts the LLM to summarize a GitHub repo and extract collected facts,
 * injecting the README content provided as input.
 * Uses Groq (free API) instead of OpenAI.
 */
export function getStrictSummarizeRepoChain(llm?: any) {
  // Set up the LLM using Groq (free API)
  // Available models: llama-3.3-70b-versatile, llama-3.1-8b-instant, mixtral-8x7b-32768, gemma2-9b-it
  const groqApiKey = process.env.GROQ_API_KEY;
  
  if (!groqApiKey || groqApiKey === 'your_groq_api_key_here') {
    throw new Error(
      'GROQ_API_KEY is not set or is invalid. ' +
      'Please set GROQ_API_KEY in your .env.local file. ' +
      'Get a free API key at: https://console.groq.com/'
    );
  }

  const model =
    llm ??
    new ChatGroq({
      apiKey: groqApiKey,
      model: "llama-3.3-70b-versatile", // Updated: replaced deprecated llama-3.1-70b-versatile
      temperature: 0.2,
    });

  // Bind schema (with strict mode) to the model for tool/function calling
  const modelWithStructuredOutput = model.withStructuredOutput(repositorySummarySchema, {
    name: "summarize_repo",
    strict: true,
  });

  // Returns a function/chain to invoke with { readmeContent }
  return async (readmeContent: string) => {
    // The prompt: direct and clear instruction, readme injected as input
    const userPrompt = `summarize this github repository from this readme file content:\n\n${readmeContent}`;
    return modelWithStructuredOutput.invoke(userPrompt);
  };
}

