import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { translations, getLanguage } from '../utils/translations';

function BuildingTopicSelectionPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [language, setLanguage] = useState('ko');
  const [buildingData, setBuildingData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedTopics, setSelectedTopics] = useState([]); // 다중 선택을 위해 배열로 변경

  const t = translations[language];

  useEffect(() => {
    // 언어 설정 로드
    setLanguage(getLanguage());

    // 카메라 페이지에서 전달된 건물 데이터 확인
    if (location.state && location.state.buildingData) {
      setBuildingData(location.state.buildingData);
      console.log('🏛️ 건물 데이터 로드:', location.state.buildingData);
    } else {
      console.log('❌ 건물 데이터 없음 - 카메라 페이지로 이동');
      navigate('/camera');
    }
  }, [navigate, location.state]);

  // 4개 주제 정의
  const topics = [
    {
      id: 'philosophy',
      title: '🏛️ 건축 철학',
      description: '이 건물이 담고 있는 조선시대의 건축 철학과 사상, 공간 배치와 구조에 담긴 의미를 알아보세요.',
      icon: '🏛️',
      color: '#3498db'
    },
    {
      id: 'history',
      title: '📚 역사적 맥락',
      description: '건립 당시의 역사적 배경과 목적, 주요 역사적 사건과 인물들의 이야기를 들어보세요.',
      icon: '📚',
      color: '#e74c3c'
    },
    {
      id: 'culture',
      title: '🎨 문화적 가치',
      description: '조선시대 문화와 예술적 특징, 현재까지 이어지는 문화적 영향과 보존의 의미를 탐구해보세요.',
      icon: '🎨',
      color: '#f39c12'
    },
    {
      id: 'modern',
      title: '💭 현대적 해석',
      description: '현재 우리에게 주는 교훈과 의미, 전통과 현대의 연결점을 찾아보세요.',
      icon: '💭',
      color: '#9b59b6'
    }
  ];

  const handleTopicToggle = (topicId) => {
    if (isLoading) return;

    setSelectedTopics(prev => {
      if (prev.includes(topicId)) {
        // 이미 선택된 주제면 제거
        return prev.filter(id => id !== topicId);
      } else {
        // 새로운 주제 추가
        return [...prev, topicId];
      }
    });
  };

  // 임시 베드락 분석 결과 생성
  const generateMockAnalysis = (topicId) => {
    const mockAnalyses = {
      philosophy: `🏛️ 건축 철학 분석

1. **조선시대 건축 사상**: 경복궁은 유교적 이상과 천인합일 사상을 바탕으로 설계되었습니다. 정전을 중심으로 한 대칭적 배치는 왕권의 위엄과 질서를 상징합니다.

2. **공간의 위계질서**: 남북축을 중심으로 한 공간 배치는 유교의 예(禮) 사상을 반영하며, 각 건물의 높이와 규모로 신분 질서를 표현했습니다.

3. **자연과의 조화**: 주변 산세와 조화를 이루는 배치로 풍수지리 사상을 구현하였으며, 인공과 자연의 완벽한 균형을 추구했습니다.`,

      history: `📚 역사적 맥락 분석

1. **건립 배경**: 1395년 태조 이성계가 조선 왕조의 정궁으로 건립하여 새로운 왕조의 정통성과 권위를 확립하고자 했습니다.

2. **역사적 변천**: 임진왜란으로 소실된 후 고종 때 흥선대원군이 중건하여 조선 후기 건축 기술의 집약체가 되었습니다.

3. **근현대사의 무대**: 일제강점기와 해방, 한국전쟁을 거치며 우리 민족의 아픔과 희망이 함께 새겨진 역사의 현장입니다.`,

      culture: `🎨 문화적 가치 분석

1. **조선 문화의 정수**: 궁중 문화와 예술의 중심지로서 음악, 무용, 회화 등 전통 예술이 꽃피운 문화적 공간입니다.

2. **건축 예술의 백미**: 단청, 공포, 처마 등 전통 건축 기법의 정교함과 아름다움이 집약된 예술 작품입니다.

3. **문화 전승의 장**: 현재까지도 전통 의식과 문화 행사가 이어지며 살아있는 문화유산으로서의 가치를 지니고 있습니다.`,

      modern: `💭 현대적 해석 분석

1. **지속가능한 건축**: 자연 재료와 전통 기법을 활용한 친환경적 건축으로 현대 건축에 시사점을 제공합니다.

2. **문화적 정체성**: 급속한 현대화 속에서도 우리의 뿌리와 정체성을 확인할 수 있는 소중한 문화적 자산입니다.

3. **미래 가치**: 전통과 현대의 조화로운 공존 모델을 제시하며, 문화유산 보존과 활용의 모범 사례가 되고 있습니다.`
    };

    return mockAnalyses[topicId] || '선택된 주제에 대한 분석을 준비 중입니다.';
  };

  const handleAnalyzeSelectedTopics = async () => {
    if (!buildingData || selectedTopics.length === 0) {
      alert('분석할 주제를 최소 1개 이상 선택해주세요.');
      return;
    }

    setIsLoading(true);

    try {
      console.log(`🤖 선택된 주제들로 Bedrock 분석 시작: ${selectedTopics.join(', ')}`);

      // 선택된 모든 주제에 대해 분석 요청
      const analysisPromises = selectedTopics.map(async (topicId) => {
        const formData = new FormData();
        
        // 기존 사진 데이터가 있다면 사용, 없다면 더미 데이터
        if (buildingData.photoFile) {
          formData.append('photo', buildingData.photoFile);
        } else {
          // 더미 이미지 파일 생성
          const canvas = document.createElement('canvas');
          canvas.width = 100;
          canvas.height = 100;
          const blob = await new Promise(resolve => canvas.toBlob(resolve));
          formData.append('photo', blob, 'building_photo.jpg');
        }

        // 위치 정보 동적 처리
        const getLocationData = () => {
          // 1. buildingData.location에서 가져오기
          if (buildingData?.location?.latitude && buildingData?.location?.longitude) {
            return {
              latitude: buildingData.location.latitude,
              longitude: buildingData.location.longitude
            };
          }
          
          // 2. 이전 분석 결과에서 가져오기
          if (buildingData?.analysisResult?.location?.latitude && buildingData?.analysisResult?.location?.longitude) {
            return {
              latitude: buildingData.analysisResult.location.latitude,
              longitude: buildingData.analysisResult.location.longitude
            };
          }
          
          // 3. 현재 GPS 위치 요청 (동기적으로 처리하기 위해 기본값 반환)
          return null;
        };

        const locationData = getLocationData();
        
        if (locationData) {
          formData.append('latitude', locationData.latitude.toString());
          formData.append('longitude', locationData.longitude.toString());
        } else {
          // GPS 재요청 시도
          try {
            const position = await new Promise((resolve, reject) => {
              navigator.geolocation.getCurrentPosition(resolve, reject, {
                enableHighAccuracy: true,
                timeout: 5000,
                maximumAge: 60000
              });
            });
            formData.append('latitude', position.coords.latitude.toString());
            formData.append('longitude', position.coords.longitude.toString());
          } catch (gpsError) {
            console.log('⚠️ GPS 재요청 실패, 분석 건너뛰기');
            throw new Error('위치 정보를 가져올 수 없습니다.');
          }
        }
        formData.append('enableAI', 'true');
        formData.append('selectedTopic', topicId);
        
        // 이미 인식된 건물명 전달
        if (buildingData && buildingData.building && buildingData.building.name) {
          formData.append('buildingName', buildingData.building.name);
          console.log(`🏛️ 인식된 건물명 전달: ${buildingData.building.name}`);
        }

        const response = await fetch('/api/analyze-photo-topic', {
          method: 'POST',
          body: formData
        });

        let result;
        if (response.ok) {
          result = await response.json();
        } else {
          // 404 오류 시 임시 응답 생성
          console.log(`⚠️ API 오류 (${response.status}), 임시 응답 사용`);
          result = {
            success: true,
            topic: topicId,
            analysis: generateMockAnalysis(topicId),
            message: '임시 분석 완료'
          };
        }
        
        return { topicId, result };
      });

      const analysisResults = await Promise.all(analysisPromises);
      console.log('🤖 모든 주제 분석 완료:', analysisResults);

      // 성공한 분석 결과들을 합치기 (임시 응답도 포함)
      const successfulResults = analysisResults.filter(
        ({ result }) => result && (result.success || result.analysis)
      );

      console.log('✅ 성공한 분석 결과:', successfulResults.length, '개');

      if (successfulResults.length > 0) {
        // 간단한 결과 저장 (임시 응답용)
        const simpleResult = {
          selectedTopics: selectedTopics,
          topicTitles: selectedTopics.map(id => topics.find(t => t.id === id)?.title).filter(Boolean),
          results: successfulResults.map(({ topicId, result }) => ({
            topic: topicId,
            title: topics.find(t => t.id === topicId)?.title || topicId,
            analysis: result.analysis || '분석 결과를 불러오는 중입니다.'
          })),
          generatedAt: new Date().toISOString(),
          buildingName: buildingData?.building?.name || '경복궁 건물'
        };

        // 다중 주제 분석 결과를 로컬 스토리지에 저장
        localStorage.setItem('multiTopicAnalysisResult', JSON.stringify(simpleResult));

        // 다중 주제 분석 결과 페이지로 이동
        navigate('/multi-topic-analysis-result');
      } else {
        throw new Error('모든 주제 분석이 실패했습니다.');
      }

    } catch (error) {
      console.error('❌ 다중 주제 분석 오류:', error);
      alert('분석 중 오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    navigate('/camera');
  };

  const handleGoToTouristSpot = () => {
    if (buildingData && buildingData.building) {
      // 개별 건물 페이지로 이동
      const contentId = getContentIdFromBuilding(buildingData.building);
      navigate(`/tourist-spot/${contentId}`, { 
        state: { 
          gpsData: buildingData.location 
        } 
      });
    } else {
      navigate('/tourist-spot/126508'); // 기본 경복궁
    }
  };

  // 건물 정보에서 content_id 추출
  const getContentIdFromBuilding = (building) => {
    const buildingContentIdMap = {
      '흠경각': '2674159',
      '응지당': '2674160',
      '경성전': '2674161',
      '강녕전': '2674162',
      '교태전': '2674163',
      '사정전': '2674164',
      '만춘전': '2674165'
    };
    
    return buildingContentIdMap[building?.name] || '126508';
  };

  if (!buildingData) {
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
          <p>건물 정보를 불러오는 중...</p>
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
            🤖 AI 분석 주제 선택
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
            {buildingData.building?.name || '경복궁 건물'}
          </h1>
          {buildingData.building?.nameEn && (
            <p style={{
              fontSize: '16px',
              color: '#7f8c8d',
              margin: '0 0 10px 0'
            }}>
              {buildingData.building.nameEn}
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
            <span>📍 폴리곤 내부에서 인식됨</span>
            <span>•</span>
            <span>{new Date().toLocaleString('ko-KR')}</span>
          </div>
        </div>

        <div style={{
          backgroundColor: '#e8f5e8',
          padding: '15px',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <p style={{
            margin: 0,
            fontSize: '16px',
            color: '#27ae60',
            fontWeight: 'bold'
          }}>
            ✅ 건물이 성공적으로 인식되었습니다!
          </p>
          <p style={{
            margin: '5px 0 0 0',
            fontSize: '14px',
            color: '#2c3e50'
          }}>
            아래에서 관심 있는 주제를 선택하면 AI가 상세한 분석을 제공합니다.
          </p>
        </div>
      </div>

      {/* 주제 선택 카드들 - 2x2 그리드 */}
      <div style={{
        padding: '0 20px'
      }}>
        <h3 style={{
          fontSize: '18px',
          fontWeight: 'bold',
          color: '#2c3e50',
          marginBottom: '15px',
          textAlign: 'center'
        }}>
          🎯 분석하고 싶은 주제를 선택하세요
        </h3>
        
        <p style={{
          fontSize: '14px',
          color: '#666',
          textAlign: 'center',
          marginBottom: '20px'
        }}>
          여러 주제를 동시에 선택할 수 있습니다
        </p>

        {/* 2x2 그리드 컨테이너 */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '15px',
          marginBottom: '20px'
        }}>
          {topics.map(topic => {
            const isSelected = selectedTopics.includes(topic.id);
            
            return (
              <div
                key={topic.id}
                onClick={() => !isLoading && handleTopicToggle(topic.id)}
                style={{
                  backgroundColor: '#fff',
                  borderRadius: '12px',
                  padding: '20px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  border: isSelected ? `3px solid ${topic.color}` : '3px solid transparent',
                  opacity: isLoading && !isSelected ? 0.5 : 1,
                  transition: 'all 0.3s ease',
                  transform: isSelected ? 'scale(0.95)' : 'scale(1)',
                  position: 'relative',
                  minHeight: '140px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}
              >
                {/* 선택 체크 표시 */}
                {isSelected && (
                  <div style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    width: '24px',
                    height: '24px',
                    backgroundColor: topic.color,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '14px',
                    fontWeight: 'bold'
                  }}>
                    ✓
                  </div>
                )}

                <div style={{
                  textAlign: 'center',
                  marginBottom: '10px'
                }}>
                  <div style={{
                    fontSize: '32px',
                    marginBottom: '8px'
                  }}>
                    {topic.icon}
                  </div>
                  <h4 style={{
                    margin: '0 0 8px 0',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    color: topic.color,
                    lineHeight: '1.2'
                  }}>
                    {topic.title}
                  </h4>
                </div>
                
                <p style={{
                  margin: 0,
                  fontSize: '12px',
                  color: '#666',
                  lineHeight: '1.4',
                  textAlign: 'center'
                }}>
                  {topic.description.length > 60 
                    ? topic.description.substring(0, 60) + '...' 
                    : topic.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* 선택된 주제 개수 표시 */}
        {selectedTopics.length > 0 && (
          <div style={{
            backgroundColor: '#e8f5e8',
            padding: '12px',
            borderRadius: '8px',
            textAlign: 'center',
            marginBottom: '20px'
          }}>
            <p style={{
              margin: 0,
              fontSize: '14px',
              color: '#27ae60',
              fontWeight: 'bold'
            }}>
              ✅ {selectedTopics.length}개 주제 선택됨
            </p>
          </div>
        )}

        {/* 분석 시작 버튼 */}
        <button
          onClick={handleAnalyzeSelectedTopics}
          disabled={selectedTopics.length === 0 || isLoading}
          style={{
            width: '100%',
            padding: '15px',
            backgroundColor: selectedTopics.length > 0 && !isLoading ? '#007bff' : '#ccc',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: selectedTopics.length > 0 && !isLoading ? 'pointer' : 'not-allowed',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            marginBottom: '20px'
          }}
        >
          {isLoading ? (
            <>
              <div style={{
                width: '20px',
                height: '20px',
                border: '2px solid #fff',
                borderTop: '2px solid transparent',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite'
              }}></div>
              분석 중...
            </>
          ) : (
            <>
              🤖 AI 분석 시작하기
              {selectedTopics.length > 0 && ` (${selectedTopics.length}개 주제)`}
            </>
          )}
        </button>
      </div>

      {/* 하단 액션 버튼 */}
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
          onClick={handleBack}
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

export default BuildingTopicSelectionPage;
