# Tool-Using AI: Product Price Lookup

An AI model that answers product price questions by **calling a function** instead of guessing. Built with Next.js and Groq's free API.

## What it does

You ask a question like "What is the price of the MacBook Air?". The AI model decides it needs data, calls a `get_price` function, my code looks up the price in a local `products.json` file, and the model uses that result to write the final answer.

## Tech

- Next.js (App Router, JavaScript)
- Groq API (free tier), model: `openai/gpt-oss-120b`
- Local data file: `data/products.json`

## Setup

```bash
git clone https://github.com/avnishasingh/tool-using-ai-agent.git
cd tool-using-ai-agent
npm install
```

Create a `.env.local` file in the project root:

```
GROQ_API_KEY=your_groq_api_key
```

Get a free key at https://console.groq.com, then run:

```bash
npm run dev
```

Open http://localhost:3000

## The tool-use loop, step by step

The core logic is in `app/api/chat/route.js`.

**Step 1: Define the tool.**
I describe the function to the model with a name (`get_price`), a description, and a JSON schema for its input (`product_name`). The model can only call tools it knows about.

**Step 2: User asks a question.**
The question and the list of tools are sent to the model together.

**Step 3: The model decides to call the tool.**
Instead of answering in text, the model returns a `tool_calls` response, for example `get_price({"product_name": "MacBook Air"})`. The model does not run any code itself, it only asks for the function to be run.

**Step 4: My code runs the function.**
The server reads the request, runs the real `getPrice()` function, and looks up the product in `products.json`.

**Step 5: Return the result to the model.**
The result is added to the conversation as a message with `role: "tool"`, linked to the original call by `tool_call_id`.

**Step 6: The model writes the final answer.**
The model reads the tool result and replies in natural language. The loop ends when the model returns a normal answer with no more tool calls (limited to 5 rounds for safety).

## Flow

```
User question
     |
     v
Model (sees question + tool list)
     |  tool_calls: get_price("MacBook Air")
     v
My code runs getPrice() -> reads products.json
     |  tool result: {"price_inr": 114900}
     v
Model (reads result)
     |
     v
Final answer: "The MacBook Air is priced at Rs 114,900"
```

## Screenshots

**Success case**

![Success](screenshots/success.png)

**Product not found (error handling)**

![Not found](screenshots/not-found.png)

## Error handling

If the product is not in the catalog, the tool returns an error with the list of available products, and the model tells the user instead of inventing a price.

## What I learned

- A model never executes code, it only requests a tool call and my code does the real work
- The loop (call model, run tool, send result, repeat) is the base of every AI agent
- Clear tool descriptions and a system prompt stop the model from guessing

## Next improvements

- Add more tools (compare prices, check stock)
- Show the loop live in the UI as it happens