import React, { useRef, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { translations, getLanguage } from '../utils/translations';

// 분리된 유틸리티 및 훅 import
import { gyeongbokgungBuildings, getEnglishName, getBuildYear, getCulturalProperty, getFeatures, getDetailedDescription, isInGyeongbokgung } from '../utils/buildingData';
import { calculateDistance, getCompassDirection } from '../utils/gpsUtils';
import { findBuildingFromMap, findClosestBuildingFallback } from '../utils/buildingSearch';
import { useCompass } from '../hooks/useCompass';

// CSS 애니메이션을 위한 스타일 추가
const spinKeyframes = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

// 스타일 태그를 head에 추가
if (!document.querySelector('#camera-animations')) {
  const style = document.createElement('style');
  style.id = 'camera-animations';
  style.textContent = spinKeyframes;
  document.head.appendChild(style);
}

function CameraPage() {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  
  // 상태 관리
  const [stream, setStream] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentGPS, setCurrentGPS] = useState(null);
  const [gpsReadings, setGpsReadings] = useState([]);
  const [isInitialGPSComplete, setIsInitialGPSComplete] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [locationStatus, setLocationStatus] = useState('위치 확인 중...');
  const [currentHeading, setCurrentHeading] = useState(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [language, setLanguage] = useState('ko');
  
  const t = translations[language];
  

  // 나침반 센서 초기화 (커스텀 훅 사용)
  useCompass(isIOS, isAndroid, setCurrentHeading);

  useEffect(() => {
    // 기기 타입 감지
    const userAgent = navigator.userAgent;
    setIsIOS(/iPhone|iPad|iPod/i.test(userAgent));
    setIsAndroid(/Android/i.test(userAgent));
    
    // 언어 설정 가져오기
    const savedLanguage = getLanguage();
    setLanguage(savedLanguage);

    // 카메라 시작
    startCamera();
    
    // MainPage에서 GPS 데이터 가져오기
    const savedGPS = localStorage.getItem('mainPageGPS');
    if (savedGPS) {
      const gpsData = JSON.parse(savedGPS);
      setCurrentGPS(gpsData);
      setIsInitialGPSComplete(true);
      setLocationStatus(''); // 상태 메시지 숨김
    } else {
      setLocationStatus(`❌ ${t.gpsDataMissing}`);
    }

    // 실시간 GPS 추적 시작
    const watchId = startGPSTracking();

    return () => {
      stopCamera();
      if (watchId) {
        navigator.geolocation.clearWatch(watchId);
      }
      stopGPSTracking();
    };
  }, []);



  const startCamera = async () => {
    try {
      setIsLoading(true);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'environment' // 후면 카메라 우선 (모바일에서)
        },
        audio: false
      });

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        setStream(mediaStream);
        setError(null);
      }
      setIsLoading(false);
    } catch (err) {
      console.error('카메라 접근 오류:', err);
      setError('카메라에 접근할 수 없습니다. 카메라 권한을 확인해주세요.');
      setIsLoading(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const [gpsInterval, setGpsInterval] = useState(null);

  // GPS 체크 중지
  const stopGPSTracking = () => {
    if (gpsInterval) {
      clearInterval(gpsInterval);
      setGpsInterval(null);
    }
  };

  // 실시간 GPS 추적 시작
  const startGPSTracking = () => {
    if (!navigator.geolocation) {
      setLocationStatus('❌ GPS를 지원하지 않는 브라우저입니다.');
      return;
    }

    setLocationStatus('🔍 실시간 위치 추적 중...');

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const newGPS = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: Date.now()
        };

        console.log('📍 새 GPS 위치:', newGPS);
        setCurrentGPS(newGPS);
        
        // 폴리곤 체크
        checkBuildingPolygons(newGPS.latitude, newGPS.longitude);
        
        // 경복궁 영역 체크
        if (isInGyeongbokgung(newGPS.latitude, newGPS.longitude)) {
          setLocationStatus('✅ 경복궁 내부 위치 확인됨');
        } else {
          setLocationStatus('📍 경복궁 외부 (테스트 모드)');
        }
      },
      (error) => {
        console.error('GPS 오류:', error);
        setLocationStatus(`❌ GPS 오류: ${error.message}`);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 5000
      }
    );

    return watchId;
  };

  // 폴리곤 체크 함수
  const checkBuildingPolygons = (lat, lng) => {
    const { buildingPolygons } = require('../utils/buildingPolygons');
    
    for (const building of buildingPolygons) {
      if (isPointInPolygon(lat, lng, building)) {
        console.log(`🏛️ 건물 폴리곤 내부 감지: ${building.name}`);
        setLocationStatus(`🏛️ ${building.name} 영역 내부`);
        return building;
      }
    }
    return null;
  };

  // 점이 폴리곤 내부에 있는지 확인
  const isPointInPolygon = (lat, lng, building) => {
    const { nw, se } = building;
    return lat <= nw[0] && lat >= se[0] && lng >= nw[1] && lng <= se[1];
  };

  // 백엔드로 GPS 데이터 전송 (휴대폰 대응)
  const sendGPSToBackend = async (gpsData) => {
    try {
      // 여러 IP 주소 시도 (실제 PC IP로 변경 필요)
      const possibleIPs = [
        '192.168.0.100',  // 일반적인 공유기 IP 대역
        '192.168.1.100',  // 다른 일반적인 IP 대역
        '10.0.0.100',     // 또 다른 사설 IP 대역
        window.location.hostname,
        'localhost',
        '127.0.0.1'
      ];
      
      console.log('📱 휴대폰에서 백엔드 연결 시도...');
      console.log('📍 전송할 GPS 데이터:', JSON.stringify(gpsData, null, 2));
      
      for (const ip of possibleIPs) {
        const url = `http://${ip}:5003/api/gps`;
        try {
          console.log(`🔗 시도 중: ${url}`);
          
          const response = await fetch(url, {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify(gpsData)
          });
          
          console.log(`📶 ${url} 응답 상태:`, response.status);
          
          if (response.ok) {
            const result = await response.json();
            console.log('✅ 백엔드 전송 성공:', result);
            return result;
          } else {
            const errorText = await response.text();
            console.warn(`⚠️ ${url} 오류 응답:`, errorText);
          }
        } catch (error) {
          console.warn(`❌ ${url} 연결 실패:`, error.name, error.message);
        }
      }
      
      console.error('❌ 모든 백엔드 URL 연결 실패');
      console.log('📝 백엔드 서버가 실행 중인지 확인하고, PC의 실제 IP 주소를 possibleIPs 배열에 추가하세요.');
      
    } catch (error) {
      console.error('❌ 백엔드 전송 오류:', error);
    }
  };

  // 사진 촬영 및 분석 (Bedrock AI 분석 포함)
  const handleCapture = async () => {
    if (!videoRef.current || !canvasRef.current) {
      return;
    }

    try {
      setIsAnalyzing(true);
      
      console.log('📸 촬영 버튼 클릭');
      console.log('📸 사진 촬영 시작');

      // 캔버스에 현재 비디오 프레임 캡처
      const canvas = canvasRef.current;
      const video = videoRef.current;
      const context = canvas.getContext('2d');

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0);

      // 캔버스를 Blob으로 변환
      const blob = await new Promise(resolve => {
        canvas.toBlob(resolve, 'image/jpeg', 0.8);
      });

      // FormData 생성
      const formData = new FormData();
      formData.append('photo', blob, 'captured_photo.jpg');
      
      if (currentGPS) {
        formData.append('latitude', currentGPS.latitude.toString());
        formData.append('longitude', currentGPS.longitude.toString());
        if (currentHeading !== null) {
          formData.append('heading', currentHeading.toString());
        }
      }

      console.log('🤖 백엔드 분석 요청 시작...');

      // 기존 analyze-photo API 호출 (Bedrock 분석 포함 요청)
      formData.append('enableAI', 'true'); // AI 분석 활성화 플래그 추가
      
      const response = await fetch('/api/analyze-photo', {
        method: 'POST',
        body: formData
      });

      const analysisResult = await response.json();
      console.log('🤖 분석 결과:', analysisResult);

      // AI 분석 결과 우선 확인
      if (analysisResult.success && (
        (analysisResult.building && analysisResult.building.isInPolygon) ||
        (analysisResult.buildingInfo) ||
        (analysisResult.analysisResult && analysisResult.analysisResult.buildingInfo)
      )) {
        // 🎯 건물 인식된 경우 - 주제 선택 페이지로 이동
        console.log('🏛️ 건물 인식 성공 - 주제 선택 페이지로 이동');
        
        // 건물 데이터를 주제 선택 페이지로 전달
        const buildingData = {
          building: analysisResult.building || analysisResult.buildingInfo || analysisResult.analysisResult?.buildingInfo,
          location: analysisResult.analysisResult?.location || analysisResult.location,
          photoFile: blob, // 촬영한 사진 파일
          photoUrl: analysisResult.photoUrl,
          analysisResult: analysisResult
        };

        setTimeout(() => {
          console.log('🎯 주제 선택 페이지로 이동');
          stopGPSTracking();
          setIsAnalyzing(false);
          navigate('/building-topic-selection', { 
            state: { 
              buildingData: buildingData 
            } 
          });
        }, 1500);
        
      } else if (analysisResult.success && analysisResult.analysisResult?.aiAnalysis?.success) {
        // 🤖 자동 AI 분석 성공 (폴리곤 외부에서도 AI 분석된 경우)
        console.log('🤖 자동 AI 분석 성공 - AI 결과 페이지로 이동');
        
        const aiAnalysis = analysisResult.analysisResult.aiAnalysis;
        
        // AI 분석 결과를 로컬 스토리지에 저장
        localStorage.setItem('aiAnalysisResult', JSON.stringify({
          buildingName: aiAnalysis.buildingName,
          buildingNameEn: aiAnalysis.buildingNameEn,
          content: aiAnalysis.content,
          generatedAt: aiAnalysis.generatedAt,
          location: analysisResult.analysisResult.location,
          photoUrl: analysisResult.photoUrl
        }));

        // AI 분석 결과 페이지로 이동
        setTimeout(() => {
          console.log('🤖 AI 분석 결과 페이지로 이동');
          stopGPSTracking();
          setIsAnalyzing(false);
          navigate('/ai-analysis-result');
        }, 1500);
        
      } else if (analysisResult.success && analysisResult.building) {
        // 일반 건물 인식 성공 - 관광지 페이지로 이동
        console.log('🏛️ 일반 건물 인식 성공 - 관광지 페이지로 이동');
        const contentId = getContentIdFromBuilding(analysisResult.building);
        
        setTimeout(() => {
          stopGPSTracking();
          setIsAnalyzing(false);
          navigate(`/tourist-spot/${contentId}`, { 
            state: { 
              gpsData: currentGPS,
              analysisResult: analysisResult 
            } 
          });
        }, 2000);
        
      } else {
        // 건물 인식 실패 - GPS 기반 가장 가까운 관광지로 이동
        console.log('🔍 건물 인식 실패 - GPS 기반 관광지 검색');
        let recognizedContentId = '126508'; // 기본값: 경복궁
        
        if (currentGPS && currentGPS.latitude && currentGPS.longitude) {
          try {
            const nearbyResponse = await fetch(`/api/tourist-spots/nearby?latitude=${currentGPS.latitude}&longitude=${currentGPS.longitude}&radius=5000`);
            const nearbyData = await nearbyResponse.json();
            
            if (nearbyData.success && nearbyData.data && nearbyData.data.length > 0) {
              recognizedContentId = nearbyData.data[0].content_id;
              console.log('🏛️ 가장 가까운 관광지:', nearbyData.data[0].title);
            }
          } catch (error) {
            console.error('관광지 조회 오류:', error);
          }
        }

        setTimeout(() => {
          stopGPSTracking();
          setIsAnalyzing(false);
          navigate(`/tourist-spot/${recognizedContentId}`, { state: { gpsData: currentGPS } });
        }, 2000);
      }

    } catch (error) {
      console.error('❌ 사진 촬영 및 분석 오류:', error);
      setIsAnalyzing(false);
      
      // 오류 발생 시 기본 경복궁 페이지로 이동
      setTimeout(() => {
        stopGPSTracking();
        navigate('/tourist-spot/126508', { state: { gpsData: currentGPS } });
      }, 1000);
    }
  };

  // 건물 정보에서 content_id 추출하는 헬퍼 함수
  const getContentIdFromBuilding = (building) => {
    if (building && building.content_id) {
      return building.content_id;
    }
    
    // 개별 건물별 고유 content_id 매핑
    const buildingContentIdMap = {
      // 경복궁 개별 건물들
      '흠경각': '2674159',      // 흠경각 고유 content_id
      '응지당': '2674160',      // 응지당 고유 content_id  
      '경성전': '2674161',      // 경성전 고유 content_id
      '강녕전': '2674162',      // 강녕전 고유 content_id
      '교태전': '2674163',      // 교태전 고유 content_id
      '사정전': '2674164',      // 사정전 고유 content_id
      '만춘전': '2674165',      // 만춘전 고유 content_id
      
      // 영어명도 매핑
      'Heumgyeonggak': '2674159',
      'Eungjidang': '2674160',
      'Gyeongseongjeon': '2674161',
      'Gangnyeongjeon': '2674162',
      'Gyotaejeon': '2674163',
      'Sajeongjeon': '2674164',
      'Manchunjeon': '2674165',
      
      // 기본 경복궁 건물들 (기존 매핑 유지)
      '경복궁': '126508',
      '근정전': '126508',
      '경회루': '126508'
    };
    
    // 건물 이름으로 매핑 시도
    if (building && building.name) {
      const contentId = buildingContentIdMap[building.name];
      if (contentId) {
        console.log(`🏛️ 개별 건물 매핑: ${building.name} → content_id: ${contentId}`);
        return contentId;
      }
    }
    
    // 매핑되지 않은 경우 기본 경복궁으로
    console.log(`🏛️ 기본 경복궁 매핑: ${building?.name || 'Unknown'} → content_id: 126508`);
    return '126508';
  };

  const handleCancel = () => {
    navigate('/main');
  };

  const handleRetake = async () => {
    console.log('🔄 재촬영 - 상태 초기화');
    
    setIsAnalyzing(false);
    setError(null);
    
    // MainPage GPS 데이터 다시 로드
    const savedGPS = localStorage.getItem('mainPageGPS');
    if (savedGPS) {
      const gpsData = JSON.parse(savedGPS);
      setCurrentGPS(gpsData);
      setIsInitialGPSComplete(true);
      setLocationStatus(''); // 상태 메시지 숨김
    }
    
    await startCamera();
  };

  return (
    <div style={{
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      backgroundColor: '#000',
      position: 'fixed',
      width: '100%',
      top: 0,
      left: 0
    }}>
      {/* Back Button - Top Left */}
      <button
        onClick={() => navigate('/main')}
        style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          zIndex: 1000,
          background: 'rgba(0, 0, 0, 0.5)',
          border: 'none',
          borderRadius: '50%',
          width: '40px',
          height: '40px',
          color: 'white',
          fontSize: '18px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 10px rgba(0,0,0,0.3)'
        }}
      >
        ←
      </button>

      {/* Camera View */}
      <div style={{
        flex: 1,
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {/* 로딩 상태 */}
        {isLoading && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: '#000',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            padding: '20px',
            textAlign: 'center'
          }}>
            <div style={{
              width: '50px',
              height: '50px',
              border: '3px solid #333',
              borderTop: '3px solid #fff',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              marginBottom: '20px'
            }}></div>
            <p>{t.preparingCamera}</p>
          </div>
        )}

        {/* 카메라 화면 */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: isLoading ? 'none' : 'block'
          }}
        />

        {/* 위치 상태 표시 */}
        {locationStatus && (
          <div style={{
            position: 'absolute',
            top: '20px',
            left: '20px',
            right: '20px',
            backgroundColor: 'rgba(0,0,0,0.7)',
            color: 'white',
            padding: '12px 16px',
            borderRadius: '8px',
            fontSize: '14px',
            textAlign: 'center',
            zIndex: 1000
          }}>
            {locationStatus}
            {currentHeading !== null && (
              <div style={{ fontSize: '12px', marginTop: '2px', opacity: 0.8 }}>
                {t.direction}: {Math.round(currentHeading)}° ({getCompassDirection(currentHeading)})
              </div>
            )}
          </div>
        )}

        {/* 분석 중 오버레이 */}
        {isAnalyzing && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.8)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            zIndex: 2000,
            overflow: 'hidden'
          }}>
            <div style={{
              width: '60px',
              height: '60px',
              border: '4px solid #333',
              borderTop: '4px solid #007AFF',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              marginBottom: '20px'
            }}></div>
            <p style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '8px' }}>
              🏛️ {t.recognizingHeritage}
            </p>
            <p style={{ fontSize: '14px', color: '#ccc' }}>
              {t.pleaseWait}
            </p>
          </div>
        )}

        <canvas
          ref={canvasRef}
          style={{ display: 'none' }}
        />
      </div>

      {/* Camera Controls Overlay */}
      <div style={{
        position: 'absolute',
        bottom: '30px', // 60px에서 30px로 변경하여 더 위로 올림
        left: 0,
        right: 0,
        background: 'linear-gradient(transparent, rgba(0,0,0,0.7))',
        color: 'white',
        paddingBottom: '20px' // 추가 여백
      }}>
        {/* Tip Message */}
        <div style={{
          textAlign: 'center',
          marginBottom: '20px',
          fontSize: '14px',
          opacity: 0.9,
          padding: '0 20px'
        }}>
          <span style={{ fontWeight: 'bold' }}>tip.</span> {!isInitialGPSComplete ? t.tipGpsMeasuring : isIOS ? t.tipIOS : isAndroid ? t.tipAndroid : t.tipDefault}
        </div>

        {/* Control Buttons */}
        <div style={{
          display: 'flex',
          position: 'relative',
          width: '100%',
          height: '70px',
          alignItems: 'center',
          justifyContent: 'center',
          paddingBottom: '10px' // 추가 여백
        }}>
          {/* Cancel Button */}
          <button
            onClick={handleCancel}
            style={{
              position: 'absolute',
              left: '20px',
              background: 'transparent',
              border: 'none',
              color: 'white',
              fontSize: '16px',
              cursor: 'pointer',
              padding: '10px',
              width: '50px',
              textAlign: 'center'
            }}
          >
            {t.cancel}
          </button>

          {/* Capture Button */}
          <button
            onClick={handleCapture}
            disabled={!isInitialGPSComplete}
            style={{
              position: 'absolute',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '70px',
              height: '70px',
              borderRadius: '50%',
              border: '4px solid white',
              backgroundColor: isInitialGPSComplete ? '#87CEEB' : '#ccc',
              cursor: isInitialGPSComplete ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '24px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
              opacity: isInitialGPSComplete ? 1 : 0.5
            }}
          >
            📸
          </button>

          {/* Retake Button */}
          <button
            onClick={handleRetake}
            style={{
              position: 'absolute',
              right: '20px',
              background: 'transparent',
              border: 'none',
              color: 'white',
              fontSize: '16px',
              cursor: 'pointer',
              padding: '10px 5px',
              width: '60px',
              textAlign: 'center',
              whiteSpace: 'nowrap'
            }}
          >
            {t.retake}
          </button>
        </div>
      </div>
    </div>
  );
}

export default CameraPage;