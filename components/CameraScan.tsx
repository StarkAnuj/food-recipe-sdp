
import React, { useRef, useEffect, useState } from 'react';
import { ArrowLeft, Camera as CameraIcon, Upload } from 'lucide-react';

interface Props {
  onCapture: (image: string) => void;
  onBack: () => void;
}

const CameraScan: React.FC<Props> = ({ onCapture, onBack }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let stream: MediaStream | null = null;
    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment' },
          audio: false 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setIsReady(true);
        }
      } catch (err) {
        console.error("Camera access failed", err);
      }
    };
    startCamera();
    return () => {
      stream?.getTracks().forEach(track => track.stop());
    };
  }, []);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      onCapture(dataUrl.split(',')[1]); // Send only base64 data
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        onCapture(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 bg-black flex flex-col z-50">
      <div className="absolute top-8 left-8 z-10">
        <button onClick={onBack} className="p-4 glass rounded-2xl hover:bg-white/10 transition-all">
          <ArrowLeft className="text-white" />
        </button>
      </div>

      <video 
        ref={videoRef} 
        autoPlay 
        playsInline 
        className="flex-1 object-cover w-full h-full"
      />
      <canvas ref={canvasRef} className="hidden" />

      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/*" 
        className="hidden" 
      />

      <div className="absolute bottom-12 left-0 right-0 flex justify-center items-center gap-12">
        <div className="text-[10px] font-mono text-white/40 uppercase tracking-[0.3em] vertical-rl rotate-180 hidden sm:block">
          Sensor Active :: spectral audit mode
        </div>
        
        <div className="flex items-center gap-6">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-4 glass rounded-2xl hover:bg-white/10 text-white/70 hover:text-white transition-all"
          >
            <Upload className="w-6 h-6" />
          </button>

          <button 
            onClick={handleCapture}
            disabled={!isReady}
            className="w-20 h-20 rounded-full border-4 border-white/30 flex items-center justify-center bg-white/10 hover:bg-white/20 active:scale-90 transition-all p-1"
          >
            <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
               <CameraIcon className="w-8 h-8 text-black" />
            </div>
          </button>
        </div>

        <div className="text-[10px] font-mono text-white/40 uppercase tracking-[0.3em] vertical-rl hidden sm:block">
          Encrypted Channel :: v6.0.x
        </div>
      </div>

      {/* Grid overlay */}
      <div className="absolute inset-0 pointer-events-none border-[1px] border-white/10 grid grid-cols-3 grid-rows-3 opacity-30">
        <div className="border-[0.5px] border-white/20"></div>
        <div className="border-[0.5px] border-white/20"></div>
        <div className="border-[0.5px] border-white/20"></div>
        <div className="border-[0.5px] border-white/20"></div>
        <div className="border-[0.5px] border-white/20"></div>
        <div className="border-[0.5px] border-white/20"></div>
        <div className="border-[0.5px] border-white/20"></div>
        <div className="border-[0.5px] border-white/20"></div>
        <div className="border-[0.5px] border-white/20"></div>
      </div>
    </div>
  );
};

export default CameraScan;
