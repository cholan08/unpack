import { codeArt, defineNotebook, flowArt, hubArt, iconArt, pg, revision } from '../dsl';

export default defineNotebook({
  id: 'ai-fundamentals',
  title: 'AI & LLMs',
  name: 'AI & LLM Fundamentals',
  tagline: 'What sits under every AI feature: ML basics, transformers, LLMs, prompting, LLM APIs, RAG, agents and evals.',
  color: 'green',
  pillar: 'aiml',
  order: 10,
  cover: {
    big: 'AI',
    full: 'AI & LLM Fundamentals',
    cloud: ['Predict', 'the next', 'token,', 'at scale'],
    art: {
      topLeft: iconArt('cloud', 'AI', 'green'),
      topRight: flowArt(['Prompt', 'Tokens', 'Model', 'Response'], 'green'),
      left: codeArt(['messages: [', '  { role: "user",', '    content: "Hi" }', ']'], 'API call'),
      centre: hubArt('LLM', ['Prompts', 'Context', 'Tools', 'Memory'], 'box', 'green'),
    },
    side: { title: 'Build', items: ['Prompting', 'RAG', 'Agents', 'Evals'] },
    why: { title: 'Why AI ?', items: ['Every app is adding AI', 'Use it well, not blindly', 'New kinds of jobs', 'See past the hype'] },
    footer: 'Garbage in, garbage out!',
  },
  pages: [
    pg('introduction', 'What AI Is', 'AI vs ML vs deep learning', 'Supervised, unsupervised, reinforcement', 'What changed with LLMs', 'Where AI helps in a product'),
    pg('ml-basics', 'How Models Learn', 'Data, features, labels', 'Training vs inference', 'Overfitting', 'Measuring a model'),
    pg('llms', 'Transformers & LLMs', 'Tokens and embeddings', 'Attention, in one picture', 'Pre-training and fine-tuning', 'Context windows, sampling and hallucinations'),
    pg('prompting', 'Prompting', 'Clear instructions and roles', 'Examples (few-shot)', 'Structured output (JSON)', 'Prompts as code: versioned and tested'),
    pg('llm-api', 'Calling an LLM API', 'Messages and system prompts', 'Streaming', 'Tool calling', 'Keys stay on the server; cost and rate limits'),
    pg('rag', 'RAG: Retrieval-Augmented Generation', 'Why RAG', 'Embeddings and vector databases', 'Chunking and retrieval', 'Grounded answers'),
    pg('agents', 'Agents & Tools', 'The agent loop: think, act, observe', 'Tools and MCP', 'Memory', 'Keeping a human in the loop'),
    pg('evals-safety', 'Evals, Safety & Cost', 'Evaluating outputs', 'Prompt injection', 'Privacy and bias', 'Cost, latency and caching'),
    revision('AI vs ML vs DL', 'RAG vs fine-tuning', 'Chatbot vs agent'),
  ],
});
