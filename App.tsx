
import React, { useState, useRef, useCallback } from 'react';
import { 
  CameraIcon, 
  PhotoIcon, 
  ArrowPathIcon, 
  ArrowDownTrayIcon,
  SparklesIcon,
  CheckCircleIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { BackgroundType, GenerationState, AppState } from './types';
import { generateFlatlayImage } from './geminiService';

const STATUS_MESSAGES = [
  "Đang dọn dẹp studio ảo...",
  "Căn chỉnh ánh sáng tự nhiên từ cửa sổ...",
  "Đang vuốt phẳng nếp nhăn sản phẩm...",
  "Tối ưu hóa màu sắc và chất liệu...",
  "Hoàn thiện các chi tiết cuối cùng..."
];

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    selectedFile: null,
    previewUrl: null,
    background: BackgroundType.GRAY_WOOD,
  });

  const [genState, setGenState] = useState<GenerationState>({
    isLoading: false,
    error: null,
    resultUrl: null,
    statusMessage: "Sẵn sàng tạo ảnh",
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setState(prev => ({
        ...prev,
        selectedFile: file,
        previewUrl: url
      }));
      setGenState(prev => ({ ...prev, resultUrl: null, error: null }));
    }
  };

  const handleGenerate = async () => {
    if (!state.selectedFile) return;

    setGenState(prev => ({ 
      ...prev, 
      isLoading: true, 
      error: null, 
      resultUrl: null,
      statusMessage: "Bắt đầu quá trình tạo..." 
    }));

    // Start status message rotation
    let messageIndex = 0;
    const interval = setInterval(() => {
      messageIndex = (messageIndex + 1) % STATUS_MESSAGES.length;
      setGenState(prev => ({ ...prev, statusMessage: STATUS_MESSAGES[messageIndex] }));
    }, 4000);

    try {
      const result = await generateFlatlayImage(
        state.selectedFile, 
        state.background,
        (msg) => setGenState(prev => ({ ...prev, statusMessage: msg }))
      );
      setGenState(prev => ({ 
        ...prev, 
        isLoading: false, 
        resultUrl: result,
        statusMessage: "Đã tạo ảnh thành công!"
      }));
    } catch (err: any) {
      setGenState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: err.message || "Có lỗi xảy ra." 
      }));
    } finally {
      clearInterval(interval);
    }
  };

  const handleDownload = () => {
    if (!genState.resultUrl) return;
    const link = document.createElement('a');
    link.href = genState.resultUrl;
    link.download = `flatlay-fashion-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const reset = () => {
    setState({
      selectedFile: null,
      previewUrl: null,
      background: BackgroundType.GRAY_WOOD,
    });
    setGenState({
      isLoading: false,
      error: null,
      resultUrl: null,
      statusMessage: "Sẵn sàng tạo ảnh",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center p-4 md:p-8">
      {/* Header */}
      <header className="max-w-4xl w-full text-center mb-10">
        <h1 className="text-4xl font-extrabold text-slate-900 mb-2 tracking-tight flex items-center justify-center gap-2">
          <SparklesIcon className="w-8 h-8 text-indigo-500" />
          Fashion Flatlay AI
        </h1>
        <p className="text-slate-600 max-w-lg mx-auto">
          Biến ảnh chụp quần áo thông thường thành ảnh Lifestyle flatlay chuyên nghiệp cho TikTok & Shopee.
        </p>
      </header>

      <main className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column: Upload & Config */}
        <section className="space-y-6">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 md:p-8 transition-all hover:shadow-md">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <PhotoIcon className="w-6 h-6 text-indigo-600" />
              1. Tải ảnh sản phẩm
            </h2>
            
            <div 
              onClick={() => !genState.isLoading && fileInputRef.current?.click()}
              className={`
                relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all
                ${state.previewUrl ? 'border-indigo-200 bg-indigo-50' : 'border-slate-300 hover:border-indigo-400 bg-slate-50'}
                ${genState.isLoading ? 'opacity-50 cursor-not-allowed' : ''}
              `}
            >
              <input 
                type="file" 
                className="hidden" 
                ref={fileInputRef} 
                accept="image/*" 
                onChange={handleFileChange}
              />
              
              {state.previewUrl ? (
                <div className="space-y-4">
                  <img 
                    src={state.previewUrl} 
                    alt="Preview" 
                    className="max-h-64 mx-auto rounded-lg shadow-sm"
                  />
                  <p className="text-sm text-indigo-600 font-medium">Click để thay đổi ảnh</p>
                </div>
              ) : (
                <div className="py-10">
                  <CameraIcon className="w-16 h-16 mx-auto text-slate-400 mb-4" />
                  <p className="text-slate-900 font-medium">Nhấn để tải lên ảnh quần áo</p>
                  <p className="text-slate-500 text-sm mt-1">Hỗ trợ JPG, PNG (Tỉ lệ 9:16 tốt nhất)</p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 md:p-8">
            <h2 className="text-xl font-semibold mb-6">2. Chọn bối cảnh</h2>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setState(prev => ({ ...prev, background: BackgroundType.GRAY_WOOD }))}
                className={`
                  relative flex flex-col items-center p-4 rounded-2xl border-2 transition-all
                  ${state.background === BackgroundType.GRAY_WOOD ? 'border-indigo-600 bg-indigo-50' : 'border-slate-100 hover:border-slate-300'}
                `}
              >
                <div className="w-full h-24 bg-slate-200 rounded-lg mb-3 overflow-hidden">
                   <img src="https://picsum.photos/seed/wood/400/300" className="w-full h-full object-cover grayscale opacity-60" />
                </div>
                <span className="font-medium text-sm">Sàn gỗ xám lạnh</span>
                {state.background === BackgroundType.GRAY_WOOD && (
                  <CheckCircleIcon className="absolute top-2 right-2 w-6 h-6 text-indigo-600 bg-white rounded-full" />
                )}
              </button>

              <button
                onClick={() => setState(prev => ({ ...prev, background: BackgroundType.GRAY_CARPET }))}
                className={`
                  relative flex flex-col items-center p-4 rounded-2xl border-2 transition-all
                  ${state.background === BackgroundType.GRAY_CARPET ? 'border-indigo-600 bg-indigo-50' : 'border-slate-100 hover:border-slate-300'}
                `}
              >
                <div className="w-full h-24 bg-slate-200 rounded-lg mb-3 overflow-hidden">
                   <img src="https://picsum.photos/seed/carpet/400/300" className="w-full h-full object-cover grayscale opacity-40" />
                </div>
                <span className="font-medium text-sm">Thảm vải xám trơn</span>
                {state.background === BackgroundType.GRAY_CARPET && (
                  <CheckCircleIcon className="absolute top-2 right-2 w-6 h-6 text-indigo-600 bg-white rounded-full" />
                )}
              </button>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={!state.selectedFile || genState.isLoading}
            className={`
              w-full py-5 px-8 rounded-2xl text-white font-bold text-lg shadow-lg flex items-center justify-center gap-3 transition-all
              ${!state.selectedFile || genState.isLoading 
                ? 'bg-slate-300 cursor-not-allowed' 
                : 'bg-indigo-600 hover:bg-indigo-700 hover:scale-[1.02] active:scale-95 shadow-indigo-200'}
            `}
          >
            {genState.isLoading ? (
              <>
                <ArrowPathIcon className="w-6 h-6 animate-spin" />
                {genState.statusMessage}
              </>
            ) : (
              <>
                <SparklesIcon className="w-6 h-6" />
                Tạo Flatlay Lifestyle Ngay
              </>
            )}
          </button>

          {genState.error && (
            <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl text-sm flex items-center gap-2">
              <XMarkIcon className="w-5 h-5 flex-shrink-0" />
              {genState.error}
            </div>
          )}
        </section>

        {/* Right Column: Result Display */}
        <section className="flex flex-col">
          <div className="bg-slate-900 rounded-[2.5rem] p-4 flex-grow flex flex-col shadow-2xl overflow-hidden min-h-[600px] relative">
            <div className="flex justify-between items-center mb-4 px-4 text-slate-400">
              <span className="text-xs uppercase tracking-widest font-semibold">Bản xem trước 9:16</span>
              {genState.resultUrl && (
                <button 
                  onClick={reset}
                  className="text-xs hover:text-white transition-colors"
                >
                  Tạo lại từ đầu
                </button>
              )}
            </div>

            <div className="flex-grow bg-slate-800 rounded-[2rem] relative flex items-center justify-center overflow-hidden">
              {!genState.resultUrl && !genState.isLoading && (
                <div className="text-center p-8 max-w-xs">
                  <div className="w-20 h-20 bg-slate-700/50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <PhotoIcon className="w-10 h-10 text-slate-500" />
                  </div>
                  <h3 className="text-white font-medium mb-2">Chưa có ảnh được tạo</h3>
                  <p className="text-slate-500 text-sm">Vui lòng tải ảnh lên và nhấn nút "Tạo Flatlay" để bắt đầu phép màu AI.</p>
                </div>
              )}

              {genState.isLoading && (
                <div className="text-center animate-pulse">
                   <div className="mb-6 relative">
                      <div className="w-16 h-16 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto"></div>
                      <SparklesIcon className="w-6 h-6 text-indigo-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                   </div>
                  <p className="text-indigo-400 font-medium">{genState.statusMessage}</p>
                </div>
              )}

              {genState.resultUrl && (
                <img 
                  src={genState.resultUrl} 
                  alt="AI Generated Result" 
                  className="w-full h-full object-contain animate-in fade-in duration-700"
                />
              )}
            </div>

            {genState.resultUrl && (
              <div className="mt-4 flex gap-3">
                <button
                  onClick={handleDownload}
                  className="flex-grow bg-white text-slate-900 py-4 px-6 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-100 transition-all active:scale-95"
                >
                  <ArrowDownTrayIcon className="w-5 h-5" />
                  Tải xuống Ảnh HD
                </button>
                <button
                  onClick={handleDownload} // In a real app, maybe social share logic
                  className="bg-indigo-600 text-white p-4 rounded-2xl flex items-center justify-center hover:bg-indigo-700 transition-all active:scale-95"
                  title="Chia sẻ TikTok"
                >
                  <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
                    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.9-.32-1.88-.39-2.81-.14-1.22.32-2.32 1.17-2.9 2.27-.61 1.07-.69 2.37-.3 3.53.37 1.13 1.25 2.1 2.34 2.58 1.14.54 2.47.6 3.68.22 1.4-.42 2.61-1.52 3.1-2.91.24-.71.3-1.46.29-2.21V.02z"/>
                  </svg>
                </button>
              </div>
            )}
          </div>
          
          <div className="mt-4 px-4 py-3 bg-indigo-50 rounded-2xl border border-indigo-100 flex items-start gap-3">
             <div className="p-1 bg-indigo-100 rounded-lg">
                <SparklesIcon className="w-4 h-4 text-indigo-600" />
             </div>
             <p className="text-[11px] leading-relaxed text-indigo-800">
               <strong>Mẹo:</strong> Ảnh nền trắng hoặc trơn sẽ giúp AI nhận diện sản phẩm tốt hơn. Hãy đảm bảo sản phẩm được vuốt phẳng trước khi chụp ảnh gốc!
             </p>
          </div>
        </section>
      </main>

      <footer className="mt-16 text-slate-400 text-sm">
        <p>&copy; 2024 AI Studio. Powered by Gemini 2.5 Flash.</p>
      </footer>
    </div>
  );
};

export default App;
