import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { translations, getLanguage } from '../utils/translations';

function TopicAnalysisResultPage() {
  const navigate = useNavigate();
  const [language, setLanguage] = useState('ko');
  const [analysisData, setAnalysisData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const t = translations[language];

  useEffect(() => {
    // 언어 설정 로드
    setLanguage(getLanguage());

    // 로컬 스토리지에서 주제별 분석 결과 로드
    const savedAnalysis = localStorage.getItem('topicAnalysisResult');
    if (savedAnalysis) {
      try {
        const data = JSON.parse(savedAnalysis);
        setAnalysisData(data);
        console.log('🤖 주제별 분석 결과 로드:', data);
      } catch (error) {
        console.error('주제별 분석 결과 파싱 오류:', error);
        navigate('/camera');
      }
    } else {
      console.log('❌ 주제별 분석 결과 없음 - 카메라 페이지로 이동');
      navigate('/camera');
    }

    setIsLoading(false);
  }, [navigate]);

  const handleBack = () => {
    navigate('/camera');
  };

  const handleRetakePhoto = () => {
    // 분석 결과 삭제
    localStorage.removeItem('topicAnalysisResult');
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

  const handleSelectAnotherTopic = () => {
    // 다른 주제 선택을 위해 주제 선택 페이지로 이동
    localStorage.removeItem('topicAnalysisResult');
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
      philosophy: { icon: '🏛️', color: '#3498db', bg: '#e3f2fd' },
      history: { icon: '📚', color: '#e74c3c', bg: '#ffebee' },
      culture: { icon: '🎨', color: '#f39c12', bg: '#fff3e0' },
      modern: { icon: '💭', color: '#9b59b6', bg: '#f3e5f5' }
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

  const topicStyle = getTopicStyle(analysisData.selectedTopic);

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
            🤖 AI 분석 결과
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
            <span>🤖 AI 분석 완료</span>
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

      {/* 선택된 주제 표시 */}
      <div style={{
        backgroundColor: '#fff',
        margin: '0 20px 20px',
        borderRadius: '12px',
        padding: '20px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          padding: '15px',
          backgroundColor: topicStyle.bg,
          borderRadius: '8px',
          marginBottom: '20px'
        }}>
          <span style={{ fontSize: '24px', marginRight: '15px' }}>
            {topicStyle.icon}
          </span>
          <div>
            <h3 style={{
              margin: '0 0 5px 0',
              fontSize: '18px',
              fontWeight: 'bold',
              color: topicStyle.color
            }}>
              {analysisData.topicTitle}
            </h3>
            <p style={{
              margin: 0,
              fontSize: '14px',
              color: '#666'
            }}>
              선택하신 주제에 대한 AI 분석 결과입니다
            </p>
          </div>
        </div>

        {/* 분석 내용 */}
        <div style={{
          fontSize: '16px',
          lineHeight: '1.8',
          color: '#34495e',
          whiteSpace: 'pre-line',
          padding: '20px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          border: `2px solid ${topicStyle.color}20`
        }}>
          {analysisData.content[analysisData.selectedTopic] || '분석 내용을 불러오는 중입니다...'}
        </div>
      </div>

      {/* 다른 주제 선택 버튼 */}
      <div style={{
        margin: '0 20px 20px',
        textAlign: 'center'
      }}>
        <button
          onClick={handleSelectAnotherTopic}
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
          🎯 다른 주제로 분석하기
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

export default TopicAnalysisResultPage;
