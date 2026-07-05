/* ==========================================
   중화반응 시뮬레이션 - script.js
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {
  
  // 1. 캔버스 및 기본 UI 요소 참조
  const canvas = document.getElementById('sim-canvas');
  const ctx = canvas.getContext('2d');
  
  // 사이드바 토글 관련
  const sidebar = document.getElementById('sidebar');
  const sidebarCloseBtn = document.getElementById('sidebar-close');
  const sidebarOpenBtn = document.getElementById('sidebar-open');
  
  // 테마 토글 관련
  const themeToggleBtn = document.getElementById('theme-toggle');
  const sunIcon = themeToggleBtn.querySelector('.sun-icon');
  const moonIcon = themeToggleBtn.querySelector('.moon-icon');
  
  // 반응 물질 제어 관련 (산, 염기 선택 박스)
  const acidTypeSelect = document.getElementById('acid-type');
  const baseTypeSelect = document.getElementById('base-type');
  
  // 제어 관련 (움직임 멈춤/재생, 초기화)
  const btnPlay = document.getElementById('btn-play');
  const btnReset = document.getElementById('btn-reset');
  
  // 플로팅 제어 관련 (사이드바 접힘 시 활성화)
  const floatingSimControls = document.getElementById('floating-sim-controls');
  const floatBtnPlay = document.getElementById('float-btn-play');
  const floatBtnReset = document.getElementById('float-btn-reset');
  const floatBtnDrawToggle = document.getElementById('float-btn-draw-toggle');
  const floatBtnEraser = document.getElementById('float-btn-eraser');
  const floatBtnClear = document.getElementById('float-btn-clear');
  const floatingDrawToolsRow = document.getElementById('floating-draw-tools-row');
  
  // 플로팅 정보 바
  const floatingInfoBar = document.getElementById('floating-info-bar');
  const floatSolutionStatus = document.getElementById('float-solution-status');
  const floatSolutionTemp = document.getElementById('float-solution-temp');
  
  // 캔버스 내 실시간 이온 비교 패널 및 배율/가시성 제어
  const canvasCountH = document.getElementById('canvas-count-H');
  const canvasCountOH = document.getElementById('canvas-count-OH');
  const compareResultBox = document.getElementById('compare-result');
  const canvasIonCompare = document.getElementById('canvas-ion-compare');
  const compareShowBtn = document.getElementById('compare-show-btn');
  const compareHideBtn = document.getElementById('compare-hide-btn');
  const compareScaleBtns = document.querySelectorAll('.btn-scale');
  
  // 드로잉 도구 관련
  const drawModeSwitch = document.getElementById('draw-mode-switch');
  const drawingToolsPanel = document.getElementById('drawing-tools-panel');
  const brushSizeInput = document.getElementById('brush-size');
  const brushSizeVal = document.getElementById('brush-size-val');
  const colorBtns = document.querySelectorAll('.color-btn');
  const btnEraser = document.getElementById('btn-eraser');
  const btnClearDrawings = document.getElementById('btn-clear-drawings');
  const canvasModeBadge = document.getElementById('canvas-mode-badge');
  const canvasDrawToggleBtn = document.getElementById('canvas-draw-toggle-btn');
  
  // 캔버스 조작 버튼
  const canvasZoomIn = document.getElementById('canvas-zoom-in');
  const canvasZoomOut = document.getElementById('canvas-zoom-out');
  const canvasReset = document.getElementById('canvas-reset');
  
  // 수용액 정보 갱신용 (캔버스 우상단 통합 대시보드로 이전 완료)
  const canvasSolutionStatus = document.getElementById('canvas-solution-status');
  const canvasIonGrid = document.getElementById('canvas-ion-grid');
  const neutralizationToggle = document.getElementById('neutralization-toggle');
  const waterVisibleToggle = document.getElementById('water-visible-toggle');
  const waterVisibleRow = document.getElementById('water-visible-row');
  const grabModeSwitch = document.getElementById('grab-mode-switch');
  const floatBtnGrab = document.getElementById('float-btn-grab');
  const spectatorToggle = document.getElementById('spectator-toggle');
  const spectatorHideToggle = document.getElementById('spectator-hide-toggle');
  const spectatorHideRow = document.getElementById('spectator-hide-row');
  const btnModeGrab = document.getElementById('btn-mode-grab');
  const btnModeDraw = document.getElementById('btn-mode-draw');
  const brushColorGroup = document.getElementById('brush-color-group');
  const brushSizeGroup = document.getElementById('brush-size-group');
  
  // 플로팅 필기 색상 선택기 관련
  const floatColorPalette = document.getElementById('float-color-palette');
  const floatColorBtns = document.querySelectorAll('.float-color-btn');

  /* ==========================================
     상태 관리 변수 (State Variables)
     ========================================== */
  let theme = 'dark';
  let lastTouchTime = 0; // prevent duplicate click/mouse events on touch devices (iPad)
  let currentAcid = 'HCl';
  let currentBase = 'NaOH';
  let isPlaying = true; // 움직임 멈춤/재생 제어용 (기본값: 움직임 활성 상태)
  let isNeutralizationActive = true; // 물 분자 생성 (중화 반응) 활성화 여부
  let isWaterVisible = true; // 물 분자 입자 렌더링 표시 여부 (false 시 결합 즉시 사라짐)
  
  // 캔버스 뷰 변환 (Pan & Zoom) - 사용자가 제시한 크기를 기본값으로 조율
  let zoom = 1.55;
  let offsetX = 0;
  let offsetY = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  
  // 멀티터치 핀치 줌 상태
  let initialTouchDist = 0;
  let initialZoom = 1.0;
  let touchCenter = { x: 0, y: 0 };
  
  // 드로잉 모드 상태
  let isDrawingMode = false;
  let isDrawing = false;
  let isEraserMode = false;
  let brushColor = 'auto'; // 'auto'이면 테마에 맞추어 자동 대비색
  let brushSize = 5;
  let drawings = []; // 월드 좌표계 기준의 드로잉 데이터 저장
  let currentPath = null;
  
  // 이온 직접 집기 도구 상태
  let isGrabMode = false;
  let grabbedIon = null; // 현재 마우스로 쥔 이온 객체
  
  // 구경꾼 이온 강조 여부 플래그
  let isSpectatorHighlighted = false;
  let isSpectatorHidden = false; // 구경꾼 이온 표시 안 함(숨기기) 여부 플래그
  
  // 물리 시뮬레이션 요소
  let ions = [];
  let waterDroplets = []; // 떨어지는 물방울 애니메이션
  let particles = []; // 중화반응 이펙트 파티클
  
  // 중화열 및 온도
  let currentTemp = 25.0;
  let targetTemp = 25.0;
  
  // 생성된 물 분자 개수 트래킹 (화면에는 안 그리고 통계에만 반영)
  let createdH2OCount = 0;
  
  // 스포이트 펌프 쥐기 애니메이션용 프레임
  let acidSqueeze = 0;
  let baseSqueeze = 0;
  
  // 수용액 비커 크기 및 충돌 바운더리 (월드 좌표계 기준) - 크기 상향 조정
  const beaker = {
    x: 0,            // 중심 X
    y: -90,          // 상단 Y (비커가 깊어짐에 따라 대칭 배치를 위해 위로 상향 조정)
    width: 528,      // 기존 440 -> 528 (20% 확장)
    height: 384,     // 기존 320 -> 384 (20% 확장)
    waterHeight: 288, // 기존 240 -> 288 (비례 확장)
    thick: 8
  };
  
  // 비커 경계 계산
  const getWaterBounds = () => {
    const left = beaker.x - beaker.width / 2 + beaker.thick;
    const right = beaker.x + beaker.width / 2 - beaker.thick;
    const bottom = beaker.y + beaker.height - beaker.thick - 10;
    const top = beaker.y + beaker.height - beaker.waterHeight;
    return { left, right, top, bottom };
  };

  /* ==========================================
     시나리오/단계별 이온 주입 구성
     ========================================== */
  // 각 용액 조합의 1~5단계 누적 주입 상태 정의
  const scenarios = {
    'HCl_NaOH': {
      1: { text: '비커에 물 분자(H₂O)만 있는 중성 수용액 상태입니다.', acid: 0, base: 0 },
      2: { text: '1가 산인 염산(HCl)을 1방울 넣었습니다. 수용액 속에 수소 이온(H⁺)과 염화 이온(Cl⁻)이 이온화되어 산성을 띱니다. 지시약(BTB) 색상은 노란색입니다.', acid: 1, base: 0 },
      3: { text: '1가 염기인 수산화 나트륨(NaOH)을 1방울 넣었습니다. 수소 이온(H⁺)과 수산화 이온(OH⁻)이 1:1로 반응하여 물(H₂O)을 생성(중화반응)하고 열이 발생합니다. 아직 남은 수소 이온이 있어 용액은 산성(노란색)입니다.', acid: 1, base: 1 },
      4: { text: '수산화 나트륨(NaOH)을 1방울 더 주입했습니다. 남은 수소 이온(H⁺)이 모두 반응하여 물이 되며 완전히 중화되었습니다. 이온수가 최소가 되는 중화점이며, 용액은 중성(초록색)이고 온도가 가장 높습니다.', acid: 1, base: 2 },
      5: { text: '수산화 나트륨(NaOH)을 과량(1방울 추가) 넣었습니다. 반응할 수소 이온이 없어 수산화 이온(OH⁻)이 그대로 용액에 존재하여 염기성을 띱니다. 지시약(BTB) 색상은 파란색입니다.', acid: 1, base: 3 }
    },
    'H2SO4_NaOH': {
      1: { text: '비커에 물 분자(H₂O)만 있는 중성 상태입니다.', acid: 0, base: 0 },
      2: { text: '2가 산인 황산(H₂SO₄)을 1방울 넣었습니다. 황산 이온(SO₄²⁻) 1개당 수소 이온(H⁺) 2개가 이온화되어 나옵니다. 용액은 강한 산성(노란색)을 띱니다.', acid: 1, base: 0 },
      3: { text: '1가 염기인 수산화 나트륨(NaOH)을 1방울 넣었습니다. 수산화 이온(OH⁻)이 들어와 수소 이온(H⁺) 일부와 중화반응을 합니다. 여전히 수소 이온이 과량이므로 용액은 산성(노란색)입니다.', acid: 1, base: 1 },
      4: { text: '수산화 나트륨(NaOH)을 1방울 더 넣었습니다. 수소 이온(H⁺)과 수산화 이온(OH⁻)의 양이 같아져 중화점에 도달했습니다. 용액은 중성(초록색)이 되며 중화열로 인해 온도가 상승합니다.', acid: 1, base: 2 },
      5: { text: '수산화 나트륨(NaOH)을 1방울 더 주입했습니다. 반응할 산이 없어 수산화 이온(OH⁻)이 잔류하며 용액은 염기성(파란색)으로 변합니다.', acid: 1, base: 3 }
    },
    'HCl_CaOH2': {
      1: { text: '비커에 물 분자(H₂O)만 있는 중성 상태입니다.', acid: 0, base: 0 },
      2: { text: '1가 산인 염산(HCl)을 2방울 넣었습니다. 수용액 속에 많은 수소 이온(H⁺)과 염화 이온(Cl⁻)이 이온화되어 있습니다. 용액은 산성(노란색)입니다.', acid: 2, base: 0 },
      3: { text: '2가 염기인 수산화 칼슘(Ca(OH)₂)을 1방울 주입했습니다. 칼슘 이온(Ca²⁺) 1개당 수산화 이온(OH⁻)이 2개 떨어져 수소 이온과 중화반응을 일으킵니다. 아직 용액은 산성(노란색)을 유지합니다.', acid: 2, base: 1 },
      4: { text: '수산화 칼슘(Ca(OH)₂)을 1방울 더 주입했습니다. 수산화 이온이 추가로 공급되어 남은 수소 이온과 완전히 반응하여 중화점에 이릅니다. 용액은 중성(초록색)이 됩니다.', acid: 2, base: 2 },
      5: { text: '수산화 칼슘(Ca(OH)₂)을 1방울 더 주입했습니다. 반응하지 못한 수산화 이온(OH⁻)과 칼슘 이온(Ca²⁺)이 늘어나 수용액은 염기성(파란색)을 띱니다.', acid: 2, base: 3 }
    }
  };

  /* ==========================================
     이온 클래스 정의 (Ion Class)
     ========================================== */
  class Ion {
    constructor(type, x, y, isBound = false) {
      this.type = type; // 'H', 'OH', 'Na', 'Cl', 'SO4', 'Ca', 'H2O'
      this.x = x;
      this.y = y;
      this.isBound = isBound; // 결합되어 H2O로 변환되었는지 여부
      
      // 이온 기본 속성 지정
      this.radius = 20; // 학생들이 잘 보도록 적절하게 (기존 25에서 축소)
      this.setProperties();
      
      // 속도 지정 (부드러운 브라운 운동풍 유영)
      const speedScale = isBound ? 0.3 : 1.2;
      const angle = Math.random() * Math.PI * 2;
      this.vx = Math.cos(angle) * speedScale;
      this.vy = Math.sin(angle) * speedScale;
      
      // H2O 결합 후 가라앉기 제어용
      this.settleY = 0; // 바닥 정착 위치
    }
    
    setProperties() {
      switch (this.type) {
        case 'H':
          this.label = 'H⁺';
          this.color = '#ff4d4d';
          this.charge = '+1';
          this.textColor = '#ffffff';
          break;
        case 'OH':
          this.label = 'OH⁻';
          this.color = '#1e90ff';
          this.charge = '-1';
          this.textColor = '#ffffff';
          break;
        case 'Na':
          this.label = 'Na⁺';
          this.color = '#34ace0';
          this.charge = '+1';
          this.textColor = '#ffffff';
          break;
        case 'Cl':
          this.label = 'Cl⁻';
          this.color = '#ffb142';
          this.charge = '-1';
          this.textColor = '#1e272e';
          break;
        case 'SO4':
          this.label = 'SO₄²⁻';
          this.color = '#ff7979';
          this.charge = '-2';
          this.textColor = '#ffffff';
          this.radius = 23;
          break;
        case 'Ca':
          this.label = 'Ca²⁺';
          this.color = '#706fd3';
          this.charge = '+2';
          this.textColor = '#ffffff';
          this.radius = 23;
          break;
        case 'NO3':
          this.label = 'NO₃⁻';
          this.color = '#ffa726';
          this.charge = '-1';
          this.textColor = '#1e272e';
          break;
        case 'CH3COO':
          this.label = 'CH₃COO⁻';
          this.color = '#95a5a6';
          this.charge = '-1';
          this.textColor = '#ffffff';
          this.radius = 22;
          break;
        case 'PO4':
          this.label = 'PO₄³⁻';
          this.color = '#8e44ad';
          this.charge = '-3';
          this.textColor = '#ffffff';
          this.radius = 25;
          break;
        case 'K':
          this.label = 'K⁺';
          this.color = '#45aaf2';
          this.charge = '+1';
          this.textColor = '#ffffff';
          break;
        case 'NH4':
          this.label = 'NH₄⁺';
          this.color = '#26de81';
          this.charge = '+1';
          this.textColor = '#1e272e';
          this.radius = 21;
          break;
        case 'Ba':
          this.label = 'Ba²⁺';
          this.color = '#fd9644';
          this.charge = '+2';
          this.textColor = '#ffffff';
          this.radius = 23;
          break;
        case 'H2O':
          this.label = 'H₂O';
          this.color = '#74b9ff';
          this.textColor = '#2c3e50';
          this.radius = 15;
          break;
      }
    }
    
    update() {
      const bounds = getWaterBounds();
      
      if (this.isBound) {
        // H2O 분자는 가라앉기 운동 적용
        // 바닥 근처 무작위 y좌표에 부드럽게 가라앉아 둥둥 떠있도록 함
        if (this.settleY === 0) {
          const depth = Math.random() * 40; // 바닥 위쪽으로 약간 범위 지정
          this.settleY = bounds.bottom - this.radius - depth;
        }
        
        // 가라앉는 시뮬레이션
        if (this.y < this.settleY) {
          this.y += 0.8; // 부드럽게 아래로 가라앉음
        } else {
          // 바닥 부근에서 미세하게 좌우 흔들림
          this.x += Math.sin(Date.now() * 0.002 + this.y) * 0.15;
          this.y = this.settleY + Math.cos(Date.now() * 0.003) * 2;
        }
        
        // 수평 벽 경계 충돌 처리
        if (this.x - this.radius < bounds.left) {
          this.x = bounds.left + this.radius;
        }
        if (this.x + this.radius > bounds.right) {
          this.x = bounds.right - this.radius;
        }
        return;
      }
      
      // 일반 이온은 액체 내부 유영 (Brownian Motion 시뮬레이션)
      // 아주 작은 임의의 힘을 매 프레임마다 더해줌
      this.vx += (Math.random() - 0.5) * 0.1;
      this.vy += (Math.random() - 0.5) * 0.1;
      
      // 최고 속도 제한
      const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
      const maxSpeed = 1.2;
      if (speed > maxSpeed) {
        this.vx = (this.vx / speed) * maxSpeed;
        this.vy = (this.vy / speed) * maxSpeed;
      }
      
      this.x += this.vx;
      this.y += this.vy;
      
      // 액체 경계(충돌 및 튕김) 처리
      // 좌측 벽
      if (this.x - this.radius < bounds.left) {
        this.x = bounds.left + this.radius;
        this.vx *= -1;
      }
      // 우측 벽
      if (this.x + this.radius > bounds.right) {
        this.x = bounds.right - this.radius;
        this.vx *= -1;
      }
      // 수면 (위)
      if (this.y - this.radius < bounds.top) {
        this.y = bounds.top + this.radius;
        this.vy *= -1;
      }
      // 바닥 (아래)
      if (this.y + this.radius > bounds.bottom) {
        this.y = bounds.bottom - this.radius;
        this.vy *= -1;
      }
    }
    
    draw(c) {
      c.save();
      
      if (this.type === 'H2O') {
        // H2O 분자는 더 세련되고 과학적인 공유결합 모형으로 렌더링
        // 중앙에 큰 O 원자, 양쪽에 결합 각도 104.5도로 작은 두 H 원자
        c.shadowBlur = 8;
        c.shadowColor = 'rgba(116, 185, 255, 0.4)';
        
        // O 원자 (산소, 중심)
        c.beginPath();
        c.arc(this.x, this.y, 16, 0, Math.PI * 2);
        c.fillStyle = theme === 'dark' ? '#3b7bb8' : '#74b9ff';
        c.fill();
        
        // H 원자 2개 (수소, 양옆 104.5도 결합)
        const angleOtoH = 104.5 * Math.PI / 180;
        const dist = 14; // 중심 간 거리
        
        const h1x = this.x + Math.cos(-angleOtoH/2 + Math.PI/2) * dist;
        const h1y = this.y + Math.sin(-angleOtoH/2 + Math.PI/2) * dist;
        const h2x = this.x + Math.cos(angleOtoH/2 + Math.PI/2) * dist;
        const h2y = this.y + Math.sin(angleOtoH/2 + Math.PI/2) * dist;
        
        c.fillStyle = '#ffffff';
        c.strokeStyle = theme === 'dark' ? '#3b7bb8' : '#74b9ff';
        c.lineWidth = 2;
        
        // 첫 번째 수소
        c.beginPath();
        c.arc(h1x, h1y, 7, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        
        // 두 번째 수소
        c.beginPath();
        c.arc(h2x, h2y, 7, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        
        // 분자 기호 텍스트
        c.fillStyle = '#2c3e50';
        c.font = 'bold 8px ' + getComputedStyle(document.body).fontFamily;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('H₂O', this.x, this.y);
      } else {
        // 일반 이온 그리기
        c.shadowBlur = 12;
        c.shadowColor = this.color;
        
        // 이온 원 그리기
        c.beginPath();
        c.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        c.fillStyle = this.color;
        c.fill();
        
        // 입체감을 위한 하이라이트 그라디언트 효과 적용
        const grad = c.createRadialGradient(
          this.x - this.radius/3, this.y - this.radius/3, this.radius/8,
          this.x, this.y, this.radius
        );
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
        grad.addColorStop(0.3, 'rgba(255, 255, 255, 0.05)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0.2)');
        
        c.beginPath();
        c.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        c.fillStyle = grad;
        c.fill();
        
        // 이온 테두리
        c.lineWidth = 2.5;
        c.strokeStyle = theme === 'dark' ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.15)';
        c.stroke();
        
        // 이온 텍스트 레이블
        c.shadowBlur = 0; // 텍스트엔 섀도우 제거해 가독성 확보
        c.fillStyle = this.textColor;
        c.font = 'bold 16px ' + getComputedStyle(document.body).fontFamily;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(this.label, this.x, this.y);
      }
      
      // [신규 요구사항] 구경꾼 이온 강조 표기가 활성화되었을 때 강조 고리 및 미니 뱃지 출력
      if (isSpectatorHighlighted && this.type !== 'H' && this.type !== 'OH' && this.type !== 'H2O') {
        c.save();
        c.strokeStyle = theme === 'dark' ? '#ffa502' : '#ff7f50';
        c.lineWidth = 2;
        c.setLineDash([4, 4]);
        c.beginPath();
        c.arc(this.x, this.y, this.radius + 6, 0, Math.PI * 2);
        c.stroke();
        
        c.fillStyle = theme === 'dark' ? 'rgba(255, 165, 2, 0.9)' : 'rgba(255, 127, 80, 0.9)';
        c.font = 'bold 9px ' + getComputedStyle(document.body).fontFamily;
        const text = '구경꾼';
        const txtWidth = c.measureText(text).width;
        const bx = this.x - txtWidth/2 - 4;
        const by = this.y - this.radius - 19;
        const bw = txtWidth + 8;
        const bh = 13;
        
        c.beginPath();
        if (c.roundRect) {
          c.roundRect(bx, by, bw, bh, 3);
        } else {
          c.rect(bx, by, bw, bh);
        }
        c.fill();
        
        c.fillStyle = '#ffffff';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(text, this.x, by + bh/2 + 0.5);
        c.restore();
      }
      
      c.restore();
    }
  }

  /* ==========================================
     물방울 및 파티클 시스템
     ========================================== */
  class Droplet {
    constructor(type, isAcid) {
      this.type = type; // 용액 내 들어있는 이온 목록 (예: ['H', 'Cl'])
      this.isAcid = isAcid; // 산인지 염기인지 구분
      this.x = isAcid ? beaker.x - 90 : beaker.x + 90; // 투입 튜브 관 구멍 위치
      this.y = beaker.y - 80; // 스포이트 끝 위치 (Y축 추가 하강 보정: beaker.y - 70 팁 끝 바로 아래)
      this.vy = 4.5; // 낙하 속도
      this.radius = 16;
      this.color = isAcid ? 'rgba(255, 71, 87, 0.8)' : 'rgba(30, 144, 255, 0.8)';
    }
    
    update() {
      this.y += this.vy;
      const bounds = getWaterBounds();
      
      // 비커 용액 수면에 닿으면 터짐
      if (this.y >= bounds.top) {
        // 수용액에 물방울 터지는 파티클 생성
        createSplashParticles(this.x, bounds.top, this.isAcid);
        
        // 물방울 안에 포함된 이온들을 수용액 내부로 주입
        this.type.forEach(ionType => {
          // 물방울이 터지는 위치 주변에 살짝 퍼뜨려서 생성
          const rx = this.x + (Math.random() - 0.5) * 30;
          const ry = bounds.top + 20 + Math.random() * 20;
          ions.push(new Ion(ionType, rx, ry));
        });
        
        // 중화 반응 확인
        triggerReactionDetection();
        
        return false; // 활성 리스트에서 제거
      }
      return true; // 계속 낙하
    }
    
    draw(c) {
      c.save();
      c.beginPath();
      // 물방울 모양 (Drop Shape)
      c.moveTo(this.x, this.y - this.radius);
      c.quadraticCurveTo(this.x + this.radius, this.y + this.radius/2, this.x, this.y + this.radius);
      c.quadraticCurveTo(this.x - this.radius, this.y + this.radius/2, this.x, this.y - this.radius);
      c.closePath();
      c.fillStyle = this.color;
      c.fill();
      
      // 내부 이온 미니어처 텍스트를 물방울 안에 귀엽게 렌더링
      c.fillStyle = '#ffffff';
      c.font = 'bold 9px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      let label = '';
      if (this.isAcid) {
        if (currentAcid === 'HCl') label = 'H⁺/Cl⁻';
        else if (currentAcid === 'HNO3') label = 'H⁺/NO₃⁻';
        else if (currentAcid === 'CH3COOH') label = 'H⁺/Ac⁻';
        else if (currentAcid === 'H2SO4') label = '2H⁺/SO₄²⁻';
        else if (currentAcid === 'H3PO4') label = '3H⁺/PO₄³⁻';
      } else {
        if (currentBase === 'NaOH') label = 'Na⁺/OH⁻';
        else if (currentBase === 'KOH') label = 'K⁺/OH⁻';
        else if (currentBase === 'NH4OH') label = 'NH₄⁺/OH⁻';
        else if (currentBase === 'CaOH2') label = 'Ca²⁺/2OH⁻';
        else if (currentBase === 'BaOH2') label = 'Ba²⁺/2OH⁻';
      }
      c.fillText(label, this.x, this.y + this.radius/4);
      c.restore();
    }
  }

  // 중화 반응 효과 파티클
  class Particle {
    constructor(x, y, color) {
      this.x = x;
      this.y = y;
      this.color = color;
      this.radius = Math.random() * 5 + 3;
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 3 + 1;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;
      this.alpha = 1.0;
      this.decay = Math.random() * 0.03 + 0.02;
    }
    
    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.vy += 0.05; // 중력 영향
      this.alpha -= this.decay;
      return this.alpha > 0;
    }
    
    draw(c) {
      c.save();
      c.globalAlpha = this.alpha;
      c.beginPath();
      c.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      c.fillStyle = this.color;
      c.shadowBlur = 10;
      c.shadowColor = this.color;
      c.fill();
      c.restore();
    }
  }

  const createSplashParticles = (x, y, isAcid) => {
    const color = isAcid ? '#ff6b81' : '#54a0ff';
    for (let i = 0; i < 12; i++) {
      particles.push(new Particle(x, y, color));
    }
  };

  const createNeutralizationParticles = (x, y) => {
    // 중화반응 시 화려하게 튀는 에너지(열) 파티클들
    const colors = ['#ffeaa7', '#ff7675', '#fdcb6e', '#ff7979'];
    for (let i = 0; i < 20; i++) {
      const color = colors[Math.floor(Math.random() * colors.length)];
      particles.push(new Particle(x, y, color));
    }
  };

  /* ==========================================
     중화반응 핵심 화학 결합 로직
     ========================================== */
  const triggerReactionDetection = () => {
    if (!isNeutralizationActive) return; // 물 분자 생성 스위치가 꺼진 상태라면 반응(결합 및 소멸)을 가동하지 않음
    
    let reacted = false;
    
    // 이중 루프로 H+와 OH- 매칭 및 충돌 감지
    for (let i = 0; i < ions.length; i++) {
      const ionA = ions[i];
      if (ionA.type !== 'H' || ionA.isBound) continue;
      
      for (let j = 0; j < ions.length; j++) {
        const ionB = ions[j];
        if (ionB.type !== 'OH' || ionB.isBound) continue;
        
        // 두 이온 간의 거리 계산
        const dx = ionA.x - ionB.x;
        const dy = ionA.y - ionB.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        // 결합 임계값 (두 이온이 근접했을 때)
        const reactDist = ionA.radius + ionB.radius + 15;
        
        if (dist < reactDist) {
          // 중화 반응 진행!
          const midX = (ionA.x + ionB.x) / 2;
          const midY = (ionA.y + ionB.y) / 2;
          
          // 화려한 열(에너지) 발생 이펙트 파티클 생성
          createNeutralizationParticles(midX, midY);
          
          // H+와 OH- 이온 삭제 후, 결합된 물 분자(H2O) 객체를 추가하여 시각화
          const maxIdx = Math.max(i, j);
          const minIdx = Math.min(i, j);
          ions.splice(maxIdx, 1);
          ions.splice(minIdx, 1);
          
          if (isWaterVisible) {
            const waterIon = new Ion('H2O', midX, midY);
            ions.push(waterIon);
          }
          
          createdH2OCount++; // 생성 수 1 증가
          reacted = true;
          
          // 중화열 발생에 따른 온도 상승 시각화
          targetTemp += 2.5; 
          
          break; // 한 번에 하나씩 결합하고 다음 프레임에 나머지 결합
        }
      }
      if (reacted) break;
    }
    
    // 상태 분석 및 UI 갱신
    updateSolutionStats();
  };

  // 수용액 상태 분석 (산성, 중성, 염기성 판정 및 온도, 이온수) - 우측 상단 통합 대시보드로 통합 적용
  const updateSolutionStats = () => {
    // 모든 이온들을 0개로 초기화하여 카운팅
    let count = {
      H: 0, OH: 0, Na: 0, Cl: 0, SO4: 0, Ca: 0,
      NO3: 0, CH3COO: 0, PO4: 0, K: 0, NH4: 0, Ba: 0
    };
    
    ions.forEach(ion => {
      if (count[ion.type] !== undefined) {
        count[ion.type]++;
      }
    });
    
    // 이온 데이터 메타정보 정의
    const ionMetadata = {
      H: { label: 'H⁺', class: 'ion-h' },
      OH: { label: 'OH⁻', class: 'ion-oh' },
      Na: { label: 'Na⁺', class: 'ion-na' },
      Cl: { label: 'Cl⁻', class: 'ion-cl' },
      SO4: { label: 'SO₄²⁻', class: 'ion-so4' },
      Ca: { label: 'Ca²⁺', class: 'ion-ca' },
      NO3: { label: 'NO₃⁻', class: 'ion-no3' },
      CH3COO: { label: 'CH₃COO⁻', class: 'ion-ch3coo' },
      PO4: { label: 'PO₄³⁻', class: 'ion-po4' },
      K: { label: 'K⁺', class: 'ion-k' },
      NH4: { label: 'NH₄⁺', class: 'ion-nh4' },
      Ba: { label: 'Ba²⁺', class: 'ion-ba' },
      H2O: { label: 'H₂O', class: 'ion-h2o' }
    };
    
    // 캔버스 우상단 실시간 이온 목록 그리드 동적 주입
    if (canvasIonGrid) {
      canvasIonGrid.innerHTML = '';
      
      // 존재하는 이온만 동적 노출
      Object.keys(count).forEach(key => {
        const val = count[key];
        if (val > 0) {
          const meta = ionMetadata[key] || { label: key, class: 'ion-generic' };
          const statDiv = document.createElement('div');
          statDiv.className = 'ion-stat';
          statDiv.setAttribute('data-ion', key);
          statDiv.innerHTML = `
            <span class="ion-tag ${meta.class}">${meta.label}</span>
            <span class="count">${val}</span>개
          `;
          canvasIonGrid.appendChild(statDiv);
        }
      });
      
      // H2O 물 분자 카드 노출
      if (createdH2OCount > 0) {
        const statDiv = document.createElement('div');
        statDiv.className = 'ion-stat';
        statDiv.setAttribute('data-ion', 'H2O');
        statDiv.innerHTML = `
          <span class="ion-tag ion-h2o">H₂O</span>
          <span class="count">${createdH2OCount}</span>개
        `;
        statDiv.style.gridColumn = 'span 2';
        canvasIonGrid.appendChild(statDiv);
      }
    }
    
    // 캔버스 내 실시간 비교 판넬 수치 갱신
    if (canvasCountH) canvasCountH.textContent = count.H;
    if (canvasCountOH) canvasCountOH.textContent = count.OH;
    
    // 이온 대소 비교 및 가시적 텍스트 출력
    if (compareResultBox) {
      if (count.H > count.OH) {
        compareResultBox.textContent = "수소 이온(H⁺)이 더 많습니다. (산성)";
        compareResultBox.className = "compare-result-box compare-acid";
      } else if (count.H < count.OH) {
        compareResultBox.textContent = "수산화 이온(OH⁻)이 더 많습니다. (염기성)";
        compareResultBox.className = "compare-result-box compare-base";
      } else {
        compareResultBox.textContent = "수소 이온과 수산화 이온 수가 같습니다. (중성)";
        compareResultBox.className = "compare-result-box compare-neutral";
      }
    }
    
    // 용액 액성 상태 계산
    let statusText = '중성';
    let statusClass = 'status-neutral';
    
    if (count.H > count.OH) {
      statusText = '산성';
      statusClass = 'status-acid';
    } else if (count.H < count.OH) {
      statusText = '염기성';
      statusClass = 'status-base';
    }
    
    // 지시약 색 갱신 (통합 뱃지)
    if (canvasSolutionStatus) {
      canvasSolutionStatus.textContent = statusText;
      canvasSolutionStatus.className = `status-badge ${statusClass}`;
    }
    
    if (floatSolutionStatus) {
      floatSolutionStatus.textContent = statusText;
      floatSolutionStatus.className = `status-badge ${statusClass}`;
    }
  };

  /* ==========================================
     산 / 염기 주입 액션
     ========================================== */
  const injectAcid = () => {
    let dropIons = [];
    if (currentAcid === 'HCl') {
      dropIons = ['H', 'Cl'];
    } else if (currentAcid === 'HNO3') {
      dropIons = ['H', 'NO3'];
    } else if (currentAcid === 'CH3COOH') {
      dropIons = ['H', 'CH3COO'];
    } else if (currentAcid === 'H2SO4') {
      // 2가 산: H+ 2개, SO4^2- 1개 주입
      dropIons = ['H', 'H', 'SO4'];
    } else if (currentAcid === 'H3PO4') {
      // 3가 산: H+ 3개, PO4^3- 1개 주입
      dropIons = ['H', 'H', 'H', 'PO4'];
    }
    waterDroplets.push(new Droplet(dropIons, true));
  };
  
  const injectBase = () => {
    let dropIons = [];
    if (currentBase === 'NaOH') {
      dropIons = ['Na', 'OH'];
    } else if (currentBase === 'KOH') {
      dropIons = ['K', 'OH'];
    } else if (currentBase === 'NH4OH') {
      dropIons = ['NH4', 'OH'];
    } else if (currentBase === 'CaOH2') {
      // 2가 염기: Ca^2+ 1개, OH- 2개 주입
      dropIons = ['Ca', 'OH', 'OH'];
    } else if (currentBase === 'BaOH2') {
      // 2가 염기: Ba^2+ 1개, OH- 2개 주입
      dropIons = ['Ba', 'OH', 'OH'];
    }
    waterDroplets.push(new Droplet(dropIons, false));
  };

  // 산/염기 선택 변경 리스너 연동 (변경 시 자동으로 비커 초기화)
  acidTypeSelect.addEventListener('change', (e) => {
    currentAcid = e.target.value;
    handleReset();
  });

  baseTypeSelect.addEventListener('change', (e) => {
    currentBase = e.target.value;
    handleReset();
  });

  /* ==========================================
     비커 비우기 및 분자 움직임 제어
     ========================================== */
  const handleReset = () => {
    ions = [];
    waterDroplets = [];
    particles = [];
    createdH2OCount = 0;
    targetTemp = 25.0;
    currentTemp = 25.0;
    // 온도 텍스트 갱신부 제거
    updateSolutionStats();
  };

  // 분자 움직임 일시정지 / 실행 토글
  const togglePlay = () => {
    isPlaying = !isPlaying;
    updatePlayButtonUI();
  };
  
  const updatePlayButtonUI = () => {
    const playIcons = document.querySelectorAll('.play-icon');
    const pauseIcons = document.querySelectorAll('.pause-icon');
    const btnTexts = document.querySelectorAll('.btn-play .btn-text, #btn-play .btn-text, #float-btn-play .btn-text');
    
    if (isPlaying) {
      playIcons.forEach(i => i.style.display = 'none');
      pauseIcons.forEach(i => i.style.display = 'block');
      btnTexts.forEach(t => t.textContent = '움직임 멈춤');
    } else {
      playIcons.forEach(i => i.style.display = 'block');
      pauseIcons.forEach(i => i.style.display = 'none');
      btnTexts.forEach(t => t.textContent = '움직임 실행');
    }
  };

  // 이벤트 리스너 바인딩 (이전/다음 단계 제거, 실행/멈춤 및 초기화 연동)
  btnReset.addEventListener('click', handleReset);
  btnPlay.addEventListener('click', togglePlay);
  
  floatBtnReset.addEventListener('click', handleReset);
  floatBtnPlay.addEventListener('click', togglePlay);



  /* ==========================================
     드로잉(필기) 시스템 구현
     ========================================== */
  // 펜 기본 색상 자동 대비색 가져오기
  const getAutoColor = () => {
    return theme === 'dark' ? '#ffffff' : '#1e272e';
  };
  
  const updateDrawingToolsState = () => {
    if (isDrawingMode) {
      isGrabMode = false;
      grabModeSwitch.checked = false;
      updateGrabState();
      
      if (brushColorGroup) {
        brushColorGroup.style.opacity = '1';
        brushColorGroup.style.pointerEvents = 'auto';
      }
      if (brushSizeGroup) {
        brushSizeGroup.style.opacity = '1';
        brushSizeGroup.style.pointerEvents = 'auto';
      }
      
      canvasModeBadge.className = 'mode-badge drawing';
      canvasModeBadge.querySelector('.badge-text').textContent = '필기 모드';
      canvasDrawToggleBtn.classList.add('active');
      canvasDrawToggleBtn.style.backgroundColor = 'var(--acid-color)';
      canvasDrawToggleBtn.style.color = '#ffffff';
      drawModeSwitch.checked = true;
      
      floatBtnDrawToggle.classList.add('active');
      floatBtnDrawToggle.style.backgroundColor = 'var(--acid-color)';
      floatBtnDrawToggle.style.color = '#ffffff';
      floatColorPalette.style.display = 'flex';
      floatBtnEraser.style.display = 'flex';
      
      floatColorBtns.forEach(btn => {
        const isCurrent = btn.getAttribute('data-color') === brushColor;
        btn.classList.toggle('active', isCurrent);
        if (isCurrent) {
          btn.style.boxShadow = '0 0 0 2.5px var(--acid-color)';
        } else {
          btn.style.boxShadow = 'none';
        }
      });
      
      if (btnModeDraw) btnModeDraw.classList.add('active');
    } else {
      if (brushColorGroup) {
        brushColorGroup.style.opacity = '0.5';
        brushColorGroup.style.pointerEvents = 'none';
      }
      if (brushSizeGroup) {
        brushSizeGroup.style.opacity = '0.5';
        brushSizeGroup.style.pointerEvents = 'none';
      }
      
      canvasModeBadge.className = 'mode-badge';
      canvasModeBadge.querySelector('.badge-text').textContent = '관찰/이동 모드';
      canvasDrawToggleBtn.classList.remove('active');
      canvasDrawToggleBtn.style.backgroundColor = 'var(--bg-secondary)';
      canvasDrawToggleBtn.style.color = 'var(--text-primary)';
      drawModeSwitch.checked = false;
      
      floatBtnDrawToggle.classList.remove('active');
      floatBtnDrawToggle.style.backgroundColor = 'var(--bg-secondary)';
      floatBtnDrawToggle.style.color = 'var(--text-primary)';
      floatColorPalette.style.display = 'none';
      
      // 지우개 모드는 필기 해제 시 자동 끄지 않고 유지하도록 개선하여 관찰모드 지우개 조작 지원
      if (!isEraserMode) {
        floatBtnEraser.style.display = 'none';
      }
      
      if (btnModeDraw) btnModeDraw.classList.remove('active');
    }
    
    // 필기 도구 세부 제어 행 (draw-row)의 표시 여부 토글
    const showDrawRow = isDrawingMode || isEraserMode;
    if (floatingDrawToolsRow) {
      floatingDrawToolsRow.style.display = showDrawRow ? 'flex' : 'none';
    }
    
    updateClearButtonsState();
  };

  // 모든 필기 지우기 버튼 개별 활성화 상태 갱신 함수
  const updateClearButtonsState = () => {
    const hasDrawings = drawings.length > 0;
    
    if (btnClearDrawings) {
      if (hasDrawings) {
        btnClearDrawings.style.opacity = '1';
        btnClearDrawings.style.pointerEvents = 'auto';
        btnClearDrawings.disabled = false;
      } else {
        btnClearDrawings.style.opacity = '0.5';
        btnClearDrawings.style.pointerEvents = 'none';
        btnClearDrawings.disabled = true;
      }
    }
    
    if (floatBtnClear) {
      if (hasDrawings) {
        floatBtnClear.style.display = 'flex';
        floatBtnClear.style.opacity = '1';
        floatBtnClear.style.pointerEvents = 'auto';
      } else {
        floatBtnClear.style.display = 'none';
      }
    }
  };

  // 이온 직접 집기 제어용 UI 상태 갱신 함수
  const updateGrabState = () => {
    if (floatBtnGrab) floatBtnGrab.classList.toggle('active', isGrabMode);
    if (isGrabMode) {
      if (floatBtnGrab) {
        floatBtnGrab.style.backgroundColor = 'var(--status-base)'; // 시원한 블루계열 테마
        floatBtnGrab.style.color = '#ffffff';
      }
      
      // 집기 모드가 활성화되면 칠판 그리기(필기) 모드는 자동으로 종료
      isDrawingMode = false;
      updateDrawingToolsState();
      
      canvasModeBadge.className = 'mode-badge';
      canvasModeBadge.querySelector('.badge-text').textContent = '이온 직접 집기';
      if (btnModeGrab) btnModeGrab.classList.add('active');
    } else {
      if (floatBtnGrab) {
        floatBtnGrab.style.backgroundColor = 'var(--bg-secondary)';
        floatBtnGrab.style.color = 'var(--text-primary)';
      }
      grabbedIon = null;
      
      if (!isDrawingMode) {
        canvasModeBadge.className = 'mode-badge';
        canvasModeBadge.querySelector('.badge-text').textContent = '관찰/이동 모드';
      }
      if (btnModeGrab) btnModeGrab.classList.remove('active');
    }
  };

  // 이온 직접 집기 스위치 연동
  grabModeSwitch.addEventListener('change', (e) => {
    isGrabMode = e.target.checked;
    updateGrabState();
  });

  // [신규 요구사항] 세그먼트 모드 버튼 클릭 이벤트 연동
  if (btnModeGrab) {
    btnModeGrab.addEventListener('click', () => {
      isGrabMode = !isGrabMode;
      grabModeSwitch.checked = isGrabMode;
      updateGrabState();
    });
  }

  if (btnModeDraw) {
    btnModeDraw.addEventListener('click', () => {
      isDrawingMode = !isDrawingMode;
      drawModeSwitch.checked = isDrawingMode;
      if (isDrawingMode && typeof closeSidebar === 'function') {
        closeSidebar();
      }
      updateDrawingToolsState();
    });
  }

  // 플로팅 이온 집기 클릭 연동
  if (floatBtnGrab) {
    floatBtnGrab.addEventListener('click', () => {
      isGrabMode = !isGrabMode;
      grabModeSwitch.checked = isGrabMode;
      updateGrabState();
    });
  }

  // 구경꾼 이온 강조 토글 스위치 연동 (숨기기와 상호 배타적 동작)
  spectatorToggle.addEventListener('change', (e) => {
    isSpectatorHighlighted = e.target.checked;
    if (isSpectatorHighlighted) {
      isSpectatorHidden = false;
      spectatorHideToggle.checked = false;
    }
  });

  // 구경꾼 이온 숨기기 토글 스위치 연동 (강조와 상호 배타적 동작)
  spectatorHideToggle.addEventListener('change', (e) => {
    isSpectatorHidden = e.target.checked;
    if (isSpectatorHidden) {
      isSpectatorHighlighted = false;
      spectatorToggle.checked = false;
    }
  });
  drawModeSwitch.addEventListener('change', (e) => {
    isDrawingMode = e.target.checked;
    if (isDrawingMode && typeof closeSidebar === 'function') {
      closeSidebar();
    }
    updateDrawingToolsState();
  });
  
  canvasDrawToggleBtn.addEventListener('click', () => {
    isDrawingMode = !isDrawingMode;
    if (isDrawingMode && typeof closeSidebar === 'function') {
      closeSidebar();
    }
    updateDrawingToolsState();
  });

  // 브러시 크기 변경
  brushSizeInput.addEventListener('input', (e) => {
    brushSize = parseInt(e.target.value);
    brushSizeVal.textContent = brushSize;
  });

  // 색상 팔레트 선택 (사이드바 메뉴 내)
  colorBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      colorBtns.forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      brushColor = e.target.getAttribute('data-color');
      
      // 색상 변경 시 지우개 모드 자동 해제
      isEraserMode = false;
      btnEraser.classList.remove('active');
      floatBtnEraser.classList.remove('active');
      floatBtnEraser.style.backgroundColor = 'var(--bg-secondary)';
      floatBtnEraser.style.color = 'var(--text-primary)';
      
      updateDrawingToolsState(); // 플로팅 동기화
    });
  });

  // 플로팅 필기 색상 선택기 단추 클릭 바인딩
  floatColorBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const targetColor = e.currentTarget.getAttribute('data-color');
      
      // 사이드바 컬러 단추 동기화
      colorBtns.forEach(b => {
        const isMatch = b.getAttribute('data-color') === targetColor;
        b.classList.toggle('active', isMatch);
      });
      
      brushColor = targetColor;
      
      // 색상 변경 시 지우개 모드 자동 해제
      isEraserMode = false;
      btnEraser.classList.remove('active');
      floatBtnEraser.classList.remove('active');
      floatBtnEraser.style.backgroundColor = 'var(--bg-secondary)';
      floatBtnEraser.style.color = 'var(--text-primary)';
      
      updateDrawingToolsState();
    });
  });

  // 지우개 모드 토글 (사이드바 지우개와 하단 플로팅 지우개 공동 연동)
  const toggleEraserMode = () => {
    isEraserMode = !isEraserMode;
    
    if (isEraserMode) {
      isDrawingMode = true;
      if (drawModeSwitch) drawModeSwitch.checked = true;
    }
    
    btnEraser.classList.toggle('active', isEraserMode);
    floatBtnEraser.classList.toggle('active', isEraserMode);
    if (isEraserMode) {
      floatBtnEraser.style.backgroundColor = 'var(--acid-color)';
      floatBtnEraser.style.color = '#ffffff';
    } else {
      floatBtnEraser.style.backgroundColor = 'var(--bg-secondary)';
      floatBtnEraser.style.color = 'var(--text-primary)';
    }
    updateDrawingToolsState();
  };

  btnEraser.addEventListener('click', toggleEraserMode);
  floatBtnEraser.addEventListener('click', toggleEraserMode);

  // 전체 지우기 (사이드바 지우기 및 플로팅 지우기 연동)
  const clearAllDrawings = () => {
    drawings = [];
    updateClearButtonsState();
  };

  btnClearDrawings.addEventListener('click', clearAllDrawings);
  floatBtnClear.addEventListener('click', clearAllDrawings);

  // 플로팅 필기 토글 버튼 이벤트 연동
  floatBtnDrawToggle.addEventListener('click', () => {
    isDrawingMode = !isDrawingMode;
    updateDrawingToolsState();
  });

  // 수용액 상태 분석 대시보드 배율 버튼 클릭 리스너 연동
  compareScaleBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      compareScaleBtns.forEach(b => b.classList.remove('active'));
      e.currentTarget.classList.add('active');
      const scaleVal = e.currentTarget.getAttribute('data-scale');
      canvasIonCompare.style.setProperty('--compare-scale', scaleVal);
    });
  });

  // 대시보드 감추기 리스너
  compareHideBtn.addEventListener('click', () => {
    canvasIonCompare.style.opacity = '0';
    canvasIonCompare.style.pointerEvents = 'none';
    
    const activeBtn = document.querySelector('.btn-scale.active');
    const scaleVal = activeBtn ? parseFloat(activeBtn.getAttribute('data-scale')) : 1.0;
    canvasIonCompare.style.transform = `scale(${scaleVal * 0.5})`;
    
    setTimeout(() => {
      canvasIonCompare.style.display = 'none';
      compareShowBtn.style.display = 'flex';
      compareShowBtn.style.opacity = '1';
      compareShowBtn.style.transform = 'scale(1)';
    }, 220);
  });

  // 대시보드 다시 보이기 리스너
  compareShowBtn.addEventListener('click', () => {
    compareShowBtn.style.opacity = '0';
    compareShowBtn.style.transform = 'scale(0.8)';
    
    setTimeout(() => {
      compareShowBtn.style.display = 'none';
      canvasIonCompare.style.display = 'flex';
      
      canvasIonCompare.getBoundingClientRect();
      
      canvasIonCompare.style.opacity = '1';
      canvasIonCompare.style.pointerEvents = 'auto';
      canvasIonCompare.style.transform = ''; // 인라인 transform을 해제하여 CSS 변수 선언이 우선 작용하도록 처리
      
      const activeBtn = document.querySelector('.btn-scale.active');
      const scaleVal = activeBtn ? activeBtn.getAttribute('data-scale') : '1.0';
      canvasIonCompare.style.setProperty('--compare-scale', scaleVal);
    }, 150);
  });

  // 물 분자 생성 및 표시 하위 제어 UI 갱신 함수
  const updateNeutralizationControlsUI = () => {
    if (isNeutralizationActive) {
      waterVisibleRow.style.opacity = '1';
      waterVisibleRow.style.pointerEvents = 'auto';
    } else {
      waterVisibleRow.style.opacity = '0.5';
      waterVisibleRow.style.pointerEvents = 'none';
    }
  };

  // 물 분자 생성 활성화 토글 리스너 연동
  neutralizationToggle.addEventListener('change', (e) => {
    isNeutralizationActive = e.target.checked;
    updateNeutralizationControlsUI();
    if (isNeutralizationActive) {
      // 켜는 순간 즉각 중화 반응 결합을 가동시켜 떠다니던 H+와 OH- 결합 유도
      triggerReactionDetection();
    }
  });

  // 물 분자 렌더링 표시 여부 토글 리스너 연동
  waterVisibleToggle.addEventListener('change', (e) => {
    isWaterVisible = e.target.checked;
    if (!isWaterVisible) {
      // 끄는 순간 이미 생성되어 유영하던 H2O 물 분자 입자들을 즉각 캔버스(ions)에서 일괄 제거
      ions = ions.filter(ion => ion.type !== 'H2O');
    }
  });

  /* ==========================================
     좌표 변환 함수 (Screen <=> World)
     ========================================== */
  const screenToWorld = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    
    // 캔버스의 논리적 CSS 픽셀 크기 기준 중심 계산
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const worldX = (x - centerX - offsetX) / zoom;
    const worldY = (y - centerY - offsetY) / zoom;
    
    return { x: worldX, y: worldY };
  };

  /* ==========================================
     선과 점 사이의 최단 거리 계산 (지우개 충돌용)
     ========================================== */
  const getDistanceToSegment = (p, v, w) => {
    // p: 지우개 점, v-w: 선 세그먼트
    const l2 = (v.x - w.x) * (v.x - w.x) + (v.y - w.y) * (v.y - w.y);
    if (l2 === 0) return Math.sqrt((p.x - v.x) * (p.x - v.x) + (p.y - v.y) * (p.y - v.y));
    
    let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
    t = Math.max(0, Math.min(1, t));
    
    const projection = {
      x: v.x + t * (w.x - v.x),
      y: v.y + t * (w.y - v.y)
    };
    
    return Math.sqrt((p.x - projection.x) * (p.x - projection.x) + (p.y - projection.y) * (p.y - projection.y));
  };

  const checkEraserCollision = (worldPoint) => {
    const eraserRadius = 15;
    
    // 지우개와 충돌한 선은 통째로 삭제
    drawings = drawings.filter(drawing => {
      const points = drawing.points;
      for (let i = 0; i < points.length - 1; i++) {
        const dist = getDistanceToSegment(worldPoint, points[i], points[i+1]);
        if (dist <= eraserRadius) {
          return false; // 필터링하여 제거
        }
      }
      return true; // 충돌하지 않음
    });
  };

  /* ==========================================
     마우스 & 터치 이벤트 핸들러 (인터랙션)
     ========================================== */
  
  // 마우스/터치 다운 공통
  const handleStart = (clientX, clientY, isSecondary = false) => {
    const worldPos = screenToWorld(clientX, clientY);
    
    // 화면 상의 스포이트(피펫) 클릭/터치 가로채기 감지 (좌클릭 및 1포인트 터치만 해당)
    if (!isSecondary) {
      // 산 스포이트 충돌 영역 (스포이트 Y 추가 하강 대응: beaker.y - 70 기준)
      const acidLeft = beaker.x - 90 - 25;
      const acidRight = beaker.x - 90 + 25;
      const acidTop = beaker.y - 70 - 105; // 고무 벌브 맨 위
      const acidBottom = beaker.y - 70 + 5;   // 팁 하단 끝
      
      // 염기 스포이트 충돌 영역
      const baseLeft = beaker.x + 90 - 25;
      const baseRight = beaker.x + 90 + 25;
      const baseTop = beaker.y - 70 - 105;
      const baseBottom = beaker.y - 70 + 5;
      
      if (worldPos.x >= acidLeft && worldPos.x <= acidRight && worldPos.y >= acidTop && worldPos.y <= acidBottom) {
        injectAcid();
        acidSqueeze = 12; // 고무 벌브 압축 지속 프레임 설정
        return; // 드로잉이나 화면 이동 드래그 가동 차단
      }
      
      if (worldPos.x >= baseLeft && worldPos.x <= baseRight && worldPos.y >= baseTop && worldPos.y <= baseBottom) {
        injectBase();
        baseSqueeze = 12;
        return;
      }
    }
    
    if (isGrabMode && !isSecondary) {
      let closestIon = null;
      let minDist = 35;
      
      ions.forEach(ion => {
        if (isSpectatorHidden && ion.type !== 'H' && ion.type !== 'OH' && ion.type !== 'H2O') {
          return;
        }
        const dx = worldPos.x - ion.x;
        const dy = worldPos.y - ion.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < minDist) {
          minDist = dist;
          closestIon = ion;
        }
      });
      
      if (closestIon) {
        grabbedIon = closestIon;
        grabbedIon.vx = 0;
        grabbedIon.vy = 0;
      }
    } else if (isDrawingMode && !isSecondary) {
      if (isEraserMode) {
        isDrawing = true; // 지우개 작동 진행 상태 활성화
        checkEraserCollision(worldPos);
      } else {
        isDrawing = true;
        currentPath = {
          color: brushColor === 'auto' ? getAutoColor() : brushColor,
          width: brushSize,
          points: [worldPos]
        };
      }
    } else {
      // Pan/Drag 모드
      isDragging = true;
      dragStartX = clientX - offsetX;
      dragStartY = clientY - offsetY;
    }
  };
  
  // 마우스/터치 무브 공통
  const handleMove = (clientX, clientY) => {
    const worldPos = screenToWorld(clientX, clientY);
    
    if (isGrabMode && grabbedIon) {
      const bounds = getWaterBounds();
      let newX = worldPos.x;
      let newY = worldPos.y;
      
      if (newX - grabbedIon.radius < bounds.left) newX = bounds.left + grabbedIon.radius;
      if (newX + grabbedIon.radius > bounds.right) newX = bounds.right - grabbedIon.radius;
      if (newY - grabbedIon.radius < bounds.top) newY = bounds.top + grabbedIon.radius;
      if (newY + grabbedIon.radius > bounds.bottom) newY = bounds.bottom - grabbedIon.radius;
      
      const dx = newX - grabbedIon.x;
      const dy = newY - grabbedIon.y;
      
      grabbedIon.x = newX;
      grabbedIon.y = newY;
      
      grabbedIon.vx = dx * 0.75;
      grabbedIon.vy = dy * 0.75;
    } else if (isDrawingMode && isDrawing && currentPath) {
      currentPath.points.push(worldPos);
    } else if (isDrawingMode && isEraserMode && isDrawing) { // 클릭 상태(isDrawing)일 때만 작동하도록 수정
      checkEraserCollision(worldPos);
    } else if (isDragging) {
      offsetX = clientX - dragStartX;
      offsetY = clientY - dragStartY;
    }
  };
  
  // 마우스/터치 업 공통
  const handleEnd = () => {
    if (isGrabMode) {
      grabbedIon = null;
    }
    if (isDrawingMode && isDrawing && currentPath) {
      // 선 그리기 완료
      if (currentPath.points.length > 1) {
        drawings.push(currentPath);
        updateClearButtonsState();
      }
      currentPath = null;
      isDrawing = false;
    }
    if (isDrawingMode && isEraserMode) {
      updateClearButtonsState();
    }
    isDragging = false;
  };

  // 마우스 이벤트 리스너 바인딩
  canvas.addEventListener('mousedown', (e) => {
    if (Date.now() - lastTouchTime < 500) return;
    // 0: 좌클릭, 1: 휠클릭, 2: 우클릭
    const isSecondary = e.button === 2 || e.button === 1;
    handleStart(e.clientX, e.clientY, isSecondary);
  });
  
  canvas.addEventListener('mousemove', (e) => {
    if (Date.now() - lastTouchTime < 500) return;
    handleMove(e.clientX, e.clientY);
  });
  
  canvas.addEventListener('mouseup', (e) => {
    if (Date.now() - lastTouchTime < 500) return;
    handleEnd();
  });
  
  canvas.addEventListener('mouseleave', (e) => {
    if (Date.now() - lastTouchTime < 500) return;
    handleEnd();
  });
  
  // 컨텍스트 메뉴 차단 (우클릭 드래그 시 팝업 뜨는 방지)
  canvas.addEventListener('contextmenu', e => e.preventDefault());

  // 마우스 휠 줌 (커서 기준 줌인/줌아웃)
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    
    const zoomFactor = 1.1;
    let nextZoom = zoom;
    
    if (e.deltaY < 0) {
      nextZoom *= zoomFactor;
    } else {
      nextZoom /= zoomFactor;
    }
    
    // 확대 한계값 설정
    nextZoom = Math.max(0.3, Math.min(8.0, nextZoom));
    
    // 마우스 커서 위치 월드 좌표 구함
    const mouseWorld = screenToWorld(e.clientX, e.clientY);
    
    // 새 줌을 셋팅하고 줌인 시 마우스 포인터 중심축 고정
    zoom = nextZoom;
    const rect = canvas.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    // 새 오프셋 계산식
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;
    offsetX = localX - centerX - mouseWorld.x * zoom;
    offsetY = localY - centerY - mouseWorld.y * zoom;
  }, { passive: false });

  // 모바일 터치 이벤트 리스너 바인딩
  canvas.addEventListener('touchstart', (e) => {
    lastTouchTime = Date.now();
    if (e.touches.length === 1) {
      const touch = e.touches[0];
      handleStart(touch.clientX, touch.clientY);
    } else if (e.touches.length === 2) {
      // 핀치 줌 시작
      isDrawing = false; // 두 손가락 대면 드로잉은 강제 중단
      isDragging = false;
      
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      
      // 두 손가락 거리 측정
      initialTouchDist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      initialZoom = zoom;
      
      // 핀치 중심 터치 좌표 계산
      const cx = (t1.clientX + t2.clientX) / 2;
      const cy = (t1.clientY + t2.clientY) / 2;
      touchCenter = screenToWorld(cx, cy);
    }
  }, { passive: true });

  canvas.addEventListener('touchmove', (e) => {
    lastTouchTime = Date.now();
    if (e.touches.length === 1) {
      e.preventDefault(); // 스크롤 방지
      const touch = e.touches[0];
      handleMove(touch.clientX, touch.clientY);
    } else if (e.touches.length === 2) {
      // 핀치 줌 진행
      e.preventDefault(); // 스크롤 방지
      
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      
      const currentDist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      if (initialTouchDist > 0) {
        const factor = currentDist / initialTouchDist;
        let nextZoom = initialZoom * factor;
        nextZoom = Math.max(0.3, Math.min(8.0, nextZoom));
        
        zoom = nextZoom;
        const rect = canvas.getBoundingClientRect();
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const cx = (t1.clientX + t2.clientX) / 2;
        const cy = (t1.clientY + t2.clientY) / 2;
        
        const localCx = cx - rect.left;
        const localCy = cy - rect.top;
        
        offsetX = localCx - centerX - touchCenter.x * zoom;
        offsetY = localCy - centerY - touchCenter.y * zoom;
      }
    }
  }, { passive: false });

  canvas.addEventListener('touchend', (e) => {
    lastTouchTime = Date.now();
    handleEnd();
    if (e.touches.length < 2) {
      initialTouchDist = 0;
    }
  });

  // 캔버스 조작 플로팅 버튼 동작
  const zoomAtCenter = (factor) => {
    let nextZoom = zoom * factor;
    nextZoom = Math.max(0.3, Math.min(8.0, nextZoom));
    
    const rect = canvas.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const clientX = rect.left + centerX;
    const clientY = rect.top + centerY;
    const worldCenter = screenToWorld(clientX, clientY);
    
    zoom = nextZoom;
    offsetX = 0 - worldCenter.x * zoom;
    offsetY = 0 - worldCenter.y * zoom;
  };

  canvasZoomIn.addEventListener('click', () => zoomAtCenter(1.2));
  canvasZoomOut.addEventListener('click', () => zoomAtCenter(1/1.2));
  canvasReset.addEventListener('click', () => {
    zoom = 1.55; // 줌 기본 배율 동기화
    offsetX = 0;
    offsetY = 0;
  });

  /* ==========================================
     다크 / 라이트 모드 테마 관리
     ========================================== */
  const toggleTheme = () => {
    if (theme === 'light') {
      theme = 'dark';
      document.documentElement.setAttribute('data-theme', 'dark');
      sunIcon.style.display = 'none';
      moonIcon.style.display = 'block';
    } else {
      theme = 'light';
      document.documentElement.setAttribute('data-theme', 'light');
      sunIcon.style.display = 'block';
      moonIcon.style.display = 'none';
    }
  };
  
  themeToggleBtn.addEventListener('click', toggleTheme);

  /* ==========================================
     사이드바 토글 및 전체화면 지원
     ========================================== */
  const closeSidebar = () => {
    sidebar.classList.add('collapsed');
    sidebarOpenBtn.style.display = 'flex';
    floatingSimControls.style.display = 'flex';
    floatingInfoBar.style.display = 'flex';
    
    // 사이드바 접히면 리사이징을 약간 시간차 두어 수행 (트랜지션 애니메이션 완료 대기)
    setTimeout(() => resizeCanvas(), 300);
  };
  
  const openSidebar = () => {
    sidebar.classList.remove('collapsed');
    sidebarOpenBtn.style.display = 'none';
    floatingSimControls.style.display = 'none';
    floatingInfoBar.style.display = 'none';
    
    setTimeout(() => resizeCanvas(), 300);
  };

  sidebarCloseBtn.addEventListener('click', closeSidebar);
  sidebarOpenBtn.addEventListener('click', openSidebar);

  // 반응형 리사이즈 대응
  const resizeCanvas = () => {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    
    // 논리적 캔버스 크기 지정
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    
    // 2D 컨텍스트 스케일 보정 (고해상도 대응)
    ctx.setTransform(1, 0, 0, 1, 0, 0); // 매트릭스 리셋 후 적용
    ctx.scale(dpr, dpr);
  };

  window.addEventListener('resize', resizeCanvas);

  // 실제 과학실 스포이트(피펫) 정밀 렌더링
  const drawPipette = (c, x, y, isAcid, squeezeCount) => {
    c.save();
    
    // squeezeCount에 맞춰 고무 벌브의 너비 압축 스케일 적용 (Squeeze 애니메이션)
    const squeezeScale = squeezeCount > 0 ? 0.65 : 1.0;
    
    const bulbColor = isAcid ? 'rgba(255, 71, 87, 0.95)' : 'rgba(30, 144, 255, 0.95)';
    const liquidColor = isAcid ? 'rgba(255, 71, 87, 0.5)' : 'rgba(30, 144, 255, 0.5)';
    
    // 스포이트 전체 좌표계 중심 이동
    c.translate(x, y);
    
    // 1. 고무 벌브 (Rubber Bulb) - Y: -90 ~ -60
    c.save();
    c.scale(squeezeScale, 1.0); // 가로로 찌그러지는 스케일
    
    c.beginPath();
    // 둥근 캡 모양 벌브 그리기
    c.moveTo(-16, -75);
    c.bezierCurveTo(-16, -105, 16, -105, 16, -75);
    c.bezierCurveTo(16, -65, 8, -60, 8, -55); // 잘록한 목
    c.lineTo(-8, -55);
    c.bezierCurveTo(-8, -60, -16, -65, -16, -75);
    c.closePath();
    c.fillStyle = bulbColor;
    c.fill();
    // 벌브 외곽선
    c.lineWidth = 1.5;
    c.strokeStyle = theme === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)';
    c.stroke();
    
    // 벌브 입체 하이라이트
    const bulbGrad = c.createLinearGradient(-10, 0, 10, 0);
    bulbGrad.addColorStop(0, 'rgba(255, 255, 255, 0.35)');
    bulbGrad.addColorStop(0.3, 'rgba(255, 255, 255, 0.05)');
    bulbGrad.addColorStop(1, 'rgba(0, 0, 0, 0.25)');
    c.fillStyle = bulbGrad;
    c.fill();
    c.restore();
    
    // 2. 연결 칼라 (Bulb collar) - Y: -55 ~ -50
    c.beginPath();
    c.rect(-9, -55, 18, 5);
    c.fillStyle = theme === 'dark' ? '#3e4452' : '#a4b0be';
    c.fill();
    
    // 3. 투명 유리관 몸체 (Glass Cylinder) - Y: -50 ~ -20
    c.beginPath();
    c.rect(-7, -50, 14, 30);
    // 유리 반사 그라데이션
    const glassGrad = c.createLinearGradient(-7, 0, 7, 0);
    glassGrad.addColorStop(0, 'rgba(241, 242, 246, 0.45)');
    glassGrad.addColorStop(0.2, 'rgba(255, 255, 255, 0.85)');
    glassGrad.addColorStop(0.6, 'rgba(200, 214, 229, 0.25)');
    glassGrad.addColorStop(1, 'rgba(116, 125, 140, 0.45)');
    
    c.fillStyle = glassGrad;
    c.fill();
    c.lineWidth = 1.5;
    c.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    c.stroke();
    
    // 유리관 내부 용액 수위 (Y: -38 ~ -20)
    c.beginPath();
    c.rect(-6.5, -38, 13, 18);
    c.fillStyle = liquidColor;
    c.fill();
    
    // 4. 점차 가늘어지는 팁 (Nozzle Tip) - Y: -20 ~ 0
    c.beginPath();
    c.moveTo(-7, -20);
    c.lineTo(-2, 0);
    c.lineTo(2, 0);
    c.lineTo(7, -20);
    c.closePath();
    c.fillStyle = glassGrad;
    c.fill();
    c.stroke();
    
    // 팁 내부 용액 수위 (Y: -20 ~ -5)
    c.beginPath();
    c.moveTo(-6.5, -20);
    c.lineTo(-1.5, -5);
    c.lineTo(1.5, -5);
    c.lineTo(6.5, -20);
    c.closePath();
    c.fillStyle = liquidColor;
    c.fill();
    
    // 텍스트 라벨 표시 (산/염기 구분 텍스트)
    c.fillStyle = theme === 'dark' ? '#ffffff' : '#2f3542';
    c.font = 'bold 9px ' + getComputedStyle(document.body).fontFamily;
    c.textAlign = 'center';
    c.fillText(isAcid ? '산' : '염기', 0, -26);
    
    // [신규 요구사항] 스포이트 옆에 한글명과 정밀 화학식을 나타내는 큼직한 뱃지 말풍선 렌더링
    const nameMap = {
      'HCl': '염산 (HCl)',
      'HNO3': '질산 (HNO₃)',
      'CH3COOH': '아세트산 (CH₃COOH)',
      'H2SO4': '황산 (H₂SO₄)',
      'H3PO4': '인산 (H₃PO₄)',
      'NaOH': '수산화 나트륨 (NaOH)',
      'KOH': '수산화 칼륨 (KOH)',
      'NH4OH': '암모니아수 (NH₄OH)',
      'Ca(OH)2': '수산화 칼슘 (Ca(OH)₂)',
      'Ba(OH)2': '수산화 바륨 (Ba(OH)₂)'
    };
    const key = isAcid ? currentAcid : currentBase;
    const text = nameMap[key] || key;
    
    c.font = 'bold 12px ' + getComputedStyle(document.body).fontFamily;
    const textWidth = c.measureText(text).width;
    const padX = 10;
    const padY = 6;
    const rectW = textWidth + padX * 2;
    const rectH = 12 + padY * 2;
    const rx = isAcid ? -30 - rectW : 30; // 산은 스포이트 왼쪽에, 염기는 오른쪽에
    const ry = -52; // 유리 몸체 높이에 맞추어 뱃지 정렬
    
    c.shadowBlur = 6;
    c.shadowColor = 'rgba(0,0,0,0.15)';
    c.fillStyle = isAcid ? 'rgba(255, 71, 87, 0.95)' : 'rgba(30, 144, 255, 0.95)';
    c.beginPath();
    
    if (c.roundRect) {
      c.roundRect(rx, ry, rectW, rectH, 6);
    } else {
      c.rect(rx, ry, rectW, rectH);
    }
    c.fill();
    
    c.shadowBlur = 0;
    c.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    c.lineWidth = 1;
    c.stroke();
    
    c.fillStyle = '#ffffff';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(text, rx + rectW/2, ry + rectH/2 + 0.5);
    
    c.restore();
  };

  // 이온 간 겹침 방지 및 탄성 충돌 효과 적용
  const resolveIonCollisions = () => {
    for (let i = 0; i < ions.length; i++) {
      const ionA = ions[i];
      for (let j = i + 1; j < ions.length; j++) {
        const ionB = ions[j];
        
        const dx = ionB.x - ionA.x;
        const dy = ionB.y - ionA.y;
        const dist = Math.hypot(dx, dy);
        const minDist = ionA.radius + ionB.radius;
        
        if (dist < minDist) {
          // 겹침 해결 오프셋 계산 (서로 외곽으로 밀어냄)
          const overlap = minDist - dist;
          const nx = dx / (dist || 1);
          const ny = dy / (dist || 1);
          
          ionA.x -= nx * overlap * 0.5;
          ionA.y -= ny * overlap * 0.5;
          ionB.x += nx * overlap * 0.5;
          ionB.y += ny * overlap * 0.5;
          
          // 충돌 속도 튕김 효과 (간단한 완전 탄성 충돌)
          const kx = ionA.vx - ionB.vx;
          const ky = ionA.vy - ionB.vy;
          const p = nx * kx + ny * ky;
          
          if (p > 0) { // 서로 다가오는 상태일 때만 속도 튕김 가산
            ionA.vx -= p * nx;
            ionA.vy -= p * ny;
            ionB.vx += p * nx;
            ionB.vy += p * ny;
          }
        }
      }
    }
  };

  /* ==========================================
     실시간 렌더링 엔진 (Simulation Loop)
     ========================================== */
  const renderLoop = () => {
    // 스포이트 펌프 쥐기 애니메이션 프레임 차감
    if (acidSqueeze > 0) acidSqueeze--;
    if (baseSqueeze > 0) baseSqueeze--;

    // 1. 캔버스 지우기
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 캔버스 크기가 갱신되었을 때 화면 중앙 픽셀 계산
    const centerX = canvas.width / (2 * (window.devicePixelRatio || 1));
    const centerY = canvas.height / (2 * (window.devicePixelRatio || 1));
    
    // 2. 배경 격자선 렌더링 (그리드 효과 - 줌/팬에 연동됨)
    drawBackgroundGrid(centerX, centerY);
    
    // 3. 월드 좌표계 변환 행렬 적용 (시뮬레이션 물체 및 필기 대상)
    ctx.save();
    // 중심축을 캔버스 중앙으로 이동시킨 후 줌 및 이동값 가산
    ctx.translate(centerX + offsetX, centerY + offsetY);
    ctx.scale(zoom, zoom);
    
    // ---------------- 월드 좌표계 영역 시작 ---------------- //
    
    // A. 비커 뒷배경 용액 수면 색상 채우기 (BTB 지시약 색 반영)
    drawBeakerSolution();
    
    // B. 비커 외벽 및 스포이트 관 렌더링
    drawBeakerFrame();
    
    // C. 떠다니는 이온 렌더링 및 물리 법칙
    // 이온 위치 업데이트 (움직임 활성화이면서 필기 모드가 아닐 때만 연산)
    const isMotionActive = isPlaying && !isDrawingMode;
    
    if (isMotionActive) {
      ions.forEach(ion => {
        ion.update();
      });
      
      // 이온 간 겹침 방지 연산 2회 반복 처리로 안정성 확보
      for (let step = 0; step < 2; step++) {
        resolveIonCollisions();
      }
      
      // 유영 중인 이온 간 중화 반응 결합 실시간 감지
      triggerReactionDetection();
    }
    
    // 업데이트된 위치의 이온들 렌더링
    ions.forEach(ion => {
      if (isSpectatorHidden && ion.type !== 'H' && ion.type !== 'OH' && ion.type !== 'H2O') {
        return;
      }
      ion.draw(ctx);
    });
    
    // D. 떨어지는 이온 물방울 렌더링
    waterDroplets = waterDroplets.filter(droplet => {
      const active = isMotionActive ? droplet.update() : true;
      if (active) droplet.draw(ctx);
      return active;
    });
    
    // E. 결합 및 물방울 스플래시 파티클 이펙트
    particles = particles.filter(particle => {
      const active = isMotionActive ? particle.update() : true;
      if (active) particle.draw(ctx);
      return active;
    });
    
    // F. 드로잉(필기) 기록 렌더링 (월드 좌표계 내에서 변환됨)
    drawAllDrawings();
    
    // [신규 요구사항] 이온 직접 집기 그랩 오버레이 렌더링
    if (isGrabMode && grabbedIon) {
      ctx.save();
      const dashOffset = (Date.now() * 0.015) % 16;
      
      ctx.strokeStyle = 'rgba(52, 152, 219, 0.8)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      ctx.lineDashOffset = -dashOffset;
      
      ctx.beginPath();
      ctx.arc(grabbedIon.x, grabbedIon.y, grabbedIon.radius + 8, 0, Math.PI * 2);
      ctx.stroke();
      
      ctx.shadowBlur = 15;
      ctx.shadowColor = 'rgba(52, 152, 219, 0.6)';
      ctx.strokeStyle = 'rgba(52, 152, 219, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(grabbedIon.x, grabbedIon.y, grabbedIon.radius + 12, 0, Math.PI * 2);
      ctx.stroke();
      
      ctx.restore();
    }
    
    // ---------------- 월드 좌표계 영역 끝 ---------------- //
    ctx.restore();
    
    // G. 뷰포트 좌표(Screen Space) 렌더링 - 줌/팬 영향 받지 않는 오버레이
    drawOverlayUI();
    
    // 온도 보정 (백그라운드 변수값은 유지하되 화면 텍스트 갱신은 생략)
    if (Math.abs(currentTemp - targetTemp) > 0.05) {
      currentTemp += (targetTemp - currentTemp) * 0.05;
    }
    
    requestAnimationFrame(renderLoop);
  };

  // 격자선 렌더링
  const drawBackgroundGrid = (centerX, centerY) => {
    ctx.save();
    const gridStyle = getComputedStyle(document.documentElement);
    ctx.strokeStyle = gridStyle.getPropertyValue('--canvas-grid').trim();
    ctx.lineWidth = 1;
    
    // 그리드 간격 (기본 40px)
    const gridSize = 40 * zoom;
    
    // 줌/팬에 맞추어 격자가 움직이도록 오프셋 계산
    const startX = ((centerX + offsetX) % gridSize);
    const startY = ((centerY + offsetY) % gridSize);
    
    const w = canvas.width / (window.devicePixelRatio || 1);
    const h = canvas.height / (window.devicePixelRatio || 1);
    
    // 세로 격자선
    for (let x = startX; x < w; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    
    // 가로 격자선
    for (let y = startY; y < h; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.restore();
  };

  // 비커 용액 채우기
  const drawBeakerSolution = () => {
    ctx.save();
    const bounds = getWaterBounds();
    
    // 용액의 색은 비커 안의 액성에 따라 동적으로 결정됨 (BTB 용액 색)
    let fillStyle = 'rgba(46, 213, 115, 0.15)'; // 기본 초록색 (중성)
    
    // 이온 비율 분석
    let countH = 0;
    let countOH = 0;
    ions.forEach(ion => {
      if (ion.type === 'H') countH++;
      if (ion.type === 'OH') countOH++;
    });
    
    if (countH > countOH) {
      fillStyle = 'rgba(255, 165, 2, 0.22)'; // 노란색 (산성)
    } else if (countH < countOH) {
      fillStyle = 'rgba(30, 144, 255, 0.22)'; // 파란색 (염기성)
    }
    
    ctx.fillStyle = fillStyle;
    
    // 둥근 모서리가 있는 비커 내부 액체 영역 채우기
    ctx.beginPath();
    ctx.moveTo(bounds.left, bounds.top);
    ctx.lineTo(bounds.right, bounds.top);
    ctx.lineTo(bounds.right, bounds.bottom - 10);
    ctx.quadraticCurveTo(bounds.right, bounds.bottom, bounds.right - 10, bounds.bottom);
    ctx.lineTo(bounds.left + 10, bounds.bottom);
    ctx.quadraticCurveTo(bounds.left, bounds.bottom, bounds.left, bounds.bottom - 10);
    ctx.closePath();
    ctx.fill();
    
    // 부드러운 수면 곡선 (일렁임 효과)
    ctx.beginPath();
    const waveFreq = Date.now() * 0.002;
    ctx.moveTo(bounds.left, bounds.top);
    for (let x = bounds.left; x <= bounds.right; x += 10) {
      const y = bounds.top + Math.sin(x * 0.02 + waveFreq) * 3;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(bounds.right, bounds.top + 30);
    ctx.lineTo(bounds.left, bounds.top + 30);
    ctx.closePath();
    ctx.fillStyle = fillStyle;
    ctx.fill();
    
    ctx.restore();
  };

  // 비커 프레임 및 구조 렌더링
  const drawBeakerFrame = () => {
    ctx.save();
    
    // 선 스타일
    ctx.strokeStyle = theme === 'dark' ? '#57606f' : '#a4b0be';
    ctx.lineWidth = beaker.thick;
    ctx.lineCap = 'round';
    
    // 비커 선 그리기
    const leftX = beaker.x - beaker.width / 2;
    const rightX = beaker.x + beaker.width / 2;
    const topY = beaker.y;
    const bottomY = beaker.y + beaker.height;
    const r = 20; // 비커 밑동 라운딩
    
    ctx.beginPath();
    // 비커 상단 왼쪽 테두리
    ctx.moveTo(leftX - 8, topY);
    ctx.lineTo(leftX, topY);
    // 비커 좌측벽 내려오기
    ctx.lineTo(leftX, bottomY - r);
    // 아래쪽 둥근 모서리
    ctx.quadraticCurveTo(leftX, bottomY, leftX + r, bottomY);
    // 바닥면
    ctx.lineTo(rightX - r, bottomY);
    // 아래쪽 둥근 모서리
    ctx.quadraticCurveTo(rightX, bottomY, rightX, bottomY - r);
    // 비커 우측벽 올라가기
    ctx.lineTo(rightX, topY);
    // 비커 상단 오른쪽 테두리
    ctx.lineTo(rightX + 8, topY);
    ctx.stroke();
    
    // 눈금선 그리기 (비커 왼쪽 내측에 눈금)
    ctx.strokeStyle = theme === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)';
    ctx.lineWidth = 2;
    ctx.font = '9px ' + getComputedStyle(document.body).fontFamily;
    ctx.fillStyle = theme === 'dark' ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    
    const bounds = getWaterBounds();
    const stepY = beaker.waterHeight / 4;
    for (let i = 1; i <= 3; i++) {
      const scaleY = bounds.bottom - (stepY * i);
      ctx.beginPath();
      ctx.moveTo(bounds.left, scaleY);
      ctx.lineTo(bounds.left + 15, scaleY);
      ctx.stroke();
      ctx.fillText(`${i * 100} mL`, bounds.left + 20, scaleY);
    }
    
    // [기존 튜브 파이프 제거 완료] 실제 스포이트 그리기 (추가 하강 보정: beaker.y - 70)
    drawPipette(ctx, beaker.x - 90, beaker.y - 70, true, acidSqueeze);
    drawPipette(ctx, beaker.x + 90, beaker.y - 70, false, baseSqueeze);
    
    // [신규 요구사항] 비커 우측 옆면에 현재 액성 상태를 큼직하고 미려하게 표시
    let countH = 0;
    let countOH = 0;
    ions.forEach(ion => {
      if (ion.type === 'H') countH++;
      if (ion.type === 'OH') countOH++;
    });
    
    let statusLabel = '중성';
    let badgeBg = 'rgba(46, 213, 115, 0.95)'; // 초록색 (중성)
    if (countH > countOH) {
      statusLabel = '산성';
      badgeBg = 'rgba(255, 71, 87, 0.95)'; // 빨간색 (산성)
    } else if (countH < countOH) {
      statusLabel = '염기성';
      badgeBg = 'rgba(30, 144, 255, 0.95)'; // 파란색 (염기성)
    }
    
    ctx.save();
    ctx.shadowBlur = 6;
    ctx.shadowColor = 'rgba(0,0,0,0.15)';
    
    ctx.fillStyle = badgeBg;
    ctx.font = 'bold 15px ' + getComputedStyle(document.body).fontFamily;
    const lblText = `수용액 상태: ${statusLabel}`;
    const lblWidth = ctx.measureText(lblText).width;
    const padX = 14;
    const padY = 9;
    const rectW = lblWidth + padX * 2;
    const rectH = 15 + padY * 2;
    const rx = beaker.x + beaker.width / 2 + 25; // 비커 우측 끝에서 25px 떨어진 지점
    const ry = beaker.y + beaker.height - beaker.waterHeight / 2 - rectH / 2; // 비커 용액 중앙부 깊이와 수평 정렬
    
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(rx, ry, rectW, rectH, 6);
    } else {
      ctx.rect(rx, ry, rectW, rectH);
    }
    ctx.fill();
    
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(lblText, rx + rectW / 2, ry + rectH / 2 + 0.5);
    ctx.restore();
    
    ctx.restore();
  };

  // 기록된 필기 선 그리기
  const drawAllDrawings = () => {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    // 1. 기존 완성된 선들 렌더링
    drawings.forEach(drawing => {
      if (drawing.points.length < 2) return;
      ctx.beginPath();
      ctx.strokeStyle = drawing.color;
      ctx.lineWidth = drawing.width;
      
      ctx.moveTo(drawing.points[0].x, drawing.points[0].y);
      for (let i = 1; i < drawing.points.length; i++) {
        ctx.lineTo(drawing.points[i].x, drawing.points[i].y);
      }
      ctx.stroke();
    });
    
    // 2. 현재 활성 드로잉 중인 임시 선 렌더링
    if (isDrawing && currentPath && currentPath.points.length >= 2) {
      ctx.beginPath();
      ctx.strokeStyle = currentPath.color;
      ctx.lineWidth = currentPath.width;
      ctx.moveTo(currentPath.points[0].x, currentPath.points[0].y);
      for (let i = 1; i < currentPath.points.length; i++) {
        ctx.lineTo(currentPath.points[i].x, currentPath.points[i].y);
      }
      ctx.stroke();
    }
    
    ctx.restore();
  };

  // 스크린 좌표계 오버레이 UI 렌더링 (줌/팬 비영향)
  const drawOverlayUI = () => {
    // 1. 그리기 모드가 '지우개'인 경우 커서 위치에 지우개 가이드라인 표시
    // (모바일 터치 시에는 손가락에 가려 잘 안보이므로, 마우스 이동 시에만 표시되게 유도하거나 간략히 그림)
    if (isDrawingMode && isEraserMode) {
      // 캔버스 내부에 지우개 원 그리는 처리는 복잡하므로 스킵 또는 필요시 추가
    }
  };

  /* ==========================================
     초기 실행 및 앱 기동
     ========================================== */
  // 캔버스 기본 리사이징 기동
  resizeCanvas();
  
  // 테마 초기 아이콘 상태 설정
  if (theme === 'dark') {
    sunIcon.style.display = 'none';
    moonIcon.style.display = 'block';
  } else {
    sunIcon.style.display = 'block';
    moonIcon.style.display = 'none';
  }
  
  // 초기 비커 비우기 및 기동
  handleReset();
  
  // 프레임 루프 기동
  renderLoop();
  
});
