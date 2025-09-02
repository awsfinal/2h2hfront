import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { translations, getLanguage } from '../utils/translations';

function MultiTopicAnalysisResultPage() {
  const navigate = useNavigate();
  const [language, setLanguage] = useState('ko');
  const [analysisData, setAnalysisData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(null);

  const t = translations[language];

  useEffect(() => {
    // 언어 설정 로드
    setLanguage(getLanguage());

    // 로컬 스토리지에서 다중 주제 분석 결과 로드
    const savedAnalysis = localStorage.getItem('multiTopicAnalysisResult');
    if (savedAnalysis) {
      try {
        const data = JSON.parse(savedAnalysis);
        setAnalysisData(data);
        // 첫 번째 주제를 기본 활성 탭으로 설정
        if (data.selectedTopics && data.selectedTopics.length > 0) {
          setActiveTab(data.selectedTopics[0]);
        }
        console.log('🤖 다중 주제 분석 결과 로드:', data);
      } catch (error) {
        console.error('다중 주제 분석 결과 파싱 오류:', error);
        navigate('/camera');
      }
    } else {
      console.log('❌ 다중 주제 분석 결과 없음 - 카메라 페이지로 이동');
      navigate('/camera');
    }

    setIsLoading(false);
  }, [navigate]);

  const handleBack = () => {
    navigate('/camera');
  };

  const handleRetakePhoto = () => {
    // 분석 결과 삭제
    localStorage.removeItem('multiTopicAnalysisResult');
    navigate('/camera');
  };

  const handleGoToTouristSpot = () => {
    // 해당 관광지 상세 페이지로 이동
    navigate('/tourist-spot/126508', { 
      state: { 
        gpsData: analysisData?.location 
      } 
    });
  };

  const handleSelectMoreTopics = () => {
    // 더 많은 주제 선택을 위해 주제 선택 페이지로 이동
    localStorage.removeItem('multiTopicAnalysisResult');
    navigate('/building-topic-selection', {
      state: {
        buildingData: {
          building: { name: analysisData?.buildingName },
          location: analysisData?.location
        }
      }
    });
  };

  // 주제별 아이콘 및 색상 매핑
  const getTopicStyle = (topicId) => {
    const styles = {
      philosophy: { icon: '🏛️', color: '#3498db', bg: '#e3f2fd', title: '🏛️ 건축 철학' },
      history: { icon: '📚', color: '#e74c3c', bg: '#ffebee', title: '📚 역사적 맥락' },
      culture: { icon: '🎨', color: '#f39c12', bg: '#fff3e0', title: '🎨 문화적 가치' },
      modern: { icon: '💭', color: '#9b59b6', bg: '#f3e5f5', title: '💭 현대적 해석' }
    };
    return styles[topicId] || styles.philosophy;
  };

  if (isLoading) {
    return (
      <div style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f5f5f5'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '50px',
            height: '50px',
            border: '3px solid #ddd',
            borderTop: '3px solid #007bff',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 20px'
          }}></div>
          <p>분석 결과를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (!analysisData) {
    return (
      <div style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f5f5f5'
      }}>
        <div style={{ textAlign: 'center' }}>
          <h3>분석 결과를 찾을 수 없습니다</h3>
          <button 
            onClick={() => navigate('/camera')}
            style={{
              padding: '10px 20px',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            카메라로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#f8f9fa',
      paddingBottom: '80px'
    }}>
      {/* 헤더 */}
      <div style={{
        backgroundColor: '#fff',
        padding: '15px 20px',
        borderBottom: '1px solid #eee',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <button
            onClick={handleBack}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              padding: '5px'
            }}
          >
            ←
          </button>
          <h2 style={{
            margin: 0,
            fontSize: '18px',
            fontWeight: 'bold',
            color: '#333'
          }}>
            🤖 AI 다중 주제 분석
          </h2>
          <div style={{ width: '34px' }}></div>
        </div>
      </div>

      {/* 건물 정보 카드 */}
      <div style={{
        backgroundColor: '#fff',
        margin: '20px',
        borderRadius: '12px',
        padding: '20px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <div style={{
          textAlign: 'center',
          marginBottom: '20px'
        }}>
          <h1 style={{
            fontSize: '24px',
            fontWeight: 'bold',
            color: '#2c3e50',
            margin: '0 0 5px 0'
          }}>
            {analysisData.buildingName}
          </h1>
          {analysisData.buildingNameEn && (
            <p style={{
              fontSize: '16px',
              color: '#7f8c8d',
              margin: '0 0 10px 0'
            }}>
              {analysisData.buildingNameEn}
            </p>
          )}
          <div style={{
            fontSize: '14px',
            color: '#95a5a6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px'
          }}>
            <span>🤖 {analysisData.selectedTopics.length}개 주제 분석 완료</span>
            <span>•</span>
            <span>{new Date(analysisData.generatedAt).toLocaleString('ko-KR')}</span>
          </div>
        </div>

        {/* 촬영된 사진 (있는 경우) */}
        {analysisData.photoUrl && (
          <div style={{
            textAlign: 'center',
            marginBottom: '20px'
          }}>
            <img 
              src={analysisData.photoUrl}
              alt="촬영된 사진"
              style={{
                maxWidth: '100%',
                maxHeight: '200px',
                borderRadius: '8px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }}
            />
          </div>
        )}
      </div>

      {/* 주제 탭 네비게이션 */}
      <div style={{
        backgroundColor: '#fff',
        margin: '0 20px 20px',
        borderRadius: '12px',
        padding: '20px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{
          margin: '0 0 15px 0',
          fontSize: '18px',
          fontWeight: 'bold',
          color: '#2c3e50',
          textAlign: 'center'
        }}>
          분석된 주제들
        </h3>

        {/* 탭 버튼들 */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: analysisData.selectedTopics.length <= 2 ? 'repeat(2, 1fr)' : 'repeat(2, 1fr)',
          gap: '10px',
          marginBottom: '20px'
        }}>
          {analysisData.selectedTopics.map(topicId => {
            const topicStyle = getTopicStyle(topicId);
            const isActive = activeTab === topicId;
            
            return (
              <button
                key={topicId}
                onClick={() => setActiveTab(topicId)}
                style={{
                  padding: '12px 8px',
                  backgroundColor: isActive ? topicStyle.color : '#f8f9fa',
                  color: isActive ? 'white' : topicStyle.color,
                  border: `2px solid ${topicStyle.color}`,
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '5px'
                }}
              >
                <span>{topicStyle.icon}</span>
                <span>{topicStyle.title.replace(/^[🏛️📚🎨💭]\s/, '')}</span>
              </button>
            );
          })}
        </div>

        {/* 활성 탭 내용 */}
        {activeTab && analysisData.results && (
          <div style={{
            padding: '20px',
            backgroundColor: getTopicStyle(activeTab).bg,
            borderRadius: '8px',
            border: `2px solid ${getTopicStyle(activeTab).color}20`
          }}>
            <h4 style={{
              margin: '0 0 15px 0',
              fontSize: '18px',
              fontWeight: 'bold',
              color: getTopicStyle(activeTab).color,
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              {getTopicStyle(activeTab).icon}
              {getTopicStyle(activeTab).title}
            </h4>
            <div style={{
              fontSize: '16px',
              lineHeight: '1.8',
              color: '#34495e',
              whiteSpace: 'pre-line'
            }}>
              {analysisData.results.find(r => r.topic === activeTab)?.analysis || '분석 결과를 불러오는 중입니다.'}
            </div>
          </div>
        )}
      </div>

      {/* 추가 주제 선택 버튼 */}
      <div style={{
        margin: '0 20px 20px',
        textAlign: 'center'
      }}>
        <button
          onClick={handleSelectMoreTopics}
          style={{
            padding: '12px 24px',
            backgroundColor: '#17a2b8',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          🎯 다른 주제 추가 분석하기
        </button>
      </div>

      {/* 하단 액션 버튼들 */}
      <div style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#fff',
        padding: '15px 20px',
        borderTop: '1px solid #eee',
        display: 'flex',
        gap: '10px'
      }}>
        <button
          onClick={handleRetakePhoto}
          style={{
            flex: 1,
            padding: '12px',
            backgroundColor: '#6c757d',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          📸 다시 촬영
        </button>
        <button
          onClick={handleGoToTouristSpot}
          style={{
            flex: 1,
            padding: '12px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          🏛️ 관광지 보기
        </button>
      </div>

      {/* CSS 애니메이션 */}
      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default MultiTopicAnalysisResultPage;
