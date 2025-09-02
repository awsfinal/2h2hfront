import React, { useState, useRef, useEffect } from 'react';

const Chatbot = ({ isOpen, onClose, user }) => {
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

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 베드락 API 호출 (수정된 경로)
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
      // 올바른 API 경로 사용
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

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        const botMessage = {
          role: 'assistant',
          content: data.response,
          timestamp: data.timestamp
        };
        setMessages(prev => [...prev, botMessage]);
      } else {
        throw new Error(data.error || '응답을 받을 수 없습니다.');
      }
    } catch (error) {
      console.error('챗봇 오류:', error);
      
      // 베드락 실패시 Mock 응답
      const mockResponses = [
        "경복궁은 조선왕조의 정궁으로 1395년에 창건되었습니다. 태조 이성계가 조선을 건국한 후 한양으로 천도하면서 지은 첫 번째 궁궐입니다.",
        "근정전은 경복궁의 정전으로, 왕이 신하들과 조회를 하고 국가의 중요한 행사를 치르던 곳입니다. 조선시대 건축의 정수를 보여주는 대표적인 건물입니다.",
        "경복궁 관람 코스로는 광화문 → 흥례문 → 근정전 → 사정전 → 강녕전 → 교태전 → 경회루 → 향원정 순서를 추천드립니다.",
        "조선시대 건축은 자연과의 조화를 중시했으며, 음양오행 사상과 풍수지리를 바탕으로 설계되었습니다. 단청과 처마의 곡선미가 특징입니다.",
        "경회루는 경복궁 내 연못 위에 세워진 누각으로, 왕이 신하들과 연회를 베풀던 곳입니다. 조선시대 건축미의 절정을 보여줍니다.",
        "향원정은 경복궁 후원에 있는 육각형 정자로, 고종이 커피를 마시며 휴식을 취하던 곳으로 유명합니다."
      ];
      
      const randomResponse = mockResponses[Math.floor(Math.random() * mockResponses.length)];
      
      const errorMessage = {
        role: 'assistant',
        content: randomResponse + " (Mock 응답)",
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

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      zIndex: 1000,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center'
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '10px',
        width: '90%',
        maxWidth: '400px',
        height: '70%',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)'
      }}>
        <div style={{
          padding: '15px',
          borderBottom: '1px solid #eee',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: '#f8f9fa',
          borderRadius: '10px 10px 0 0'
        }}>
          <h3 style={{ margin: 0, fontSize: '16px' }}>🏛️ 경복궁 AI 가이드 v3.0</h3>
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
    </div>
  );
};

export default Chatbot;
