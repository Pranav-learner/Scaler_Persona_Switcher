'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import styles from './page.module.css';

type Persona = 'anshuman' | 'abhimanyu' | 'kshitij';

interface Message {
  role: 'user' | 'model';
  parts: { text: string }[];
}

const PERSONA_DATA = {
  anshuman: {
    name: 'Anshuman Singh',
    role: 'Co-founder, Scaler',
    icon: '👨‍💻',
    color: 'var(--anshuman-primary)',
    secondary: 'var(--anshuman-secondary)',
    suggestions: [
      "How do I get better at system design?",
      "Should I learn Python or Java for backend?",
      "I'm struggling with dynamic programming."
    ]
  },
  abhimanyu: {
    name: 'Abhimanyu Saxena',
    role: 'Co-founder, Scaler',
    icon: '🚀',
    color: 'var(--abhimanyu-primary)',
    secondary: 'var(--abhimanyu-secondary)',
    suggestions: [
      "How much LeetCode is enough?",
      "React Native vs Flutter for MVP?",
      "Failing system design rounds, any tips?"
    ]
  },
  kshitij: {
    name: 'Kshitij Mishra',
    role: 'Senior Instructor',
    icon: '💡',
    color: 'var(--kshitij-primary)',
    secondary: 'var(--kshitij-secondary)',
    suggestions: [
      "Nested loops for duplicates — good or bad?",
      "How to reverse a linked list optimally?",
      "Getting TLE on Fibonacci, help!"
    ]
  },
};

export default function Home() {
  const [activePersona, setActivePersona] = useState<Persona>('anshuman');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  const activeData = useMemo(() => PERSONA_DATA[activePersona], [activePersona]);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handlePersonaChange = (persona: Persona) => {
    if (isLoading) return;
    setActivePersona(persona);
    setMessages([]);
    setError(null);
    setInput('');
  };

  const handleSend = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', parts: [{ text }] };
    const currentHistory = [...messages];
    
    setMessages([...currentHistory, userMessage]);
    setInput('');
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          persona: activePersona,
          message: text,
          history: currentHistory,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch response');
      }

      setMessages(prev => [
        ...prev,
        { role: 'model', parts: [{ text: data.reply }] }
      ]);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const formatText = (text: string) => {
    return text.split('\n').map((paragraph, i) => {
      const boldedText = paragraph.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      return (
        <p key={i} dangerouslySetInnerHTML={{ __html: boldedText }} style={{ marginBottom: '12px' }} />
      );
    });
  };

  return (
    <main 
      className={styles.mainWrapper} 
      style={{ '--theme-color': activeData.color } as React.CSSProperties}
    >
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarTop}>
          <div className={styles.logoArea}>
            <div className={styles.logoTitle}>MentorAI</div>
            <div className={styles.logoSubtitle}>Scaler Edition</div>
          </div>

          <nav className={styles.personaList}>
            {(Object.keys(PERSONA_DATA) as Persona[]).map((p) => (
              <button
                key={p}
                className={`${styles.personaCard} ${activePersona === p ? styles.activePersonaCard : ''}`}
                style={{ '--theme-color': PERSONA_DATA[p].color } as React.CSSProperties}
                onClick={() => handlePersonaChange(p)}
                disabled={isLoading}
              >
                <div className={styles.personaIcon}>{PERSONA_DATA[p].icon}</div>
                <div className={styles.personaInfo}>
                  <span className={styles.personaName}>{PERSONA_DATA[p].name}</span>
                  <span className={styles.personaRole}>{PERSONA_DATA[p].role}</span>
                </div>
              </button>
            ))}
          </nav>
        </div>

        <div className={styles.sidebarBottom}>
          <div className={styles.userProfile}>N</div>
        </div>
      </aside>

      {/* Main Chat Area */}
      <section className={styles.chatContent}>
        <header className={styles.chatHeader}>
          <div className={styles.chatHeaderInfo}>
            <h2>{activeData.name}</h2>
            <div className={styles.statusIndicator}>
              <div className={styles.statusDot}></div>
              <span>Active Now</span>
            </div>
          </div>
        </header>

        <div className={styles.chatMessages}>
          {messages.length === 0 ? (
            <div className={styles.welcomeScreen}>
              <div className={styles.heroIcon}>{activeData.icon}</div>
              <div className={styles.welcomeText}>
                <h1>Hello, I'm {activeData.name.split(' ')[0]}</h1>
                <p>How can I help you today with your software engineering journey?</p>
              </div>
              <div className={styles.suggestionGrid}>
                {activeData.suggestions.map((s, i) => (
                  <button key={i} className={styles.suggestionBtn} onClick={() => handleSend(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg, idx) => (
                <div key={idx} className={`${styles.messageRow} ${msg.role === 'user' ? styles.userRow : styles.botRow}`}>
                  <div className={`${styles.messageBubble} ${msg.role === 'user' ? styles.userBubble : styles.botBubble}`}>
                    {msg.role === 'user' ? msg.parts[0].text : formatText(msg.parts[0].text)}
                  </div>
                </div>
              ))}

              {error && (
                <div className={styles.errorMsg}>
                  {error}
                </div>
              )}

              {isLoading && (
                <div className={styles.botRow}>
                  <div className={styles.typing}>
                    <div className={styles.dot}></div>
                    <div className={styles.dot}></div>
                    <div className={styles.dot}></div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </>
          )}
        </div>

        {/* Input Area */}
        <div className={styles.inputContainer}>
          <form 
            className={styles.inputForm}
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
          >
            <div className={styles.inputWrapper}>
              <input
                type="text"
                className={styles.input}
                placeholder={`Ask ${activeData.name.split(' ')[0]} something...`}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isLoading}
              />
              <button 
                type="submit" 
                className={styles.sendButton}
                disabled={!input.trim() || isLoading}
              >
                ➔
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}


