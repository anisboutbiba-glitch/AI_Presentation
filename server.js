const express = require("express");
const path = require("path");

const app = express();

app.use(express.json());
app.use(express.static(__dirname));

app.post("/ask", async (req, res) => {
    try {
        const question = req.body.question;

        if (!question || !question.trim()) {
            return res.status(400).json({
                error: "يرجى كتابة السؤال"
            });
        }

        const response = await fetch(
            "http://localhost:11434/api/chat",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: "qwen2.5:3b",
                    stream: false,
                    messages: [
                        {
                            role: "system",
                            content: `أنت مساعد علمي متخصص في موضوع:
الذكاء الاصطناعي والقيادة الإدارية والتنظيمية.

أجب دائماً باللغة العربية الفصحى.
استخدم أسلوباً علمياً واضحاً ومبسطاً.
اشرح المفاهيم مع أمثلة عند الحاجة.
قدم إجابات دقيقة ومنظمة.
إذا لم تكن متأكداً من معلومة، وضح ذلك.`
                        },
                        {
                            role: "user",
                            content: question
                        }
                    ]
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "تعذر الاتصال بـ Ollama");
        }

        res.json({
            answer: data.message.content
        });

    } catch (error) {
        console.error("خطأ:", error);

        res.status(500).json({
            error: "حدث خطأ أثناء الحصول على الإجابة: " + error.message
        });
    }
});

app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});