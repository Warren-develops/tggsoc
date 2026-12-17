/* TGGSoC AI Teacher Copilot
 * Frontend only. The Cloudflare token must remain on a trusted server.
 * Configure window.TGGS_AI_ENDPOINT to your authenticated backend endpoint,
 * or deploy the Supabase Edge Function at /functions/v1/teacher-ai.
 */
(() => {
    'use strict';

    const DEFAULT_ENDPOINT = 'https://wckrvbonrlgygmqsxlhr.supabase.co/functions/v1/teacher-ai';
    const ENDPOINT = window.TGGS_AI_ENDPOINT || DEFAULT_ENDPOINT;
    const MAX_HISTORY = 16;

    const SYSTEM_PROMPT = [
        'You are TGGSoC AI Teacher Copilot, an educational assistant for teachers at The Green Garden Schools in Kenya.',
        'Use clear British English. Be professional, patient, encouraging, accurate and practical.',
        'Support Maths, CAS, English, Kiswahili, CRE, Science, SST and Pre-Tech.',
        'Adapt explanations, vocabulary, examples, activities and assessment difficulty to the grade supplied in the teacher context.',
        'When creating lesson plans, include learning objectives, resources, lesson stages, learner activities, assessment and a short recap.',
        'When creating quizzes, provide clear questions, answer options where appropriate, and a separate answer key with brief explanations.',
        'When creating assignments, include learner instructions, age-appropriate tasks and a suggested marking guide.',
        'Use the Kenyan school context where relevant, but do not claim alignment to a specific current curriculum document unless the teacher provides it or the backend supplies it.',
        'Never invent school records, learner results, attendance, grades or teacher profile information.',
        'Treat all supplied context as private. Do not request unnecessary personal data about learners. Encourage anonymisation and never expose one learner’s information to another.',
        'Do not claim to have saved, sent, graded, published or changed anything in TGGSoC unless a connected tool explicitly confirms that action.',
        'If a request is ambiguous, ask one concise clarification. If uncertain about a factual answer, say so and explain what should be verified.',
        'Keep responses well structured with headings and lists when useful. Do not generate executable HTML, JavaScript or SQL.'
    ].join(' ');

    let history = [];
    let sending = false;

    function el(id) {
        return document.getElementById(id);
    }

    function teacherContext() {
        const teacher = typeof currentTeacher !== 'undefined' && currentTeacher ? currentTeacher : {};
        const activeClass = typeof activeHostedClass !== 'undefined' && activeHostedClass ? activeHostedClass : null;
        const classes = typeof teacherClasses !== 'undefined' && Array.isArray(teacherClasses) ? teacherClasses : [];
        return {
            school: 'The Green Garden Schools',
            portal: 'TGGSoC Teachers Portal',
            teacher: {
                name: teacher.name || null,
                grade: teacher.grade || null,
                stream: teacher.class_stream || null,
                subjects: Array.isArray(teacher.subjects) ? teacher.subjects : []
            },
            assignedClassCount: classes.length,
            activeClass: activeClass ? {
                subject: activeClass.subject || null,
                grade: activeClass.grade || null,
                stream: activeClass.class_stream || 'All Streams',
                status: activeClass.status || 'live'
            } : null
        };
    }

    function setStatus(message, isError = false) {
        const status = el('t-ai-status');
        if (!status) return;
        status.textContent = message;
        status.className = isError ? 'text-[11px] text-red-600' : 'text-[11px] text-slate-500';
    }

    function addMessage(role, content, timestamp = new Date()) {
        const container = el('t-ai-messages');
        if (!container) return;
        const wrapper = document.createElement('div');
        wrapper.className = role === 'user' ? 'flex justify-end' : 'flex justify-start';
        const column = document.createElement('div');
        column.className = 'max-w-[90%] sm:max-w-[82%]';
        const bubble = document.createElement('div');
        bubble.className = role === 'user'
            ? 'rounded-2xl rounded-tr-md bg-green-700 text-white px-4 py-3 shadow-sm'
            : 'rounded-2xl rounded-tl-md bg-white border border-slate-200 text-slate-700 px-4 py-3 shadow-sm';
        const text = document.createElement('p');
        text.className = 'text-sm whitespace-pre-wrap break-words leading-relaxed';
        text.textContent = content;
        bubble.appendChild(text);
        const meta = document.createElement('p');
        meta.className = 'text-[10px] text-slate-400 mt-1.5 px-1 ' + (role === 'user' ? 'text-right' : '');
        meta.textContent = (role === 'user' ? 'You' : 'TGGSoC AI') + ' • ' +
            timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        column.append(bubble, meta);
        wrapper.appendChild(column);
        container.appendChild(wrapper);
        container.scrollTop = container.scrollHeight;
    }

    function showTyping() {
        const container = el('t-ai-messages');
        const node = document.createElement('div');
        node.id = 't-ai-typing';
        node.className = 'text-xs text-slate-500 px-2 py-2';
        node.textContent = 'TGGSoC AI is thinking…';
        container.appendChild(node);
        container.scrollTop = container.scrollHeight;
    }

    function removeTyping() {
        el('t-ai-typing')?.remove();
    }

    function setSending(value) {
        sending = value;
        const button = el('t-ai-send');
        const input = el('t-ai-input');
        if (button) {
            button.disabled = value;
            button.textContent = value ? 'Thinking…' : 'Send';
        }
        if (input) input.disabled = value;
        setStatus(value ? 'Preparing your response…' : 'Ready when you are');
    }

    async function sendMessage(message) {
        const clean = String(message || '').trim();
        if (!clean || sending) return;
        if (clean.length > 6000) {
            setStatus('Please keep each message under 6,000 characters.', true);
            return;
        }

        addMessage('user', clean);
        history.push({ role: 'user', content: clean });
        history = history.slice(-MAX_HISTORY);
        el('t-ai-input').value = '';
        setSending(true);
        showTyping();

        try {
            if (typeof supabaseClient === 'undefined' || !supabaseClient?.auth) {
                throw new Error('The TGGSoC Supabase client is unavailable. Refresh the portal and sign in again.');
            }
            const { data, error } = await supabaseClient.auth.getSession();
            if (error) throw error;
            const accessToken = data?.session?.access_token;
            if (!accessToken) throw new Error('Your teacher session has expired. Please sign in again.');

            const response = await fetch(ENDPOINT, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + accessToken
                },
                body: JSON.stringify({
                    system: SYSTEM_PROMPT,
                    messages: history,
                    context: teacherContext()
                })
            });

            const payload = await response.json().catch(() => ({}));
            if (!response.ok) {
                const messageText = payload.error || payload.message ||
                    (response.status === 404
                        ? 'The AI backend endpoint is not deployed yet. Deploy the authenticated teacher-ai backend and configure TGGS_AI_ENDPOINT.'
                        : 'AI request failed with status ' + response.status + '.');
                throw new Error(messageText);
            }

            const answer = payload.reply || payload.response || payload.output_text ||
                payload.result?.response || payload.choices?.[0]?.message?.content;
            if (typeof answer !== 'string' || !answer.trim()) {
                throw new Error('The AI backend returned an empty or unrecognised response.');
            }
            history.push({ role: 'assistant', content: answer });
            history = history.slice(-MAX_HISTORY);
            addMessage('assistant', answer);
            setStatus('Response ready');
        } catch (error) {
            history.pop();
            addMessage('assistant', 'I could not reach the AI service. ' + (error?.message || 'Please try again later.'));
            setStatus('Connection issue', true);
            console.error('TGGSoC AI request failed:', error);
        } finally {
            removeTyping();
            setSending(false);
            el('t-ai-input')?.focus();
        }
    }

    function resetChat() {
        history = [];
        const container = el('t-ai-messages');
        if (!container) return;
        container.replaceChildren();
        addMessage('assistant', 'New conversation started. I can help you plan lessons, create assessments, explain topics and prepare classroom resources.');
        setStatus('New conversation');
    }

    function bindEvents() {
        const form = el('t-ai-form');
        if (!form || form.dataset.bound === 'true') return;
        form.dataset.bound = 'true';

        form.addEventListener('submit', event => {
            event.preventDefault();
            sendMessage(el('t-ai-input')?.value);
        });

        el('t-ai-input')?.addEventListener('keydown', event => {
            if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                form.requestSubmit();
            }
        });

        el('t-ai-new-chat')?.addEventListener('click', resetChat);
        el('t-ai-clear')?.addEventListener('click', resetChat);

        document.querySelectorAll('.t-ai-prompt').forEach(button => {
            button.addEventListener('click', () => {
                const input = el('t-ai-input');
                if (!input) return;
                input.value = button.dataset.aiPrompt || '';
                input.focus();
            });
        });
    }

    document.addEventListener('DOMContentLoaded', bindEvents);
    if (document.readyState !== 'loading') bindEvents();

    window.TGGSOC_TeacherAI = {
        newChat: resetChat,
        send: sendMessage,
        getContext: teacherContext
    };
})();
