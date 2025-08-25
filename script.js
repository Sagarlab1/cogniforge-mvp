```{js}
// script.js
document.addEventListener('DOMContentLoaded', () => {
    const messagesContainer = document.getElementById('messages-container');
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    const sendButton = document.getElementById('send-button');
    const errorMessage = document.getElementById('error-message');
    const generalQuestsContainer = document.getElementById('general-quests-container');

    let messages = [
        {
            role: 'ai',
            parts: [{ text: "¡Hola! Soy MentorAI. Estoy aquí para guiarte en tu viaje de aprendizaje. ¿En qué puedo ayudarte hoy?" }],
        },
    ];

    const mockQuests = [
        {
            id: 1,
            title: 'Desafío de Pensamiento Crítico: El Reto de las Noticias Falsas',
            description: 'Analiza una noticia falsa y redacta una refutación basada en hechos y lógica.',
            status: 'En progreso',
            category: 'Pensamiento Crítico',
        },
        {
            id: 2,
            title: 'Desafío de Creatividad: Diseña un Emprendimiento Social',
            description: 'Crea un plan de negocio para un emprendimiento que resuelva un problema social en tu comunidad.',
            status: 'Pendiente',
            category: 'Creatividad',
        },
        {
            id: 3,
            title: 'Desafío de IA Generativa: El Asistente de Proyectos',
            description: 'Usa un modelo de IA para generar un guion para un podcast sobre un tema controversial.',
            status: 'Completado',
            category: 'IA Generativa',
        },
    ];

    // Renderiza los mensajes en el chat
    function renderMessages() {
        messagesContainer.innerHTML = '';
        messages.forEach(msg => {
            const messageElement = document.createElement('div');
            messageElement.classList.add('p-3', 'rounded-2xl', 'max-w-[80%]', 'shadow-md');
            
            if (msg.role === 'user') {
                messageElement.classList.add('bg-blue-500', 'text-white', 'self-end', 'ml-auto', 'rounded-br-none');
            } else {
                messageElement.classList.add('bg-gray-200', 'text-gray-800', 'self-start', 'mr-auto', 'rounded-bl-none');
            }
            
            messageElement.innerHTML = `<p>${msg.parts[0].text}</p>`;
            messagesContainer.appendChild(messageElement);
        });
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    // Renderiza los desafíos generales
    function renderQuests() {
        generalQuestsContainer.innerHTML = '';
        mockQuests.forEach(quest => {
            const questElement = document.createElement('div');
            questElement.classList.add('bg-gray-50', 'p-4', 'rounded-xl', 'border', 'border-gray-200', 'shadow-sm');
            
            let statusColor = '';
            if (quest.status === 'Completado') {
                statusColor = 'bg-green-500';
            } else if (quest.status === 'En progreso') {
                statusColor = 'bg-yellow-500';
            } else {
                statusColor = 'bg-gray-400';
            }

            questElement.innerHTML = `
                <h3 class="text-lg font-semibold text-gray-800">${quest.title}</h3>
                <p class="text-sm text-gray-600">${quest.description}</p>
                <div class="mt-2 flex justify-between items-center text-sm">
                    <span class="px-2 py-1 rounded-full text-white font-bold ${statusColor}">
                        ${quest.status}
                    </span>
                    <span class="text-gray-500 font-medium">${quest.category}</span>
                </div>
            `;
            generalQuestsContainer.appendChild(questElement);
        });
    }

    // Maneja el envío del formulario del chat
    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const input = chatInput.value.trim();
        if (!input) return;

        messages.push({ role: 'user', parts: [{ text: input }] });
        chatInput.value = '';
        renderMessages();

        chatInput.disabled = true;
        sendButton.disabled = true;
        errorMessage.classList.add('hidden');

        const loadingMessage = document.createElement('div');
        loadingMessage.id = 'loading-message';
        loadingMessage.classList.add('p-3', 'rounded-2xl', 'bg-gray-200', 'text-gray-600', 'animate-pulse');
        loadingMessage.innerHTML = '<p>MentorAI está escribiendo...</p>';
        messagesContainer.appendChild(loadingMessage);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;

        try {
            const prompt = `Actúa como MentorAI de CogniForge. Tu objetivo es guiar al usuario a través del aprendizaje de habilidades de alto nivel. Responde a la siguiente pregunta: ${input}`;
            const payload = {
                contents: [{ role: "user", parts: [{ text: prompt }] }],
            };
            const apiKey = "";
            const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            const aiResponse = result.candidates[0].content.parts[0].text;
            messages.push({ role: 'ai', parts: [{ text: aiResponse }] });
        } catch (err) {
            console.error("API call failed:", err);
            errorMessage.classList.remove('hidden');
            errorMessage.textContent = "Hubo un error al conectar con MentorAI. Por favor, inténtalo de nuevo.";
            messages.push({ role: 'ai', parts: [{ text: "Lo siento, pero hubo un problema técnico. Inténtalo de nuevo." }] });
        } finally {
            const loadingElement = document.getElementById('loading-message');
            if (loadingElement) {
                loadingElement.remove();
            }
            renderMessages();
            chatInput.disabled = false;
            sendButton.disabled = false;
            chatInput.focus();
        }
    });

    // Renderiza el contenido inicial al cargar la página
    renderMessages();
    renderQuests();
});
