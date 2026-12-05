export const meta = {
  title: "Using Psynapse",
  description:
    "Work with notebooks, sources, chat, search, notes, transformations, and podcasts.",
  eyebrow: "Workflow",
};

export const content = `
Psynapse is organized around notebooks. A notebook groups the sources you trust, the questions you ask, and the outputs you generate.

## Notebooks

Create a notebook for a topic, project, or research question. Notebooks keep context scoped so chat and search results stay relevant.

Typical flow:

1. Create a notebook.
2. Add sources.
3. Ask questions or run search.
4. Save notes and generate outputs.

## Sources

You can add sources in multiple formats:

- links (web pages, YouTube, and other supported URLs)
- file uploads (documents and other supported files)
- raw text

After a source is added, Psynapse processes it in the background (extraction, chunking, and embedding) so it becomes searchable and usable in chat.

## Chat with citations

Notebook chat answers questions across the sources you selected. Responses stream in and include citations back to the source material so you can verify claims.

You can also use source-level chat when you want to focus on one source at a time.

## Search and Ask

Psynapse supports both retrieval and grounded answers:

- **Search**: full-text and vector search across notebook content.
- **Ask**: a question-answering flow that uses search results to produce an answer.

Use search when you want to inspect matching passages directly. Use ask when you want a synthesized response.

## Notes and insights

Notes let you capture your own thinking alongside sources. You can also turn useful source insights into notes so important findings stay attached to the notebook.

## Transformations

Transformations are reusable prompts you can run over selected sources (for example summaries, study guides, or structured extracts). They help standardize repeated workflows.

## Podcasts

Psynapse can generate multi-speaker podcast episodes from notebook content. You can configure episode and speaker profiles to control the style and voices.

## Practical workflow tips

- Keep notebooks focused; smaller scope usually gives better retrieval.
- Add clean sources first (primary docs, PDFs, canonical pages).
- Use search to validate citations when an answer matters.
- Save durable findings as notes, not only chat messages.
`;