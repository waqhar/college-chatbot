async function sendMessage() {
    const input = document.getElementById("userInput");
    const chatBox = document.getElementById("chatBox");
    const message = input.value.trim();

    if (!message) return;

    // User message
    const userMsg = document.createElement("div");
    userMsg.className = "user-message";
    userMsg.innerText = message;
    chatBox.appendChild(userMsg);

    input.value = "";
    chatBox.scrollTop = chatBox.scrollHeight;

    // Typing indicator
    const typing = document.createElement("div");
    typing.className = "bot-message";
    typing.innerText = "Typing...";
    chatBox.appendChild(typing);

    try {
        const response = await fetch("/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ message })
        });

        const data = await response.json();

        typing.remove();

        const botMsg = document.createElement("div");
        botMsg.className = "bot-message";
        botMsg.innerText = data.reply;
        chatBox.appendChild(botMsg);

    } catch (error) {
        typing.innerText = "⚠️ Unable to connect to server.";
    }

    chatBox.scrollTop = chatBox.scrollHeight;
}

document.getElementById("userInput").addEventListener("keydown", function(e) {
    if (e.key === "Enter") {
        sendMessage();
    }
});