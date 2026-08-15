import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import axios from "axios";
import "./AIAssistant.css";
import { API } from "../../config/api";

const AIAssistant = () => {
    const { t } = useTranslation();
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [messages, setMessages] = useState([
        { role: "assistant", content: t("ai.greeting") },
    ]);
    const messagesEndRef = useRef(null);
    const token = localStorage.getItem("token");

    useEffect(() => {
        if (isOpen) {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, isOpen]);

    const sendMessage = async () => {
        const text = input.trim();
        if (!text || isLoading) return;

        const userMsg = { role: "user", content: text };
        setMessages((prev) => [...prev, userMsg]);
        setInput("");
        setIsLoading(true);

        try {
            const history = messages.map((m) => ({ role: m.role, content: m.content }));
            const res = await axios.post(
                `${API}/chat`,
                { message: text, history },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setMessages((prev) => [
                ...prev,
                { role: "assistant", content: res.data.reply },
            ]);
        } catch (err) {
            const errMsg =
                err.response?.data?.message || "Something went wrong. Please try again.";
            setMessages((prev) => [
                ...prev,
                { role: "assistant", content: `⚠️ ${errMsg}` },
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    return (
        <>
            {/* Floating Button */}
            <button
                className={`ai-fab ${isOpen ? "ai-fab--open" : ""}`}
                onClick={() => setIsOpen(!isOpen)}
                aria-label="Open AI Assistant"
                title={t("ai.title")}
            >
                {isOpen ? "✕" : "💬"}
            </button>

            {/* Chat Panel */}
            {isOpen && (
                <div className="ai-panel">
                    <div className="ai-panel-header">
                        <span className="ai-panel-icon">🤖</span>
                        <span className="ai-panel-title">{t("ai.title")}</span>
                        <button
                            className="ai-panel-close"
                            onClick={() => setIsOpen(false)}
                            aria-label="Close"
                        >
                            ✕
                        </button>
                    </div>

                    <div className="ai-messages">
                        {messages.map((msg, i) => (
                            <div
                                key={i}
                                className={`ai-message ai-message--${msg.role}`}
                            >
                                {msg.role === "assistant" && (
                                    <span className="ai-avatar">🤖</span>
                                )}
                                <div className="ai-bubble">{msg.content}</div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="ai-message ai-message--assistant">
                                <span className="ai-avatar">🤖</span>
                                <div className="ai-bubble ai-bubble--typing">
                                    <span className="typing-dot" />
                                    <span className="typing-dot" />
                                    <span className="typing-dot" />
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="ai-input-area">
                        <textarea
                            className="ai-input"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={t("ai.placeholder")}
                            rows={2}
                            disabled={isLoading}
                        />
                        <button
                            className="ai-send-btn"
                            onClick={sendMessage}
                            disabled={isLoading || !input.trim()}
                            aria-label={t("ai.send")}
                        >
                            ➤
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

export default AIAssistant;
