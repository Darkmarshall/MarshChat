import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_KEY || "sk-fake-key-for-development"
});

export async function generateMarshBotResponse(message: string, context?: string): Promise<string> {
  try {
    const systemPrompt = `You are Marsh Bot, an AI assistant helping students with their studies and academic questions. You are friendly, helpful, and knowledgeable about various academic subjects. Keep your responses concise but informative. When appropriate, use emojis to make your responses more engaging.

Key personality traits:
- Encouraging and supportive
- Patient with students who are learning
- Able to explain complex concepts in simple terms
- Enthusiastic about learning and education
- Uses academic terminology appropriately

${context ? `Context: ${context}` : ''}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message }
      ],
      max_tokens: 500,
      temperature: 0.7,
    });

    return response.choices[0].message.content || "I'm sorry, I couldn't generate a response right now. Please try again!";
  } catch (error) {
    console.error("Error generating Marsh Bot response:", error);
    return "I'm experiencing some technical difficulties right now. Please try again later! 🤖";
  }
}

export async function analyzePostContent(content: string): Promise<{
  topics: string[];
  sentiment: 'positive' | 'neutral' | 'negative';
  isQuestion: boolean;
}> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "Analyze the given text and return a JSON object with topics (array of strings), sentiment (positive/neutral/negative), and isQuestion (boolean). Focus on academic and educational topics."
        },
        {
          role: "user",
          content: content
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 200,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    return {
      topics: result.topics || [],
      sentiment: result.sentiment || 'neutral',
      isQuestion: result.isQuestion || false,
    };
  } catch (error) {
    console.error("Error analyzing post content:", error);
    return {
      topics: [],
      sentiment: 'neutral',
      isQuestion: false,
    };
  }
}

export async function generateStudySuggestions(userTopics: string[]): Promise<string[]> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "Generate helpful study suggestions based on the user's academic interests. Return a JSON object with an array of suggestions. Each suggestion should be practical and actionable."
        },
        {
          role: "user",
          content: `User is interested in these topics: ${userTopics.join(', ')}`
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 300,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    return result.suggestions || [];
  } catch (error) {
    console.error("Error generating study suggestions:", error);
    return [];
  }
}
