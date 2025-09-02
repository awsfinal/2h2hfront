import React, { useState, useRef, useEffect } from 'react';

const ChatbotFixed = ({ isOpen, onClose, user }) => {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: user 
        ? `안녕하세요 ${user.name}님! 경복궁 AI 가이드입니다. 경복궁의 역사, 건축, 문화에 대해 궁금한 것이 있으시면 언제든 물어보세요! 😊`
        : '안녕하세요! 경복궁 AI 가이드입니다. 경복궁의 역사, 건축, 문화에 대해 궁금한 것이 있으시면 언제든 물어보세요! 😊',
      timestamp: new Date().toISOString()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (user) {
      setMessages([{
        role: 'assistant',
        content: `안녕하세요 ${user.name}님! 경복궁 AI 가이드입니다. 경복궁의 역사, 건축, 문화에 대해 궁금한 것이 있으시면 언제든 물어보세요! 😊`,
        timestamp: new Date().toISOString()
      }]);
    }
  }, [user]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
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
      // 베드락 API 호출 시도
      const response = await fetch('/api/chatbot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage.content,
          conversationHistory: messages.slice(-5)
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.response) {
          const botMessage = {
            role: 'assistant',
            content: data.response,
            timestamp: new Date().toISOString()
          };
          setMessages(prev => [...prev, botMessage]);
          return;
        }
      }
      
      // 베드락 실패 시 Mock 응답
      const mockResponses = [
        "경복궁은 조선왕조의 정궁으로 1395년에 창건되었습니다. 태조 이성계가 조선을 건국한 후 한양으로 천도하면서 지은 첫 번째 궁궐입니다.",
        "근정전은 경복궁의 정전으로, 왕이 신하들과 조회를 하고 국가의 중요한 행사를 치르던 곳입니다. 조선시대 건축의 정수를 보여주는 대표적인 건물입니다.",
        "경복궁 관람 코스로는 광화문 → 흥례문 → 근정전 → 사정전 → 강녕전 → 교태전 → 경회루 → 향원정 순서를 추천드립니다."
      ];
      
      const randomResponse = mockResponses[Math.floor(Math.random() * mockResponses.length)];
      
      const botMessage = {
        role: 'assistant',
        content: randomResponse + " (Mock 응답)",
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
    "조선시대 건축의 특징은?"
  ];

  const handleQuickQuestion = (question) => {
    setInputMessage(question);
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: '90px',
      right: '20px',
      width: '350px',
      height: '500px',
      backgroundColor: 'white',
      borderRadius: '15px',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 1000
    }}>
      <div style={{
        padding: '15px',
        borderBottom: '1px solid #eee',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
        borderRadius: '15px 15px 0 0'
      }}>
        <h3 style={{ margin: 0, fontSize: '16px' }}>🏛️ 경복궁 AI 가이드</h3>
        <button 
          onClick={onClose} 
          style={{
            background: 'none',
            border: 'none',
            fontSize: '24px',
            cursor: 'pointer',
            padding: '0',
            width: '30px',
            height: '30px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >×</button>
      </div>
        
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '10px'
      }}>
        {messages.map((message, index) => (
          <div key={index} style={{
            marginBottom: '10px',
            display: 'flex',
            flexDirection: message.role === 'user' ? 'row-reverse' : 'row'
          }}>
            <div style={{
              maxWidth: '80%',
              padding: '8px 12px',
              borderRadius: '15px',
              backgroundColor: message.role === 'user' ? '#007bff' : '#f1f3f4',
              color: message.role === 'user' ? 'white' : 'black'
            }}>
              <div>{message.content}</div>
              <div style={{
                fontSize: '10px',
                opacity: 0.7,
                marginTop: '4px'
              }}>
                {new Date(message.timestamp).toLocaleTimeString()}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div style={{
            marginBottom: '10px',
            display: 'flex'
          }}>
            <div style={{
              maxWidth: '80%',
              padding: '8px 12px',
              borderRadius: '15px',
              backgroundColor: '#f1f3f4',
              color: 'black'
            }}>
              <div>입력 중...</div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div style={{
        padding: '10px',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '5px'
      }}>
        {quickQuestions.map((question, index) => (
          <button
            key={index}
            onClick={() => handleQuickQuestion(question)}
            style={{
              padding: '5px 10px',
              fontSize: '12px',
              backgroundColor: '#e9ecef',
              border: 'none',
              borderRadius: '15px',
              cursor: 'pointer'
            }}
          >
            {question}
          </button>
        ))}
      </div>

      <div style={{
        padding: '10px',
        borderTop: '1px solid #eee',
        display: 'flex',
        gap: '10px'
      }}>
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="경복궁에 대해 궁금한 것을 물어보세요..."
          disabled={isLoading}
          style={{
            flex: 1,
            padding: '10px',
            border: '1px solid #ddd',
            borderRadius: '20px',
            outline: 'none'
          }}
        />
        <button 
          onClick={sendMessage} 
          disabled={isLoading || !inputMessage.trim()}
          style={{
            padding: '10px 15px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '20px',
            cursor: 'pointer',
            opacity: (isLoading || !inputMessage.trim()) ? 0.5 : 1
          }}
        >
          전송
        </button>
      </div>
    </div>
  );
};

export default ChatbotFixed;
