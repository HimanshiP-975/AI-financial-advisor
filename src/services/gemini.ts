import { GoogleGenAI, Type } from "@google/genai";
import { FinancialData, UserProfile } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getFinancialAdvice(data: FinancialData, profile: UserProfile = 'professional') {
  const prompt = `
    As a professional financial advisor, analyze the following financial data for a ${profile} and provide structured advice.
    
    User Profile: ${profile.toUpperCase()}
    Monthly Income: $${data.income}
    Monthly Expenses: ${JSON.stringify(data.expenses)}
    Total Savings: $${data.savings}
    Outstanding Debts: ${JSON.stringify(data.debts)}
    Financial Goals: ${JSON.stringify(data.goals)}
    
    Provide your response in Markdown format. Include:
    1. A summary of the current financial health (budget ratio, savings rate, debt-to-income balance).
    2. Specific recommendations tailored to a ${profile} for budgeting and reducing expenses.
    3. A strategic debt repayment plan if applicable.
    4. Goal-based planning: Calculate monthly saving requirements for each goal and recommend suitable investment distributions (e.g., SIPs, low-risk funds, etc.).
    5. A "Quick Wins" section with 3 immediate actions.
    6. A "Smart Investment Strategy" section for portfolio optimization.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error fetching financial advice:", error);
    return "I'm sorry, I couldn't generate advice at this moment. Please try again later.";
  }
}
