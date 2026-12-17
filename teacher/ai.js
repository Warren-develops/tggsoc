/* TGGSoC AI Teacher Copilot
 * Browser-side chat UI. Cloudflare credentials must stay on a trusted backend.
 * Deploy the Supabase Edge Function at /functions/v1/teacher-ai before using AI.
 */
(() => {
    'use strict';

    const ENDPOINT = window.TGGS_AI_ENDPOINT ||
        'https://wckrvbonrlgygmqsxlhr.supabase.co/functions/v1/teacher-ai';
    const MAX_HISTORY = 16;
    const SYSTEM_PROMPT = [
        'You are TGGSoC AI Teacher Copilot for The Green Garden Schools in Kenya.',
        'Use clear British English and practical, age-appropriate explanations.',
        'Support Maths, CAS, English, Kiswahili, CRE, Science, SST and Pre-Tech.',
        'Adapt lesson plans, quizzes, assignments and explanations to the teacher grade and subjects supplied in context.',
        'Never invent learner records, grades, attendance or school data.',
        'Do not request unnecessary personal learner information. Encourage anonymisation.',
        'Do not claim to save, send, grade or publish anything unless a connected system confirms it.',
        'Use headings and lists when useful. If uncertain, say what needs checking.'
    ].join(' ');

    let history = [];
    let sending = false;

    const el = id => document.getElementById(id);

    function getTeacherContext() {
        const teacher = typeof currentTeacher !== 'undefined' && currentTeacher ? currentTeacher : {};
        const activeClass = typeof activeHostedClass !== 'undefined' && activeHostedClass ? activeHostedClass : null;
        return {
            school: 'The Green Garden Schools',
            teacher: {
                name: teacher.name || null,
                grade: teacher.grade || null,
                stream: teacher.class_stream || null,
                subjects: Array.isArray(teacher.subjects) ? teacher.subjects : []
            },
            activeClass: activeClass ? {
                subject: activeClass.subject || null,
                grade: activeClass.grade || null,
                stream: activeClass.class_stream || null
            } : null
        };
    }

    function setStatus(message, error = false) {
        const node = el('t-ai-status');
        if (!node) return;
        node.textContent = message;
        node.className = error ? 'text-[11px] text-red-600' : 'text-[11px] text-slate-500';
    }

    function addMessage(role, content) {
        const container = el('t-ai-messages');
        if (!container) return;
        const wrap = document.createElement('div');
        wrap.className = role === 'user' ? 'flex justify-end' : 'flex justify-start';
        const column = document.createElement('div');
        column.className = 'max-w-[90%] sm:max-w-[82%]';
        const bubble = document.createElement('div');
        bubble.className = role === 'user'
            ? 'rounded-2xl rounded-tr-md bg-green-700 text-white px-4 py-3 shadow-sm'
            : 'rounded-2xl rounded-tl-md bg-white border border-slate-200 text-slate-700 px-4 py-3 shadow-sm';
        const paragraph = document.createElement('p');
        paragraph.className = 'text-sm whitespace-pre-wrap break-words leading-relaxed';
        paragraph.textContent = content;
        bubble.appendChild(paragraph);
        const meta = document.createElement('p');
        meta.className = 'text-[10px] text-slate-400 mt-1.5 px-1';
        meta.textContent = (role === 'user' ? 'You' : 'TGGSoC AI') + ' • ' +
            new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
        column.append(bubble, meta);
        wrap.appendChild(column);
        container.appendChild(wrap);
        container.scrollTop = container.scrollHeight;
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
        if (!value) input?.focus();
    }

    async function sendMessage(value) {
        const message = String(value || '').trim();
        if (!message || sending) return;
        if (message.length > 6000) {
            setStatus('Please keep your message under 6,000 characters.', true);
            return;
        }

        addMessage('user', message);
        history.push({role:'user', content:message});
        history = history.slice(-MAX_HISTORY);
        if (el('t-ai-input')) el('t-ai-input').value = '';
        setSending(true);
        setStatus('Preparing your response…');

        const typing = document.createElement('p');
        typing.id = 't-ai-typing';
        typing.className = 'text-xs text-slate-500 px-2 py-2';
        typing.textContent = 'TGGSoC AI is thinking…';
        el('t-ai-messages')?.appendChild(typing);

        try {
            if (typeof supabaseClient === 'undefined' || !supabaseClient?.auth) {
                throw new Error('The portal session is unavailable. Refresh and sign in again.');
            }
            const {data, error} = await supabaseClient.auth.getSession();
            if (error) throw error;
            const token = data?.session?.access_token;
            if (!token) throw new Error('Your teacher session has expired. Please sign in again.');

            const response = await fetch(ENDPOINT, {
                method:'POST',
                headers:{
                    'Content-Type':'application/json',
                    'Authorization':'Bearer ' + token
                },
                body:JSON.stringify({
                    system:SYSTEM_PROMPT,
                    messages:history,
                    context:getTeacherContext()
                })
            });

            const payload = await response.json().catch(() => ({}));
            if (!response.ok) {
                throw new Error(payload.error || payload.message ||
                    (response.status === 404
                        ? 'The AI backend is not deployed yet. Deploy the teacher-ai Supabase Edge Function first.'
                        : 'AI request failed (' + response.status + ').'));
            }

            const answer = payload.reply || payload.response ||
                payload.result?.response || payload.choices?.[0]?.message?.content;
            if (typeof answer !== 'string' || !answer.trim()) {
                throw new Error('The AI service returned an empty response.');
            }
            history.push({role:'assistant', content:answer});
            history = history.slice(-MAX_HISTORY);
            addMessage('assistant', answer);
            setStatus('Response ready');
        } catch (error) {
            history.pop();
            addMessage('assistant', 'I could not get a response. ' + (error?.message || 'Please try again.'));
            setStatus('AI connection issue', true);
            console.error('TGGSoC AI error:', error);
        } finally {
            el('t-ai-typing')?.remove();
            setSending(false);
        }
    }

    function resetChat() {
        history = [];
        const container = el('t-ai-messages');
        if (!container) return;
        container.replaceChildren();
        addMessage('assistant', 'New conversation started. What are we preparing for your class?');
        setStatus('Ready when you are');
    }

    function bindEvents() {
        const form = el('t-ai-form');
        if (!form || form.dataset.aiBound === 'true') return;
        form.dataset.aiBound = 'true';

        form.addEventListener('submit', event => {
            event.preventDefault();
            event.stopPropagation();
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

    window.TGGSOC_TeacherAI = {
        send:sendMessage,
        newChat:resetChat,
        getContext:getTeacherContext
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bindEvents, {once:true});
    } else {
        bindEvents();
    }
})();
