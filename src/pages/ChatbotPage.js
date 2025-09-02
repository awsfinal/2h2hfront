import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const ChatbotPage = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: '안녕하세요! 경복궁 가이드 AI입니다. 경복궁의 역사, 건축, 문화에 대해 궁금한 것이 있으시면 언제든 물어보세요! 😊',
      timestamp: new Date().toISOString()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      role: 'user',
      content: inputMessage.trim(),
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const mockResponses = [
        "경복궁은 조선왕조의 정궁으로 1395년에 창건되었습니다. 태조 이성계가 조선을 건국한 후 한양으로 천도하면서 지은 첫 번째 궁궐입니다.",
        "근정전은 경복궁의 정전으로, 왕이 신하들과 조회를 하고 국가의 중요한 행사를 치르던 곳입니다. 조선시대 건축의 정수를 보여주는 대표적인 건물입니다.",
        "경복궁 관람 코스로는 광화문 → 흥례문 → 근정전 → 사정전 → 강녕전 → 교태전 → 경회루 → 향원정 순서를 추천드립니다.",
        "조선시대 건축은 자연과의 조화를 중시했으며, 음양오행 사상과 풍수지리를 바탕으로 설계되었습니다. 단청과 처마의 곡선미가 특징입니다.",
        "경회루는 경복궁 내 연못 위에 세워진 누각으로, 왕이 신하들과 연회를 베풀던 곳입니다. 조선시대 건축미의 절정을 보여줍니다.",
        "향원정은 경복궁 후원에 있는 육각형 정자로, 고종이 커피를 마시며 휴식을 취하던 곳으로 유명합니다."
      ];
      
      const randomResponse = mockResponses[Math.floor(Math.random() * mockResponses.length)];
      
      const botMessage = {
        role: 'assistant',
        content: randomResponse,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('챗봇 오류:', error);
      const errorMessage = {
        role: 'assistant',
        content: '죄송합니다. 일시적인 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const quickQuestions = [
    "경복궁의 역사에 대해 알려주세요",
    "근정전은 어떤 건물인가요?",
    "경복궁 관람 코스를 추천해주세요",
    "조선시대 건축 특징이 궁금해요"
  ];

  const handleQuickQuestion = (question) => {
    setInputMessage(question);
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#f8f9fa',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* 헤더 */}
      <div style={{
        backgroundColor: '#fff',
        padding: '1rem',
        borderBottom: '1px solid #e9ecef',
        display: 'flex',
        alignItems: 'center',
        gap: '1rem'
      }}>
        <button
          onClick={() => navigate(-1)}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '1.5rem',
            cursor: 'pointer',
            color: '#6c757d'
          }}
        >
          ←
        </button>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.2rem', color: '#333' }}>
            🤖 경복궁 AI 가이드
          </h1>
          <p style={{ margin: 0, fontSize: '0.9rem', color: '#6c757d' }}>
            경복궁에 대해 궁금한 것을 물어보세요
          </p>
        </div>
      </div>

      {/* 메시지 영역 */}
      <div style={{
        flex: 1,
        padding: '1rem',
        overflowY: 'auto',
        maxHeight: 'calc(100vh - 200px)'
      }}>
        {messages.map((message, index) => (
          <div
            key={index}
            style={{
              display: 'flex',
              justifyContent: message.role === 'user' ? 'flex-end' : 'flex-start',
              marginBottom: '1rem'
            }}
          >
            <div
              style={{
                maxWidth: '80%',
                padding: '0.75rem 1rem',
                borderRadius: '1rem',
                backgroundColor: message.role === 'user' ? '#007bff' : '#fff',
                color: message.role === 'user' ? '#fff' : '#333',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                whiteSpace: 'pre-wrap',
                lineHeight: '1.4'
              }}
            >
              {message.content}
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: '1rem' }}>
            <div style={{
              padding: '0.75rem 1rem',
              borderRadius: '1rem',
              backgroundColor: '#fff',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              color: '#6c757d'
            }}>
              AI가 답변을 생성하고 있습니다...
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* 빠른 질문 버튼들 */}
      {messages.length === 1 && (
        <div style={{
          padding: '0 1rem',
          marginBottom: '1rem'
        }}>
          <p style={{ 
            fontSize: '0.9rem', 
            color: '#6c757d', 
            marginBottom: '0.5rem',
            textAlign: 'center'
          }}>
            💡 빠른 질문
          </p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '0.5rem'
          }}>
            {quickQuestions.map((question, index) => (
              <button
                key={index}
                onClick={() => handleQuickQuestion(question)}
                style={{
                  padding: '0.5rem',
                  border: '1px solid #dee2e6',
                  borderRadius: '0.5rem',
                  backgroundColor: '#fff',
                  color: '#495057',
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 입력 영역 */}
      <div style={{
        backgroundColor: '#fff',
        padding: '1rem',
        borderTop: '1px solid #e9ecef'
      }}>
        <div style={{
          display: 'flex',
          gap: '0.5rem',
          alignItems: 'flex-end'
        }}>
          <textarea
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="경복궁에 대해 궁금한 것을 물어보세요..."
            disabled={isLoading}
            style={{
              flex: 1,
              padding: '0.75rem',
              border: '1px solid #dee2e6',
              borderRadius: '1rem',
              resize: 'none',
              minHeight: '40px',
              maxHeight: '100px',
              fontSize: '1rem',
              outline: 'none'
            }}
            rows={1}
          />
          <button
            onClick={sendMessage}
            disabled={!inputMessage.trim() || isLoading}
            style={{
              padding: '0.75rem 1rem',
              backgroundColor: inputMessage.trim() && !isLoading ? '#007bff' : '#6c757d',
              color: '#fff',
              border: 'none',
              borderRadius: '1rem',
              cursor: inputMessage.trim() && !isLoading ? 'pointer' : 'not-allowed',
              fontSize: '1rem'
            }}
          >
            전송
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatbotPage;
