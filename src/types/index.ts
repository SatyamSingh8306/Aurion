export interface Message {
    role: "user" | "assistant" | "system";
    content: string;
}

export interface AgentResponse {
    user_id: string;
    response: string;
    conversation_history: Message[];
}

export interface AgentRequest {
    user_id: string;
    message: string;
    system_prompt?: string;
    model_name?: string;
}

export interface HistoryResponse {
    user_id: string;
    messages: Message[];
}