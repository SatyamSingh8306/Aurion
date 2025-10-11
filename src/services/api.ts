import { AgentRequest, AgentResponse, HistoryResponse } from "@/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_BASE_URL) {
    throw new Error("Missing NEXT_PUBLIC_API_URL environment variable");
}

async function handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: "Unknown error" }));
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
    }
    return response.json();
}

export const startChat = async (request: AgentRequest): Promise<AgentResponse> => {
    const response = await fetch(`${API_BASE_URL}/mcp-agent/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
    });
    return handleResponse<AgentResponse>(response);
};

export const continueChat = async (request: AgentRequest): Promise<AgentResponse> => {
    const response = await fetch(`${API_BASE_URL}/mcp-agent/continue`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
    });
    return handleResponse<AgentResponse>(response);
};

export const clearHistory = async (userId: string): Promise<{ message: string }> => {
    const response = await fetch(`${API_BASE_URL}/mcp-agent/history/clear`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: userId }),
    });
    return handleResponse<{ message: string }>(response);
};

export const getHistory = async (userId: string): Promise<HistoryResponse> => {
    const response = await fetch(`${API_BASE_URL}/mcp-agent/history/${encodeURIComponent(userId)}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
    });
    return handleResponse<HistoryResponse>(response);
};

export const resetAgent = async (userId: string): Promise<{ message: string }> => {
    const response = await fetch(`${API_BASE_URL}/mcp-agent/reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: userId }),
    });
    return handleResponse<{ message: string }>(response);
};