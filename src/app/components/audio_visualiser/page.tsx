'use client'
import { Volume2 } from 'lucide-react'
import { useEffect } from 'react';
export default function AudioVisualizer() {

  class AudioVisualizer {
    constructor(audioContext, processFrame, processError) {
      this.audioContext = audioContext;
      this.processFrame = processFrame;
      this.connectStream = this.connectStream.bind(this);
      navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true
        }, video: false
      })
        .then(this.connectStream)
        .catch((error) => {
          if (processError) {
            processError(error);
          }
        });
    }

    connectStream(stream) {
      this.analyser = this.audioContext.createAnalyser();
      const source = this.audioContext.createMediaStreamSource(stream);
      source.connect(this.analyser);
      this.analyser.smoothingTimeConstant = 0.75;
      this.analyser.fftSize = 64;

      this.initRenderLoop(this.analyser);
    }

    initRenderLoop() {
      const frequencyData = new Uint8Array(this.analyser.frequencyBinCount);
      const processFrame = this.processFrame || (() => { });

      const renderFrame = () => {
        this.analyser.getByteFrequencyData(frequencyData);
        processFrame(frequencyData);

        requestAnimationFrame(renderFrame);
      };
      requestAnimationFrame(renderFrame);
    }
  }


  const initAudViz = (elId: string|number) => {
    const audioContext = new AudioContext();
    const visualMainElement = document.querySelector(`#${elId}`);
    
    const initDOM = () => {
    if (visualMainElement){
      visualMainElement.innerHTML = '';
      const elm = document.createElement('div');
      elm.className = 'audio-line';
      visualMainElement.appendChild(elm);
      return elm;}
    };
    
    const visualElement = initDOM();
  
     const processFrame = (data) => {
      // Calculate average of all frequency values
      const values = Object.values(data);
      const average = values.reduce((sum, val) => sum + val, 0) / values.length;
      // Increase the scale factor (multiply by 3 for 3x longer visualization)
      const scale = (average / 255) * 3; 
      
      visualElement.style.transform = `scaleX(${scale})`;
      visualElement.style.opacity = Math.max(0.75, scale/3); // Adjusted opacity calculation
    };
  
    const processError = () => {
      visualMainElement.classList.add('error');
      visualMainElement.innerText = 'Please allow access to your microphone.';
    }
    new AudioVisualizer(audioContext, processFrame, processError);
  };


  useEffect(() => {
    initAudViz("new" )
  }, [])




  return (
    <div className="flex items-center space-x-1 justify-start  w-full">
      <Volume2 size={36} className="text-black-500" />
      {/* <div className='flex w-full   items-center border-2  border-black p-1 gap-1' >
        {[...Array(lengthOfArray)].map((_, i) => (
          <div
            key={i}
            className={`w-[3%] aspect-square border-2 border-black ${i < filled ? 'bg-green-300' : ''} `}

          ></div>
        ))}
      </div> */}
      <div id="new" style={{
      display: 'flex',
      alignItems: 'center',
      height: '2px',
      width: '33.33%',  // Reduced container width to 1/3 to accommodate the 3x scale
    }}>

      </div>
    </div>

  )
}