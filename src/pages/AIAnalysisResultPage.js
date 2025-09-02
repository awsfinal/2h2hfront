import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { translations, getLanguage } from '../utils/translations';

function AIAnalysisResultPage() {
  const navigate = useNavigate();
  const [language, setLanguage] = useState('ko');
  const [analysisData, setAnalysisData] = useState(null);
  const [activeTab, setActiveTab] = useState('philosophy');
  const [isLoading, setIsLoading] = useState(true);

  const t = translations[language];

  useEffect(() => {
    // 언어 설정 로드
    setLanguage(getLanguage());

    // 로컬 스토리지에서 AI 분석 결과 로드
    const savedAnalysis = localStorage.getItem('aiAnalysisResult');
    if (savedAnalysis) {
      try {
        const data = JSON.parse(savedAnalysis);
        setAnalysisData(data);
        console.log('🤖 AI 분석 결과 로드:', data);
      } catch (error) {
        console.error('AI 분석 결과 파싱 오류:', error);
        navigate('/camera'); // 오류 시 카메라 페이지로 돌아가기
      }
    } else {
      console.log('❌ AI 분석 결과 없음 - 카메라 페이지로 이동');
      navigate('/camera');
    }

    setIsLoading(false);
  }, [navigate]);

  const handleBack = () => {
    navigate('/camera');
  };

  const handleRetakePhoto = () => {
    // AI 분석 결과 삭제
    localStorage.removeItem('aiAnalysisResult');
    navigate('/camera');
  };

  const handleGoToTouristSpot = () => {
    // 해당 관광지 상세 페이지로 이동 (경복궁 기본값)
    navigate('/tourist-spot/126508', { 
      state: { 
        gpsData: analysisData?.location 
      } 
    });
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
          <p>AI 분석 결과를 불러오는 중...</p>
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
          <h3>AI 분석 결과를 찾을 수 없습니다</h3>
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

  const tabs = [
    { id: 'philosophy', label: '🏛️ 건축 철학', icon: '🏛️' },
    { id: 'history', label: '📚 역사적 맥락', icon: '📚' },
    { id: 'culture', label: '🎨 문화적 가치', icon: '🎨' },
    { id: 'modern', label: '💭 현대적 해석', icon: '💭' }
  ];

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
            🤖 AI 건물 분석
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

      {/* 탭 네비게이션 */}
      <div style={{
        backgroundColor: '#fff',
        margin: '0 20px 20px',
        borderRadius: '12px',
        padding: '10px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '8px'
        }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '12px 8px',
                border: 'none',
                borderRadius: '8px',
                backgroundColor: activeTab === tab.id ? '#007bff' : '#f8f9fa',
                color: activeTab === tab.id ? 'white' : '#333',
                fontSize: '14px',
                fontWeight: activeTab === tab.id ? 'bold' : 'normal',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                textAlign: 'center'
              }}
            >
              <div>{tab.icon}</div>
              <div style={{ fontSize: '12px', marginTop: '4px' }}>
                {tab.label.replace(/^[🏛️📚🎨💭]\s/, '')}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 분석 내용 */}
      <div style={{
        backgroundColor: '#fff',
        margin: '0 20px 20px',
        borderRadius: '12px',
        padding: '25px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        minHeight: '300px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          marginBottom: '20px'
        }}>
          <span style={{ fontSize: '24px', marginRight: '10px' }}>
            {tabs.find(tab => tab.id === activeTab)?.icon}
          </span>
          <h3 style={{
            margin: 0,
            fontSize: '20px',
            fontWeight: 'bold',
            color: '#2c3e50'
          }}>
            {tabs.find(tab => tab.id === activeTab)?.label.replace(/^[🏛️📚🎨💭]\s/, '')}
          </h3>
        </div>

        <div style={{
          fontSize: '16px',
          lineHeight: '1.8',
          color: '#34495e',
          whiteSpace: 'pre-line'
        }}>
          {analysisData.content[activeTab] || '분석 내용을 불러오는 중입니다...'}
        </div>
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

export default AIAnalysisResultPage;
