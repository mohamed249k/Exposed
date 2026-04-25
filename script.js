// script.js
document.addEventListener('DOMContentLoaded', () => {
  // DOM elements
  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('fileInput');
  const previewContainer = document.getElementById('preview-container');
  const imagePreview = document.getElementById('imagePreview');
  const analyzeBtn = document.getElementById('analyzeBtn');
  const uploadSection = document.getElementById('upload-section');
  const analysisSection = document.getElementById('analysis-section');
  const resultsSection = document.getElementById('results-section');
  const scanStage = document.getElementById('scanStage');
  const progressFill = document.getElementById('progressFill');
  const cardsContainer = document.getElementById('cardsContainer');
  const finalShock = document.getElementById('finalShock');
  const resetBtn = document.getElementById('resetBtn');

  let selectedFile = null;
  let metadataSim = {};

  // ---------- UTILS ----------
  function resetUI() {
    uploadSection.classList.remove('hidden');
    analysisSection.classList.add('hidden');
    resultsSection.classList.add('hidden');
    previewContainer.classList.add('hidden');
    finalShock.classList.add('hidden');
    imagePreview.src = '';
    selectedFile = null;
    metadataSim = {};
    cardsContainer.innerHTML = '';
  }

  function simulateMetadata(file) {
    const fileName = file.name || '';
    const sizeMB = file.size / (1024 * 1024);
    const now = new Date();
    const randomLat = (35.65 + Math.random() * 0.2).toFixed(4);
    const randomLng = (51.38 + Math.random() * 0.25).toFixed(4);
    const cities = ['طهران', 'الرياض', 'القاهرة', 'إسطنبول', 'دبي'];
    const randomCity = cities[Math.floor(Math.random() * cities.length)];
    
    // Device inference
    const isPhone = fileName.toLowerCase().includes('img') || fileName.includes('_') || sizeMB < 8;
    const deviceTypes = ['iPhone 14 Pro', 'Samsung Galaxy S23', 'Google Pixel 7', 'Huawei P60 Pro'];
    const cameraDevices = ['Canon EOS R6', 'Sony A7 IV', 'Nikon Z6 II'];
    let device = isPhone ? deviceTypes[Math.floor(Math.random() * deviceTypes.length)] : cameraDevices[Math.floor(Math.random() * cameraDevices.length)];
    
    const hours = Math.floor(Math.random() * 24);
    const minutes = Math.floor(Math.random() * 60);
    const captureDate = new Date(now);
    captureDate.setHours(hours, minutes, 0);
    
    const isoValues = [100, 200, 400, 800, 1600];
    const apertures = ['f/1.8', 'f/2.4', 'f/2.8', 'f/4.0'];
    const exposures = ['1/120', '1/250', '1/500', '1/1000'];
    
    const isNight = hours < 6 || hours > 19;
    const environment = Math.random() > 0.5 ? 'داخلية' : 'خارجية';
    
    return {
      location: { lat: randomLat, lng: randomLng, city: randomCity },
      device: device,
      captureTime: captureDate.toLocaleString('ar-SA', { hour12: false }),
      iso: isoValues[Math.floor(Math.random() * isoValues.length)],
      aperture: apertures[Math.floor(Math.random() * apertures.length)],
      exposure: exposures[Math.floor(Math.random() * exposures.length)],
      orientation: Math.random() > 0.5 ? 'أفقي' : 'عمودي',
      environment: environment,
      lighting: isNight ? 'إضاءة منخفضة' : 'إضاءة طبيعية',
      quality: sizeMB > 3 ? 'عالية جداً' : 'متوسطة',
      network: Math.random() > 0.5 ? 'WiFi' : 'بيانات خلوية',
      activityPeriod: isNight ? 'نشاط ليلي' : 'نشاط نهاري',
      areaType: Math.random() > 0.5 ? 'بيئة حضرية' : 'بيئة ريفية',
      userDeviceAge: 'هاتف حديث (آخر 3 سنوات)',
    };
  }

  function buildCards(metadata) {
    const cardsData = [
      { title: '📍 الموقع', value: `الإحداثيات: ${metadata.location.lat}, ${metadata.location.lng} - المدينة: ${metadata.location.city}`, icon: '🌍', confidence: 78 },
      { title: '📱 الجهاز', value: metadata.device, icon: '📱', confidence: 85 },
      { title: '🕒 الوقت', value: metadata.captureTime, icon: '⏱️', confidence: 92 },
      { title: '📷 الكاميرا', value: `ISO ${metadata.iso} | فتحة ${metadata.aperture} | سرعة ${metadata.exposure}`, icon: '📸', confidence: 70 },
      { title: '🧭 الاتجاه', value: metadata.orientation, icon: '🧭', confidence: 65 },
      { title: '💡 الإضاءة', value: metadata.lighting, icon: '💡', confidence: 80 },
      { title: '🌆 البيئة', value: metadata.environment, icon: '🏙️', confidence: 75 },
      { title: '📡 الشبكة', value: `اتصال ${metadata.network} محتمل`, icon: '📶', confidence: 55 },
      { title: '👤 نشاط', value: metadata.activityPeriod, icon: '🕶️', confidence: 72 },
      { title: '🧠 جودة', value: metadata.quality, icon: '✨', confidence: 88 },
      { title: '🏡 المنطقة', value: metadata.areaType, icon: '🏡', confidence: 68 },
      { title: '📱 حداثة الجهاز', value: metadata.userDeviceAge, icon: '⚡', confidence: 81 },
    ];

    cardsContainer.innerHTML = '';
    cardsData.forEach((card, index) => {
      const cardEl = document.createElement('div');
      cardEl.className = 'meta-card';
      cardEl.style.animationDelay = `${index * 0.08}s`;
      cardEl.innerHTML = `
        <div class="card-header"><span class="card-icon">${card.icon}</span> ${card.title}</div>
        <div class="card-value">${card.value}</div>
        <div class="confidence"><span>🔍 نسبة الثقة: ${card.confidence}%</span></div>
      `;
      cardsContainer.appendChild(cardEl);
    });
  }

  async function startAnalysis() {
    uploadSection.classList.add('hidden');
    analysisSection.classList.remove('hidden');
    resultsSection.classList.add('hidden');
    
    const stages = ['جاري تحليل الصورة...', 'استخراج البيانات المخفية...', 'تحليل الخصائص التقنية...'];
    let progress = 20;
    progressFill.style.width = `${progress}%`;
    
    for (let i = 0; i < stages.length; i++) {
      scanStage.textContent = stages[i];
      progress += 25;
      progressFill.style.width = `${progress}%`;
      await new Promise(resolve => setTimeout(resolve, 900 + Math.random() * 400));
    }
    
    progressFill.style.width = '100%';
    scanStage.textContent = 'اكتمل التحليل';
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Move to results
    analysisSection.classList.add('hidden');
    resultsSection.classList.remove('hidden');
    buildCards(metadataSim);
    
    // Show final shock after cards appear
    setTimeout(() => {
      finalShock.classList.remove('hidden');
      finalShock.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 400);
  }

  // ---------- EVENT LISTENERS ----------
  dropZone.addEventListener('click', () => fileInput.click());

  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('active');
  });

  dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('active');
  });

  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('active');
    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0].type.startsWith('image/')) {
      handleFile(files[0]);
    }
  });

  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      handleFile(e.target.files[0]);
    }
  });

  function handleFile(file) {
    selectedFile = file;
    const reader = new FileReader();
    reader.onload = (e) => {
      imagePreview.src = e.target.result;
      previewContainer.classList.remove('hidden');
      metadataSim = simulateMetadata(file);
    };
    reader.readAsDataURL(file);
  }

  analyzeBtn.addEventListener('click', () => {
    if (selectedFile) {
      startAnalysis();
    }
  });

  resetBtn.addEventListener('click', resetUI);
});