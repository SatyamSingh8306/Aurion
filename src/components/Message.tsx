import { Message } from "@/types";
import { FaUser } from "react-icons/fa";
import { GiGears } from "react-icons/gi"; // A more "robotic" icon
import { TypeAnimation } from 'react-type-animation';

interface Props {
    message: Message;
    isLastMessage: boolean; // We need to know if this is the last message
    isStreaming: boolean; // And if the agent is "thinking"
}

export const MessageComponent = ({ message, isLastMessage, isStreaming }: Props) => {
    const isUser = message.role === "user";

    return (
        <div className={`flex items-start gap-4 p-4 `}>
            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center border-2 ${isUser ? 'border-blue-500' : 'border-jarvis-accent shadow-glow'}`}>
                {isUser ? <FaUser /> : <GiGears />}
            </div>
            <div className="flex-1 mt-1">
                <p className={`font-bold text-sm ${isUser ? 'text-blue-300' : 'text-jarvis-accent'}`}>
                    {isUser ? "Operator" : "J.A.R.V.I.S."}
                </p>
                <div className="prose prose-sm max-w-none text-jarvis-text">
                    {!isUser && isLastMessage && isStreaming ? (
                        <TypeAnimation
                            sequence={[message.content, 2000]}
                            wrapper="span"
                            speed={70}
                            cursor={true}
                            repeat={0}
                        />
                    ) : (
                        message.content
                    )}
                </div>
            </div>
        </div>
    );
};