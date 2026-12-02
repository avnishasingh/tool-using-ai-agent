import { promises as fs } from "fs";
import path from "path";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "openai/gpt-oss-120b";

// 1. The real function the AI can call
async function getPrice(product_name) {
  const file = path.join(process.cwd(), "data", "products.json");
  const products = JSON.parse(await fs.readFile(file, "utf-8"));
  const key = String(product_name).toLowerCase().trim();
  if (key in products) return { product: key, price_inr: products[key] };
  return { error: `'${product_name}' not found`, available: Object.keys(products) };
}

// 2. Tell the AI that this tool exists
const tools = [
  {
    type: "function",
    function: {
      name: "get_price",
      description: "Look up the price in INR of a product from the local catalog.",
      parameters: {
        type: "object",
        properties: {
          product_name: { type: "string", description: "Name of the product" },
        },
        required: ["product_name"],
      },
    },
  },
];

export async function POST(req) {
  const { question } = await req.json();
  const messages = [
    { role: "system", content: "You are a shopping assistant. Use the get_price tool to answer price questions. Never guess prices." },
    { role: "user", content: question },
  ];
  const trace = [{ step: "user", text: question }];

  for (let i = 0; i < 5; i++) {
    // 3. Send messages + tools to the model
    const res = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({ model: MODEL, messages, tools, tool_choice: "auto" }),
    });

    if (!res.ok) {
      return Response.json({ error: await res.text(), trace }, { status: 500 });
    }

    const data = await res.json();
    const msg = data.choices[0].message;
    messages.push(msg);

    // 4. No tool requested -> this is the final answer
    if (!msg.tool_calls || msg.tool_calls.length === 0) {
      trace.push({ step: "final", text: msg.content });
      return Response.json({ answer: msg.content, trace });
    }

    // 5. Model asked for a tool -> WE run it
    for (const call of msg.tool_calls) {
      const args = JSON.parse(call.function.arguments);
      trace.push({ step: "tool_call", text: `${call.function.name}(${JSON.stringify(args)})` });

      const result = await getPrice(args.product_name);
      trace.push({ step: "tool_result", text: JSON.stringify(result) });

      // 6. Send the result back, loop continues
      messages.push({
        role: "tool",
        tool_call_id: call.id,
        content: JSON.stringify(result),
      });
    }
  }

  return Response.json({ error: "Too many loops", trace }, { status: 500 });
}